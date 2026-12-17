"""
PHOTONIC 40x40
MODULE 59 - BIOLOGY + NUCLEAR MEDICINE CONNECTOR

- SQLite local y persistente.
- Importación CSV, JSON y JSONL.
- Conservación de nombres anteriores.
- Historial de versiones.
- Búsqueda por términos, definiciones y sinónimos.
- No elimina tablas ni registros existentes.
"""

import argparse
import csv
import hashlib
import json
import sqlite3

from pathlib import Path
from datetime import datetime, timezone


class PhotonicM59BiologyConnector:

    DOMAINS = {
        "cell_biology": "Biología celular",
        "cell_structure": "Estructura celular",
        "cell_metabolism": "Metabolismo celular",
        "genetics": "Genética y biología molecular",
        "proteins": "Proteínas y biomoléculas",
        "cell_signaling": "Señalización celular",
        "nuclear_physics": "Física nuclear",
        "radioactivity": "Radiactividad",
        "radionuclides": "Radionúclidos e isótopos",
        "radiopharmacy": "Radiofarmacia",
        "nuclear_medicine": "Medicina nuclear",
        "medical_imaging": "Imagen médica PET y SPECT",
        "radiotherapy": "Terapia con radionúclidos"
    }

    def __init__(self, db_path="photonic_knowledge.db"):

        self.db_path = str(db_path)
        self._initialize_database()

    def connect(self):

        connection = sqlite3.connect(self.db_path, timeout=30)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA busy_timeout=30000")
        return connection

    def _initialize_database(self):

        with self.connect() as db:

            db.execute("""
                CREATE TABLE IF NOT EXISTS m59_biology_term (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    term_id TEXT NOT NULL,
                    source TEXT NOT NULL,
                    domain TEXT NOT NULL,
                    preferred_label TEXT NOT NULL,
                    definition TEXT DEFAULT '',
                    synonyms TEXT DEFAULT '[]',
                    language TEXT DEFAULT 'en',
                    version TEXT NOT NULL,
                    is_current INTEGER DEFAULT 1,
                    source_url TEXT DEFAULT '',
                    raw_json TEXT DEFAULT '{}',
                    updated_at TEXT NOT NULL,
                    UNIQUE(source, term_id, version)
                )
            """)

            db.execute("""
                CREATE TABLE IF NOT EXISTS m59_biology_sources (
                    source TEXT PRIMARY KEY,
                    description TEXT DEFAULT '',
                    source_url TEXT DEFAULT '',
                    last_sync TEXT DEFAULT '',
                    dataset_version TEXT DEFAULT ''
                )
            """)

            db.execute("""
                CREATE INDEX IF NOT EXISTS
                idx_m59_biology_label
                ON m59_biology_term(preferred_label)
            """)

            db.execute("""
                CREATE INDEX IF NOT EXISTS
                idx_m59_biology_domain
                ON m59_biology_term(domain)
            """)

            db.execute("""
                CREATE INDEX IF NOT EXISTS
                idx_m59_biology_term_id
                ON m59_biology_term(term_id)
            """)

    @staticmethod
    def _make_id(source, domain, label):

        value = f"{source}|{domain}|{label}".lower()

        return hashlib.sha256(
            value.encode("utf-8")
        ).hexdigest()[:24]

    @staticmethod
    def _normalize_synonyms(value):

        if isinstance(value, str):

            try:
                parsed = json.loads(value)

                if isinstance(parsed, list):
                    return parsed

            except json.JSONDecodeError:
                pass

            return [
                item.strip()
                for item in value.split("|")
                if item.strip()
            ]

        if isinstance(value, list):
            return value

        return []

    def import_record(self, record, source, version):

        label = str(
            record.get("preferred_label")
            or record.get("label")
            or record.get("name")
            or ""
        ).strip()

        if not label:
            return False

        domain = record.get(
            "domain", "cell_biology"
        )

        if domain not in self.DOMAINS:
            raise ValueError(f"Dominio desconocido: {domain}")

        term_id = str(
            record.get("term_id")
            or record.get("id")
            or self._make_id(source, domain, label)
        )

        definition = str(
            record.get("definition")
            or record.get("description")
            or ""
        )

        synonyms = self._normalize_synonyms(
            record.get("synonyms", [])
        )

        language = record.get("language", "en")

        source_url = str(
            record.get("source_url")
            or record.get("url")
            or ""
        )

        now = datetime.now(
            timezone.utc
        ).isoformat()

        with self.connect() as db:

            # Las versiones anteriores se conservan.
            # Solo se cambia cuál es la versión actual.

            db.execute("""
                UPDATE m59_biology_term
                SET is_current = 0
                WHERE source = ? AND term_id = ?
            """, (source, term_id))

            db.execute("""
                INSERT INTO m59_biology_term (
                    term_id, source, domain,
                    preferred_label, definition,
                    synonyms, language, version,
                    is_current, source_url,
                    raw_json, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)

                ON CONFLICT(source, term_id, version)
                DO UPDATE SET
                    domain = excluded.domain,
                    preferred_label = excluded.preferred_label,
                    definition = excluded.definition,
                    synonyms = excluded.synonyms,
                    language = excluded.language,
                    is_current = 1,
                    source_url = excluded.source_url,
                    raw_json = excluded.raw_json,
                    updated_at = excluded.updated_at
            """, (
                term_id,
                source,
                domain,
                label,
                definition,
                json.dumps(synonyms, ensure_ascii=False),
                language,
                version,
                source_url,
                json.dumps(record, ensure_ascii=False),
                now
            ))

        return True

    def import_file(self, file_path, source, version):

        path = Path(file_path)

        if not path.exists():
            raise FileNotFoundError(path)

        suffix = path.suffix.lower()

        if suffix == ".csv":

            with path.open(
                encoding="utf-8-sig",
                newline=""
            ) as file:

                records = list(csv.DictReader(file))

        elif suffix == ".json":

            with path.open(encoding="utf-8") as file:
                data = json.load(file)

            records = (
                data if isinstance(data, list)
                else data.get("records", [data])
            )

        elif suffix == ".jsonl":

            with path.open(encoding="utf-8") as file:

                records = [
                    json.loads(line)
                    for line in file
                    if line.strip()
                ]

        else:
            raise ValueError(
                "Formato permitido: CSV, JSON o JSONL"
            )

        imported = 0

        for record in records:

            if self.import_record(
                record, source, version
            ):
                imported += 1

        with self.connect() as db:

            db.execute("""
                INSERT INTO m59_biology_sources
                (source, last_sync, dataset_version)
                VALUES (?, ?, ?)

                ON CONFLICT(source)
                DO UPDATE SET
                    last_sync = excluded.last_sync,
                    dataset_version = excluded.dataset_version
            """, (
                source,
                datetime.now(timezone.utc).isoformat(),
                version
            ))

        return imported

    def search(self, query, domain=None, limit=30):

        pattern = f"%{query}%"

        sql = """
            SELECT term_id, source, domain,
                   preferred_label, definition,
                   synonyms, language, version,
                   source_url, updated_at
            FROM m59_biology_term
            WHERE is_current = 1
              AND (
                preferred_label LIKE ?
                OR definition LIKE ?
                OR synonyms LIKE ?
              )
        """

        params = [pattern, pattern, pattern]

        if domain:

            sql += " AND domain = ?"
            params.append(domain)

        sql += " ORDER BY preferred_label LIMIT ?"
        params.append(limit)

        with self.connect() as db:

            rows = db.execute(
                sql, params
            ).fetchall()

            return [dict(row) for row in rows]

    def history(self, term_id, source=None):

        sql = """
            SELECT * FROM m59_biology_term
            WHERE term_id = ?
        """

        params = [term_id]

        if source:
            sql += " AND source = ?"
            params.append(source)

        sql += " ORDER BY updated_at DESC"

        with self.connect() as db:

            return [
                dict(row)
                for row in db.execute(sql, params)
            ]

    def status(self):

        with self.connect() as db:

            total = db.execute("""
                SELECT COUNT(*)
                FROM m59_biology_term
                WHERE is_current = 1
            """).fetchone()[0]

            by_domain = db.execute("""
                SELECT domain, COUNT(*)
                FROM m59_biology_term
                WHERE is_current = 1
                GROUP BY domain
            """).fetchall()

            sources = db.execute("""
                SELECT * FROM m59_biology_sources
            """).fetchall()

        return {
            "total_current_terms": total,
            "domains": {
                row[0]: row[1] for row in by_domain
            },
            "sources": [
                dict(row) for row in sources
            ]
        }


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument("--db",
        default="photonic_knowledge.db")

    parser.add_argument("--import-file")
    parser.add_argument("--source")
    parser.add_argument("--version")

    parser.add_argument("--search")
    parser.add_argument("--domain")
    parser.add_argument("--history")

    parser.add_argument("--status", action="store_true")

    args = parser.parse_args()

    connector = PhotonicM59BiologyConnector(
        args.db
    )

    if args.import_file:

        if not args.source or not args.version:
            parser.error(
                "--import-file necesita --source y --version"
            )

        count = connector.import_file(
            args.import_file,
            args.source,
            args.version
        )

        print(json.dumps({
            "imported": count,
            "status": "success"
        }, indent=2))

    elif args.search:

        results = connector.search(
            args.search,
            args.domain
        )

        print(json.dumps(
            results,
            ensure_ascii=False,
            indent=2
        ))

    elif args.history:

        print(json.dumps(
            connector.history(args.history),
            ensure_ascii=False,
            indent=2
        ))

    elif args.status:

        print(json.dumps(
            connector.status(),
            ensure_ascii=False,
            indent=2
        ))
