"""
=========================================================
PHOTONIC 40x40
MODULE 59
UNIVERSAL KNOWLEDGE LIBRARY ENGINE
Version 2.0.0
=========================================================

PURPOSE:
- Persistent scientific knowledge repository.
- External library synchronization.
- Incremental updates.
- Local search and retrieval.
- Source traceability.
- Central Engine compatibility.

DATABASE:
photonic_knowledge.db

IMPORTANT:
Only records actually retrieved from external sources
are stored. Full-text storage depends on source licenses.
"""

import os
import sys
import json
import time
import hashlib
import sqlite3
import urllib.parse
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET

from datetime import datetime, timezone


MODULE_ID = "photonic_knowledge_library_59"
VERSION = "2.0.0"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "photonic_knowledge.db")

USER_AGENT = "Photonic40x40-KnowledgeEngine/2.0"


# =====================================================
# DATABASE ENGINE
# =====================================================

class KnowledgeDatabase:

    def __init__(self, path=DATABASE):

        self.path = path
        self.connection = sqlite3.connect(
            self.path,
            timeout=30
        )

        self.connection.row_factory = sqlite3.Row

        self.connection.execute("PRAGMA busy_timeout=30000")
        self.connection.execute("PRAGMA journal_mode=WAL")
        self.connection.execute("PRAGMA foreign_keys=ON")

        self.initialize()

    def initialize(self):

        self.connection.executescript("""
        CREATE TABLE IF NOT EXISTS knowledge (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            source TEXT NOT NULL,
            source_id TEXT NOT NULL,
            category TEXT,
            query TEXT,
            title TEXT,
            content TEXT,
            url TEXT,
            evidence_type TEXT,
            metadata TEXT,
            raw_data TEXT,
            content_hash TEXT,
            retrieved_at REAL,
            updated_at REAL,
            UNIQUE(source, source_id)
        );

        CREATE TABLE IF NOT EXISTS sync_state (
            source TEXT NOT NULL,
            query TEXT NOT NULL,
            last_sync REAL,
            last_status TEXT,
            records_received INTEGER DEFAULT 0,
            error TEXT,
            PRIMARY KEY(source, query)
        );

        CREATE TABLE IF NOT EXISTS sync_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            source TEXT,
            query TEXT,
            started_at REAL,
            completed_at REAL,
            records_received INTEGER,
            status TEXT,
            error TEXT
        );

        CREATE TABLE IF NOT EXISTS library_config (
            key TEXT PRIMARY KEY,
            value TEXT
        );

        CREATE TABLE IF NOT EXISTS knowledge_versions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            source TEXT NOT NULL,
            source_id TEXT NOT NULL,
            version_number INTEGER NOT NULL,
            operation TEXT NOT NULL,
            category TEXT,
            query TEXT,
            title TEXT,
            content TEXT,
            url TEXT,
            evidence_type TEXT,
            metadata TEXT,
            raw_data TEXT,
            content_hash TEXT,
            changed_fields TEXT,
            created_at REAL,
            UNIQUE(source, source_id, version_number)
        );

        CREATE INDEX IF NOT EXISTS idx_versions_lookup
        ON knowledge_versions(source, source_id, version_number);

        CREATE INDEX IF NOT EXISTS idx_knowledge_source
        ON knowledge(source);

        CREATE INDEX IF NOT EXISTS idx_knowledge_category
        ON knowledge(category);

        CREATE INDEX IF NOT EXISTS idx_knowledge_title
        ON knowledge(title);

        CREATE INDEX IF NOT EXISTS idx_knowledge_updated
        ON knowledge(updated_at);

        CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_fts
        USING fts5(title, content, category, source, query,
                   content='knowledge',
                   content_rowid='id');

        CREATE TRIGGER IF NOT EXISTS knowledge_insert
        AFTER INSERT ON knowledge BEGIN
            INSERT INTO knowledge_fts(rowid,title,content,category,source,query)
            VALUES(new.id,new.title,new.content,new.category,new.source,new.query);
        END;

        CREATE TRIGGER IF NOT EXISTS knowledge_delete
        AFTER DELETE ON knowledge BEGIN
            INSERT INTO knowledge_fts(
                knowledge_fts,rowid,title,content,category,source,query
            )
            VALUES(
                'delete',old.id,old.title,old.content,
                old.category,old.source,old.query
            );
        END;

        CREATE TRIGGER IF NOT EXISTS knowledge_update
        AFTER UPDATE ON knowledge BEGIN
            INSERT INTO knowledge_fts(
                knowledge_fts,rowid,title,content,category,source,query
            )
            VALUES(
                'delete',old.id,old.title,old.content,
                old.category,old.source,old.query
            );

            INSERT INTO knowledge_fts(
                rowid,title,content,category,source,query
            )
            VALUES(
                new.id,new.title,new.content,
                new.category,new.source,new.query
            );
        END;
        """)

        # Migrate existing FTS5 table if created without the 'query' column
        fts_cols = [
            row[1]
            for row in self.connection.execute(
                "PRAGMA table_info(knowledge_fts)"
            ).fetchall()
        ]
        if "query" not in fts_cols:
            self.connection.executescript("""
            DROP TRIGGER IF EXISTS knowledge_insert;
            DROP TRIGGER IF EXISTS knowledge_delete;
            DROP TRIGGER IF EXISTS knowledge_update;
            DROP TABLE IF EXISTS knowledge_fts;

            CREATE VIRTUAL TABLE knowledge_fts
            USING fts5(title, content, category, source, query,
                       content='knowledge',
                       content_rowid='id');

            CREATE TRIGGER knowledge_insert
            AFTER INSERT ON knowledge BEGIN
                INSERT INTO knowledge_fts(rowid,title,content,category,source,query)
                VALUES(new.id,new.title,new.content,new.category,new.source,new.query);
            END;

            CREATE TRIGGER knowledge_delete
            AFTER DELETE ON knowledge BEGIN
                INSERT INTO knowledge_fts(
                    knowledge_fts,rowid,title,content,category,source,query
                )
                VALUES(
                    'delete',old.id,old.title,old.content,
                    old.category,old.source,old.query
                );
            END;

            CREATE TRIGGER knowledge_update
            AFTER UPDATE ON knowledge BEGIN
                INSERT INTO knowledge_fts(
                    knowledge_fts,rowid,title,content,category,source,query
                )
                VALUES(
                    'delete',old.id,old.title,old.content,
                    old.category,old.source,old.query
                );

                INSERT INTO knowledge_fts(
                    rowid,title,content,category,source,query
                )
                VALUES(
                    new.id,new.title,new.content,
                    new.category,new.source,new.query
                );
            END;

            INSERT INTO knowledge_fts(knowledge_fts) VALUES('rebuild');
            """)

        self.connection.commit()
        self.last_change_report = None

    def _compute_changed_fields(self, existing_row, new_values):
        comparable_keys = [
            "category",
            "query",
            "title",
            "content",
            "url",
            "evidence_type",
            "metadata",
            "raw_data",
        ]
        changed = []
        for key in comparable_keys:
            old_val = existing_row[key] if existing_row else None
            new_val = new_values.get(key)
            if old_val != new_val:
                changed.append(key)
        return changed

    def _append_version(
        self,
        source,
        source_id,
        operation,
        values,
        changed_fields,
        created_at,
    ):
        row = self.connection.execute(
            """
            SELECT COALESCE(MAX(version_number), 0) AS max_ver
            FROM knowledge_versions
            WHERE source=? AND source_id=?
            """,
            (source, source_id),
        ).fetchone()
        next_ver = int(row["max_ver"]) + 1

        self.connection.execute(
            """
            INSERT INTO knowledge_versions (
                source, source_id, version_number, operation,
                category, query, title, content, url, evidence_type,
                metadata, raw_data, content_hash, changed_fields, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                source,
                source_id,
                next_ver,
                operation,
                values.get("category", ""),
                values.get("query", ""),
                values.get("title", ""),
                values.get("content", ""),
                values.get("url", ""),
                values.get("evidence_type", ""),
                values.get("metadata", "{}"),
                values.get("raw_data", "{}"),
                values.get("content_hash", ""),
                json.dumps(changed_fields, ensure_ascii=False),
                created_at,
            ),
        )
        return next_ver

    def save(self, record):

        serialized = json.dumps(
            record,
            ensure_ascii=False,
            sort_keys=True
        )

        digest = hashlib.sha256(
            serialized.encode("utf-8")
        ).hexdigest()

        now = time.time()

        cursor = self.connection.execute("""
        SELECT * FROM knowledge
        WHERE source=? AND source_id=?
        """, (
            record["source"],
            record["source_id"]
        ))

        existing = cursor.fetchone()

        if existing and existing["content_hash"] == digest:
            self.last_change_report = {
                "source": record["source"],
                "source_id": record["source_id"],
                "operation": "unchanged",
                "changed_fields": [],
                "content_hash": digest,
            }
            return "unchanged"

        metadata_json = json.dumps(
            record.get("metadata", {}),
            ensure_ascii=False
        )
        new_values = {
            "category": record.get("category", ""),
            "query": record.get("query", ""),
            "title": record.get("title", ""),
            "content": record.get("content", ""),
            "url": record.get("url", ""),
            "evidence_type": record.get("evidence_type", ""),
            "metadata": metadata_json,
            "raw_data": serialized,
            "content_hash": digest,
        }

        op_label = "inserted" if not existing else "updated"
        changed_fields = (
            ["category", "query", "title", "content", "url", "evidence_type", "metadata", "raw_data"]
            if not existing
            else self._compute_changed_fields(existing, new_values)
        )

        self.connection.execute("""
        INSERT INTO knowledge (
            source, source_id, category, query,
            title, content, url, evidence_type,
            metadata, raw_data, content_hash,
            retrieved_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

        ON CONFLICT(source, source_id)
        DO UPDATE SET
            category=excluded.category,
            query=excluded.query,
            title=excluded.title,
            content=excluded.content,
            url=excluded.url,
            evidence_type=excluded.evidence_type,
            metadata=excluded.metadata,
            raw_data=excluded.raw_data,
            content_hash=excluded.content_hash,
            updated_at=excluded.updated_at
        """, (
            record["source"],
            record["source_id"],
            new_values["category"],
            new_values["query"],
            new_values["title"],
            new_values["content"],
            new_values["url"],
            new_values["evidence_type"],
            new_values["metadata"],
            new_values["raw_data"],
            digest,
            now,
            now
        ))

        version_number = self._append_version(
            record["source"],
            record["source_id"],
            op_label,
            new_values,
            changed_fields,
            now,
        )

        self.connection.commit()

        self.last_change_report = {
            "source": record["source"],
            "source_id": record["source_id"],
            "operation": op_label,
            "version_number": version_number,
            "changed_fields": changed_fields,
            "previous_hash": existing["content_hash"] if existing else None,
            "content_hash": digest,
        }

        return op_label

    def search(self, query, limit=30):

        cursor = self.connection.execute("""
        SELECT k.*
        FROM knowledge_fts f
        JOIN knowledge k ON k.id=f.rowid
        WHERE knowledge_fts MATCH ?
        ORDER BY rank
        LIMIT ?
        """, (query, limit))

        return [dict(row) for row in cursor.fetchall()]

    def get_versions(self, source, source_id):
        rows = self.connection.execute(
            """
            SELECT * FROM knowledge_versions
            WHERE source=? AND source_id=?
            ORDER BY version_number DESC
            """,
            (source, source_id),
        ).fetchall()
        result = []
        for row in rows:
            item = dict(row)
            try:
                item["changed_fields"] = json.loads(item.get("changed_fields") or "[]")
            except Exception:
                item["changed_fields"] = []
            result.append(item)
        return result

    def restore_version(self, source, source_id, version_number):
        target = self.connection.execute(
            """
            SELECT * FROM knowledge_versions
            WHERE source=? AND source_id=? AND version_number=?
            """,
            (source, source_id, int(version_number)),
        ).fetchone()

        if target is None:
            raise LookupError(
                f"Version {version_number} no encontrada para {source}:{source_id}"
            )

        current = self.connection.execute(
            "SELECT * FROM knowledge WHERE source=? AND source_id=?",
            (source, source_id),
        ).fetchone()

        now = time.time()
        restored_meta = {}
        try:
            restored_meta = json.loads(target["metadata"] or "{}")
        except Exception:
            restored_meta = {}
        restored_meta["restored_from_version"] = int(version_number)
        restored_meta["restoration_origin"] = "local_version_history"

        new_values = {
            "category": target["category"] or "",
            "query": target["query"] or "",
            "title": target["title"] or "",
            "content": target["content"] or "",
            "url": target["url"] or "",
            "evidence_type": target["evidence_type"] or "",
            "metadata": json.dumps(restored_meta, ensure_ascii=False),
            "raw_data": target["raw_data"] or "{}",
            "content_hash": target["content_hash"] or "",
        }

        changed_fields = (
            self._compute_changed_fields(current, new_values)
            if current is not None
            else ["*"]
        )

        self.connection.execute(
            """
            INSERT INTO knowledge (
                source, source_id, category, query,
                title, content, url, evidence_type,
                metadata, raw_data, content_hash,
                retrieved_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(source, source_id)
            DO UPDATE SET
                category=excluded.category,
                query=excluded.query,
                title=excluded.title,
                content=excluded.content,
                url=excluded.url,
                evidence_type=excluded.evidence_type,
                metadata=excluded.metadata,
                raw_data=excluded.raw_data,
                content_hash=excluded.content_hash,
                updated_at=excluded.updated_at
            """,
            (
                source,
                source_id,
                new_values["category"],
                new_values["query"],
                new_values["title"],
                new_values["content"],
                new_values["url"],
                new_values["evidence_type"],
                new_values["metadata"],
                new_values["raw_data"],
                new_values["content_hash"],
                now,
                now,
            ),
        )

        new_version_number = self._append_version(
            source,
            source_id,
            "restored",
            new_values,
            changed_fields,
            now,
        )

        self.connection.commit()

        return {
            "status": "restored",
            "restoration_mode": "local_version_history",
            "source": source,
            "source_id": source_id,
            "restored_from_version": int(version_number),
            "new_version_number": new_version_number,
            "changed_fields": changed_fields,
            "content_hash": new_values["content_hash"],
            "timestamp": now,
        }

    def record_sync_history(
        self, source, query, started_at, completed_at, records_received, status, error=None
    ):
        self.connection.execute(
            """
            INSERT INTO sync_history (
                source, query, started_at, completed_at,
                records_received, status, error
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (source, query, started_at, completed_at, records_received, status, error),
        )
        self.connection.commit()

    def get_status(self):

        total = self.connection.execute(
            "SELECT COUNT(*) FROM knowledge"
        ).fetchone()[0]

        total_versions = self.connection.execute(
            "SELECT COUNT(*) FROM knowledge_versions"
        ).fetchone()[0]

        sources = self.connection.execute("""
        SELECT source, COUNT(*) AS total
        FROM knowledge
        GROUP BY source
        """).fetchall()

        size = os.path.getsize(self.path)

        return {
            "database": self.path,
            "total_records": total,
            "total_versions": total_versions,
            "database_size_bytes": size,
            "sources": [dict(row) for row in sources]
        }

    def get_sync_state(self, source, query):

        row = self.connection.execute("""
        SELECT * FROM sync_state
        WHERE source=? AND query=?
        """, (source, query)).fetchone()

        return dict(row) if row else None

    def update_sync_state(
        self, source, query, status,
        received=0, error=None
    ):

        self.connection.execute("""
        INSERT INTO sync_state(
            source, query, last_sync,
            last_status, records_received, error
        )
        VALUES (?, ?, ?, ?, ?, ?)

        ON CONFLICT(source, query)
        DO UPDATE SET
            last_sync=excluded.last_sync,
            last_status=excluded.last_status,
            records_received=excluded.records_received,
            error=excluded.error
        """, (
            source, query, time.time(),
            status, received, error
        ))

        self.connection.commit()

    def close(self):
        self.connection.close()


# =====================================================
# EXTERNAL DATA CONNECTOR
# =====================================================

class ExternalKnowledgeConnector:

    def request(self, url):

        request = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "application/json, application/xml"
            }
        )

        with urllib.request.urlopen(
            request, timeout=30
        ) as response:

            return response.read().decode("utf-8")


# =====================================================
# SOURCE ADAPTERS
# =====================================================

class KnowledgeSources(ExternalKnowledgeConnector):

    def wikipedia(self, query, limit=20):

        params = urllib.parse.urlencode({
            "action": "query",
            "generator": "search",
            "gsrsearch": query,
            "gsrlimit": limit,
            "prop": "extracts|info",
            "exintro": 1,
            "explaintext": 1,
            "inprop": "url",
            "format": "json"
        })

        url = (
            "https://en.wikipedia.org/w/api.php?"
            + params
        )

        data = json.loads(self.request(url))
        records = []

        for page in data.get("query", {}).get(
            "pages", {}
        ).values():

            records.append({
                "source": "wikipedia",
                "source_id": str(page["pageid"]),
                "category": "general",
                "query": query,
                "title": page.get("title", ""),
                "content": page.get("extract", ""),
                "url": page.get("fullurl", ""),
                "evidence_type": "encyclopedic_reference",
                "metadata": {
                    "language": "en",
                    "page_id": page["pageid"],
                    "license": "CC BY-SA 4.0",
                    "full_text_allowed": True
                }
            })

        return records

    def pubchem(self, query):

        encoded = urllib.parse.quote(query, safe="")

        url = (
            "https://pubchem.ncbi.nlm.nih.gov/rest/pug/"
            "compound/name/"
            + encoded
            + "/property/MolecularFormula,"
            "MolecularWeight,IUPACName/JSON"
        )

        data = json.loads(self.request(url))
        records = []

        for item in data.get(
            "PropertyTable", {}
        ).get("Properties", []):

            cid = item.get("CID")

            records.append({
                "source": "pubchem",
                "source_id": str(cid),
                "category": "chemistry",
                "query": query,
                "title": item.get("IUPACName", query),
                "content": json.dumps(item),
                "url": (
                    "https://pubchem.ncbi.nlm.nih.gov/"
                    f"compound/{cid}"
                ),
                "evidence_type": "chemical_database",
                "metadata": {
                    "compound_id": cid,
                    "license": "Public Domain (NCBI/NLM)",
                    "full_text_allowed": True
                }
            })

        return records

    def europepmc(self, query, limit=20):

        params = urllib.parse.urlencode({
            "query": query,
            "format": "json",
            "pageSize": limit,
            "resultType": "core"
        })

        url = (
            "https://www.ebi.ac.uk/europepmc/"
            "webservices/rest/search?"
            + params
        )

        data = json.loads(self.request(url))
        records = []

        for item in data.get(
            "resultList", {}
        ).get("result", []):

            source = item.get("source", "MED")
            identifier = item.get("id", "")

            records.append({
                "source": "europepmc",
                "source_id": f"{source}:{identifier}",
                "category": "biomedicine",
                "query": query,
                "title": item.get("title", ""),
                "content": item.get("abstractText", ""),
                "url": (
                    "https://europepmc.org/article/"
                    f"{source}/{identifier}"
                ),
                "evidence_type": "biomedical_publication",
                "metadata": {
                    "doi": item.get("doi"),
                    "authors": item.get("authorString"),
                    "publication_date": item.get(
                        "firstPublicationDate"
                    ),
                    "open_access": item.get("isOpenAccess"),
                    "license": "Open Access / Abstract & metadata only when restricted",
                    "full_text_allowed": item.get("isOpenAccess") == "Y"
                }
            })

        return records

    def uniprot(self, query, limit=20):

        params = urllib.parse.urlencode({
            "query": query,
            "format": "json",
            "size": limit
        })

        url = (
            "https://rest.uniprot.org/uniprotkb/search?"
            + params
        )

        data = json.loads(self.request(url))
        records = []

        for item in data.get("results", []):

            accession = item.get(
                "primaryAccession", ""
            )

            protein = (
                item.get("proteinDescription", {})
                .get("recommendedName", {})
                .get("fullName", {})
                .get("value", "")
            )

            records.append({
                "source": "uniprot",
                "source_id": accession,
                "category": "biology",
                "query": query,
                "title": protein or accession,
                "content": json.dumps(item, ensure_ascii=False),
                "url": (
                    "https://www.uniprot.org/uniprotkb/"
                    + accession
                ),
                "evidence_type": "protein_database",
                "metadata": {
                    "accession": accession,
                    "license": "CC BY 4.0",
                    "full_text_allowed": True
                }
            })

        return records

    def arxiv(self, query, limit=20):

        params = urllib.parse.urlencode({
            "search_query": "all:" + query,
            "start": 0,
            "max_results": limit
        })

        url = (
            "https://export.arxiv.org/api/query?"
            + params
        )

        root = ET.fromstring(self.request(url))

        ns = {
            "a": "http://www.w3.org/2005/Atom"
        }

        records = []

        for entry in root.findall("a:entry", ns):

            identifier = entry.findtext(
                "a:id", "", ns
            )

            records.append({
                "source": "arxiv",
                "source_id": identifier,
                "category": "scientific",
                "query": query,
                "title": entry.findtext(
                    "a:title", "", ns
                ).strip(),
                "content": entry.findtext(
                    "a:summary", "", ns
                ).strip(),
                "url": identifier,
                "evidence_type": "scientific_preprint",
                "metadata": {
                    "published": entry.findtext(
                        "a:published", "", ns
                    ),
                    "license": "arXiv / Metadata & Abstract only",
                    "full_text_allowed": False
                }
            })

        return records


# =====================================================
# UNIVERSAL KNOWLEDGE LIBRARY ENGINE
# =====================================================

class UniversalKnowledgeLibrary:

    def __init__(self):

        self.db = KnowledgeDatabase()
        self.sources = KnowledgeSources()

        self.adapters = {
            "wikipedia": self.sources.wikipedia,
            "pubchem": self.sources.pubchem,
            "europepmc": self.sources.europepmc,
            "uniprot": self.sources.uniprot,
            "arxiv": self.sources.arxiv
        }

        self.default_interval = 86400

        self.default_topics = {
            "wikipedia": ["science", "chemistry"],
            "pubchem": ["water", "glucose"],
            "europepmc": ["molecular biology"],
            "uniprot": ["human insulin"],
            "arxiv": ["quantum physics"]
        }

    def sync_source(self, source, query):

        if source not in self.adapters:
            return {
                "status": "error",
                "error": "Unknown source"
            }

        started = time.time()

        try:

            records = self.adapters[source](query)

            inserted = 0
            updated = 0
            unchanged = 0
            changes = []

            for record in records:

                result = self.db.save(record)

                if result == "inserted":
                    inserted += 1
                    if self.db.last_change_report:
                        changes.append(self.db.last_change_report)
                elif result == "updated":
                    updated += 1
                    if self.db.last_change_report:
                        changes.append(self.db.last_change_report)
                else:
                    unchanged += 1

            completed = time.time()

            self.db.update_sync_state(
                source,
                query,
                "success",
                len(records)
            )
            self.db.record_sync_history(
                source,
                query,
                started,
                completed,
                len(records),
                "success",
                None
            )

            return {
                "status": "success",
                "source": source,
                "query": query,
                "received": len(records),
                "inserted": inserted,
                "updated": updated,
                "unchanged": unchanged,
                "changes": changes,
                "duration": round(
                    completed - started, 3
                )
            }

        except Exception as error:

            completed = time.time()
            self.db.update_sync_state(
                source,
                query,
                "error",
                0,
                str(error)
            )
            self.db.record_sync_history(
                source,
                query,
                started,
                completed,
                0,
                "error",
                str(error)
            )

            return {
                "status": "error",
                "source": source,
                "query": query,
                "error": str(error)
            }

    def sync_all(self, topics=None):

        topics = topics or self.default_topics

        results = []

        for source, queries in topics.items():

            for query in queries:

                results.append(
                    self.sync_source(source, query)
                )

                # Avoid sending requests too quickly.
                time.sleep(1)

        return results

    def update_due(self, interval=None):

        interval = interval or self.default_interval

        results = []

        for source, queries in self.default_topics.items():

            for query in queries:

                state = self.db.get_sync_state(
                    source, query
                )

                due = (
                    state is None
                    or time.time() - state["last_sync"]
                    >= interval
                )

                if due:
                    results.append(
                        self.sync_source(source, query)
                    )

        return results

    def search_local(self, query, limit=30):

        return self.db.search(query, limit)

    def get_history(self, source, source_id):

        return self.db.get_versions(source, str(source_id))

    def restore_local_version(self, source, source_id, version_number):

        return self.db.restore_version(source, str(source_id), int(version_number))

    def connectors(self):
        from photonic_m59_connectors import PhotonicM59Knowledge

        return PhotonicM59Knowledge(self.db.path)

    def biology_connectors(self):
        from photonic_m59_biology_connectors import PhotonicM59BiologyKnowledge

        return PhotonicM59BiologyKnowledge(self.db.path)

    def biology_ontology_connector(self):
        from photonic_m59_biology_connector import PhotonicM59BiologyConnector

        return PhotonicM59BiologyConnector(self.db.path)

    def cuantica(self):
        from pathlib import Path
        from modulo_59_cuantica import Modulo59Cuantica

        return Modulo59Cuantica(str(Path(self.db.path).parent / "modulo_59_cuantica.json"))

    def status(self):

        return {
            "module": MODULE_ID,
            "version": VERSION,
            "status": "ready",
            "database": self.db.get_status()
        }

    def execute(self, operation, payload=None):

        payload = payload or {}

        if operation == "status":
            return self.status()

        if operation == "search":
            return self.search_local(
                payload["query"],
                payload.get("limit", 30)
            )

        if operation == "sync":
            return self.sync_source(
                payload["source"],
                payload["query"]
            )

        if operation == "sync_all":
            return self.sync_all(
                payload.get("topics")
            )

        if operation == "update_due":
            return self.update_due(
                payload.get("interval")
            )

        if operation == "list_sources":
            return list(self.adapters.keys())

        if operation == "history":
            return self.get_history(
                payload["source"],
                payload["source_id"]
            )

        if operation == "restore_version":
            return self.restore_local_version(
                payload["source"],
                payload["source_id"],
                payload["version_number"]
            )

        if operation == "m59_status":
            return self.connectors().status()

        if operation == "m59_sync_pubchem":
            return self.connectors().sync_pubchem(payload["molecule_name"])

        if operation == "m59_concordance":
            return {"candidates": self.connectors().detect_concordance_candidates()}

        if operation == "m59_search":
            return self.connectors().search(payload["query"])

        if operation == "m59_bio_status":
            return self.biology_connectors().status()

        if operation == "m59_bio_sync_uniprot":
            return self.biology_connectors().sync_uniprot(
                payload["query"],
                payload.get("limit", 5),
            )

        if operation == "m59_bio_sync_gene":
            return self.biology_connectors().sync_ncbi_gene(
                payload["query"],
                payload.get("limit", 5),
            )

        if operation == "m59_bio_sync_europepmc":
            return self.biology_connectors().sync_europepmc(
                payload["query"],
                payload.get("limit", 5),
            )

        if operation == "m59_bio_concordance":
            return {"candidates": self.biology_connectors().detect_bio_concordance()}

        if operation == "m59_bio_search":
            return self.biology_connectors().search(payload["query"])

        if operation == "m59_bio_ontology_status":
            return self.biology_ontology_connector().status()

        if operation == "m59_bio_ontology_search":
            return self.biology_ontology_connector().search(
                payload["query"],
                payload.get("domain"),
                payload.get("limit", 30),
            )

        if operation == "m59_bio_ontology_history":
            return self.biology_ontology_connector().history(
                payload["term_id"],
                payload.get("source"),
            )

        if operation == "m59_cuantica_status":
            return self.cuantica().datos

        if operation == "m59_cuantica_register":
            return self.cuantica().registrar_o_actualizar(
                clave=payload["clave"],
                estado=payload["estado"],
                descripcion=payload["descripcion"],
                vinculos=payload.get("vinculos"),
            )

        if operation == "m59_cuantica_propagate":
            return self.cuantica().propagar_a_dominios(payload["clave"])

        return {
            "status": "error",
            "error": "Unsupported operation"
        }


# =====================================================
# JSON STDIN / STDOUT BRIDGE
# =====================================================

def main():

    engine = UniversalKnowledgeLibrary()

    for line in sys.stdin:

        try:

            request = json.loads(line)

            result = engine.execute(
                request.get("operation", "status"),
                request.get("payload", {})
            )

            print(
                json.dumps(
                    result,
                    ensure_ascii=False,
                    default=str
                ),
                flush=True
            )

        except Exception as error:

            print(
                json.dumps({
                    "status": "error",
                    "message": str(error)
                }),
                flush=True
            )


if __name__ == "__main__":
    main()
