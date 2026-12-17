"""
PHOTONIC 40x40
MODULE 59 - MOLECULAR + RAE KNOWLEDGE CONNECTORS

Persistent SQLite storage.
PubChem official PUG-REST connector.
RAE authorized CSV/JSONL importer.
Version history and candidate concordance.

Does not delete existing records or tables.
"""

import argparse
import csv
import hashlib
import json
import sqlite3
import time
import urllib.parse
import urllib.request

from pathlib import Path
from datetime import datetime, timezone


class PhotonicM59Knowledge:

    def __init__(self, database):
        self.database = Path(database).expanduser().resolve()

        if not self.database.is_file():
            raise FileNotFoundError(
                "Existing M59 database not found: "
                + str(self.database)
                + ". Refusing to create a parallel database."
            )

        self._initialize()

    @staticmethod
    def now():
        return datetime.now(timezone.utc).isoformat()

    @staticmethod
    def normalize(value):
        return " ".join(str(value).casefold().split())

    @staticmethod
    def digest(value):
        raw = json.dumps(
            value, ensure_ascii=False, sort_keys=True
        )
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def connect(self):
        con = sqlite3.connect(
            str(self.database), timeout=30
        )
        con.row_factory = sqlite3.Row
        con.execute("PRAGMA busy_timeout=30000")
        con.execute("PRAGMA foreign_keys=ON")
        return con

    def _initialize(self):
        with self.connect() as con:
            con.executescript("""
            CREATE TABLE IF NOT EXISTS m59_molecule (
                cid INTEGER PRIMARY KEY,
                preferred_name TEXT,
                formula TEXT,
                molecular_weight REAL,
                smiles TEXT,
                inchi TEXT,
                inchikey TEXT,
                iupac_name TEXT,
                synonyms_json TEXT,
                source TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS m59_molecule_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cid INTEGER NOT NULL,
                content_hash TEXT NOT NULL,
                snapshot_json TEXT NOT NULL,
                captured_at TEXT NOT NULL,
                UNIQUE(cid, content_hash)
            );

            CREATE TABLE IF NOT EXISTS m59_rae_term (
                term_key TEXT PRIMARY KEY,
                term TEXT NOT NULL,
                definition TEXT,
                source_id TEXT,
                edition TEXT,
                content_hash TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS m59_rae_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                term_key TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                snapshot_json TEXT NOT NULL,
                captured_at TEXT NOT NULL,
                UNIQUE(term_key, content_hash)
            );

            CREATE TABLE IF NOT EXISTS m59_concordance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cid INTEGER NOT NULL,
                term_key TEXT NOT NULL,
                relation TEXT NOT NULL,
                confidence TEXT NOT NULL,
                review_status TEXT NOT NULL DEFAULT 'PENDING',
                created_at TEXT NOT NULL,
                UNIQUE(cid, term_key, relation)
            );

            CREATE TABLE IF NOT EXISTS m59_connector_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source TEXT NOT NULL,
                operation TEXT NOT NULL,
                status TEXT NOT NULL,
                records INTEGER NOT NULL DEFAULT 0,
                details TEXT,
                executed_at TEXT NOT NULL
            );

            CREATE INDEX IF NOT EXISTS
                idx_m59_molecule_name
                ON m59_molecule(preferred_name);

            CREATE INDEX IF NOT EXISTS
                idx_m59_rae_name
                ON m59_rae_term(term);
            """)

    def log(self, source, operation, status,
            records=0, details=""):
        with self.connect() as con:
            con.execute("""
                INSERT INTO m59_connector_history
                (source, operation, status, records,
                 details, executed_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                source, operation, status,
                records, str(details), self.now()
            ))

    def request_json(self, url):
        request = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Photonic40x40-M59/1.0",
                "Accept": "application/json"
            }
        )

        with urllib.request.urlopen(
            request, timeout=30
        ) as response:
            return json.loads(
                response.read().decode("utf-8")
            )

    # -----------------------------------------
    # 1. PUBCHEM - MOLECULAR LIBRARY
    # -----------------------------------------

    def sync_pubchem(self, molecule_name):

        name = urllib.parse.quote(
            molecule_name, safe=""
        )

        base = (
            "https://pubchem.ncbi.nlm.nih.gov/rest/pug"
        )

        try:
            url = (
                f"{base}/compound/name/{name}/"
                "property/MolecularFormula,"
                "MolecularWeight,CanonicalSMILES,"
                "IsomericSMILES,IUPACName,InChI,InChIKey/JSON"
            )

            data = self.request_json(url)

            properties = data.get(
                "PropertyTable", {}
            ).get("Properties", [])

            saved = 0

            for item in properties:

                cid = int(item["CID"])

                # Respect PubChem request rate.
                time.sleep(0.25)

                synonyms_url = (
                    f"{base}/compound/cid/{cid}/"
                    "synonyms/JSON"
                )

                synonyms_data = self.request_json(
                    synonyms_url
                )

                synonyms = (
                    synonyms_data.get(
                        "InformationList", {}
                    ).get("Information", [{}])[0]
                    .get("Synonym", [])
                )

                record = {
                    "cid": cid,
                    "preferred_name": molecule_name,
                    "formula": item.get(
                        "MolecularFormula"
                    ),
                    "molecular_weight": item.get(
                        "MolecularWeight"
                    ),
                    "smiles": (
                        item.get("IsomericSMILES")
                        or item.get("ConnectivitySMILES")
                        or item.get("CanonicalSMILES")
                    ),
                    "inchi": item.get("InChI"),
                    "inchikey": item.get("InChIKey"),
                    "iupac_name": item.get("IUPACName"),
                    "synonyms": synonyms
                }

                content_hash = self.digest(record)

                with self.connect() as con:

                    previous = con.execute(
                        "SELECT content_hash FROM "
                        "m59_molecule WHERE cid=?",
                        (cid,)
                    ).fetchone()

                    con.execute("""
                        INSERT INTO m59_molecule
                        (cid, preferred_name, formula,
                         molecular_weight, smiles, inchi,
                         inchikey, iupac_name, synonyms_json,
                         source, content_hash, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?,
                                'PUBCHEM', ?, ?)
                        ON CONFLICT(cid) DO UPDATE SET
                            preferred_name=excluded.preferred_name,
                            formula=excluded.formula,
                            molecular_weight=excluded.molecular_weight,
                            smiles=excluded.smiles,
                            inchi=excluded.inchi,
                            inchikey=excluded.inchikey,
                            iupac_name=excluded.iupac_name,
                            synonyms_json=excluded.synonyms_json,
                            content_hash=excluded.content_hash,
                            updated_at=excluded.updated_at
                        WHERE m59_molecule.content_hash
                              != excluded.content_hash
                    """, (
                        cid,
                        record["preferred_name"],
                        record["formula"],
                        record["molecular_weight"],
                        record["smiles"],
                        record["inchi"],
                        record["inchikey"],
                        record["iupac_name"],
                        json.dumps(
                            synonyms, ensure_ascii=False
                        ),
                        content_hash,
                        self.now()
                    ))

                    if (
                        previous is None
                        or previous["content_hash"]
                        != content_hash
                    ):
                        con.execute("""
                            INSERT OR IGNORE INTO
                            m59_molecule_history
                            (cid, content_hash,
                             snapshot_json, captured_at)
                            VALUES (?, ?, ?, ?)
                        """, (
                            cid,
                            content_hash,
                            json.dumps(
                                record, ensure_ascii=False
                            ),
                            self.now()
                        ))

                saved += 1

            self.log(
                "PUBCHEM", "SYNC", "SUCCESS",
                saved, molecule_name
            )

            return {
                "status": "success",
                "records": saved
            }

        except Exception as error:

            self.log(
                "PUBCHEM", "SYNC", "ERROR",
                0, str(error)
            )

            return {
                "status": "error",
                "message": str(error)
            }

    # -----------------------------------------
    # 2. RAE - AUTHORIZED DATA IMPORT
    # -----------------------------------------

    def import_rae(self, filename, edition="unspecified"):

        path = Path(filename)

        if not path.is_file():
            raise FileNotFoundError(str(path))

        suffix = path.suffix.lower()

        if suffix == ".csv":
            with path.open(
                encoding="utf-8-sig",
                newline=""
            ) as file:
                records = list(csv.DictReader(file))

        elif suffix in (".jsonl", ".ndjson"):
            with path.open(encoding="utf-8") as file:
                records = [
                    json.loads(line)
                    for line in file if line.strip()
                ]

        elif suffix == ".json":
            with path.open(encoding="utf-8") as file:
                loaded = json.load(file)
                if isinstance(loaded, dict):
                    records = loaded.get("terms") or loaded.get("records") or [loaded]
                else:
                    records = loaded

        else:
            raise ValueError(
                "Use CSV, JSON or JSONL"
            )

        saved = 0

        for item in records:

            term = str(item.get("term", "")).strip()

            if not term:
                continue

            definition = item.get("definition", "")
            source_id = item.get("source_id", "")

            key = self.normalize(term)

            record = {
                "term": term,
                "definition": definition,
                "source_id": source_id,
                "edition": edition
            }

            content_hash = self.digest(record)

            with self.connect() as con:

                previous = con.execute(
                    "SELECT content_hash FROM "
                    "m59_rae_term WHERE term_key=?",
                    (key,)
                ).fetchone()

                con.execute("""
                    INSERT INTO m59_rae_term
                    (term_key, term, definition, source_id,
                     edition, content_hash, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(term_key) DO UPDATE SET
                        term=excluded.term,
                        definition=excluded.definition,
                        source_id=excluded.source_id,
                        edition=excluded.edition,
                        content_hash=excluded.content_hash,
                        updated_at=excluded.updated_at
                    WHERE m59_rae_term.content_hash
                          != excluded.content_hash
                """, (
                    key, term, definition, source_id,
                    edition, content_hash, self.now()
                ))

                if (
                    previous is None
                    or previous["content_hash"] != content_hash
                ):
                    con.execute("""
                        INSERT OR IGNORE INTO
                        m59_rae_history
                        (term_key, content_hash,
                         snapshot_json, captured_at)
                        VALUES (?, ?, ?, ?)
                    """, (
                        key, content_hash,
                        json.dumps(
                            record, ensure_ascii=False
                        ),
                        self.now()
                    ))

            saved += 1

        self.log(
            "RAE", "IMPORT", "SUCCESS",
            saved, str(path)
        )

        return {"status": "success", "records": saved}

    # -----------------------------------------
    # 3. MOLECULAR / LINGUISTIC CONCORDANCE
    # -----------------------------------------

    def detect_concordance_candidates(self):

        candidates = 0

        with self.connect() as con:

            molecules = con.execute("""
                SELECT cid, preferred_name, synonyms_json
                FROM m59_molecule
            """).fetchall()

            terms = {
                row["term_key"]: row["term"]
                for row in con.execute("""
                    SELECT term_key, term FROM m59_rae_term
                """)
            }

            for molecule in molecules:

                names = set()

                if molecule["preferred_name"]:
                    names.add(
                        self.normalize(
                            molecule["preferred_name"]
                        )
                    )

                for synonym in json.loads(
                    molecule["synonyms_json"] or "[]"
                ):
                    names.add(self.normalize(synonym))

                for name in names:

                    if name not in terms:
                        continue

                    con.execute("""
                        INSERT OR IGNORE INTO
                        m59_concordance
                        (cid, term_key, relation,
                         confidence, review_status, created_at)
                        VALUES (?, ?, ?, ?, ?, ?)
                    """, (
                        molecule["cid"],
                        name,
                        "EXACT_NAME_OR_SYNONYM",
                        "EXACT_TEXT_MATCH",
                        "PENDING_REVIEW",
                        self.now()
                    ))

                    candidates += 1

        self.log(
            "M59", "CONCORDANCE_SCAN",
            "SUCCESS", candidates
        )

        return candidates

    # -----------------------------------------
    # 4. LOCAL SEARCH AND STATUS
    # -----------------------------------------

    def search(self, query):

        pattern = "%" + query + "%"

        with self.connect() as con:

            molecules = [
                dict(row) for row in con.execute("""
                    SELECT * FROM m59_molecule
                    WHERE preferred_name LIKE ?
                       OR formula LIKE ?
                       OR iupac_name LIKE ?
                       OR inchikey LIKE ?
                """, (
                    pattern, pattern, pattern, pattern
                ))
            ]

            terms = [
                dict(row) for row in con.execute("""
                    SELECT * FROM m59_rae_term
                    WHERE term LIKE ? OR definition LIKE ?
                """, (pattern, pattern))
            ]

        return {
            "molecules": molecules,
            "rae_terms": terms
        }

    def status(self):

        with self.connect() as con:

            tables = {
                row["name"]
                for row in con.execute("""
                    SELECT name FROM sqlite_master
                    WHERE type='table'
                """)
            }

            def count(table):
                if table not in tables:
                    return 0
                return con.execute(
                    f"SELECT COUNT(*) FROM {table}"
                ).fetchone()[0]

            return {
                "database": str(self.database),
                "molecules": count("m59_molecule"),
                "molecular_versions":
                    count("m59_molecule_history"),
                "rae_terms": count("m59_rae_term"),
                "rae_versions": count("m59_rae_history"),
                "concordance_candidates":
                    count("m59_concordance")
            }


def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--db", required=True,
        help="Exact existing M59 SQLite database path"
    )

    parser.add_argument("--status", action="store_true")
    parser.add_argument("--molecule")
    parser.add_argument("--rae-import")
    parser.add_argument(
        "--rae-edition", default="unspecified"
    )
    parser.add_argument("--concordance", action="store_true")
    parser.add_argument("--search")

    args = parser.parse_args()

    library = PhotonicM59Knowledge(args.db)

    if args.status:
        result = library.status()

    elif args.molecule:
        result = library.sync_pubchem(args.molecule)

    elif args.rae_import:
        result = library.import_rae(
            args.rae_import, args.rae_edition
        )

    elif args.concordance:
        result = {
            "candidates":
                library.detect_concordance_candidates()
        }

    elif args.search:
        result = library.search(args.search)

    else:
        parser.print_help()
        return

    print(json.dumps(
        result, ensure_ascii=False, indent=2
    ))


if __name__ == "__main__":
    main()
