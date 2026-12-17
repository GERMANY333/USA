"""
PHOTONIC 40x40
MODULE 59 - BIOLOGY KNOWLEDGE CONNECTORS

Persistent SQLite storage (additive on existing photonic_knowledge.db).
UniProtKB official REST API connector (proteins, sequences, GO/EC).
NCBI Entrez Gene official E-utilities connector (genes, loci, aliases).
Europe PMC official REST API connector (biomedical literature & abstracts).
Version history (SHA-256) and cross-domain biological concordance.

Does not delete existing records or tables.
"""

import argparse
import hashlib
import json
import sqlite3
import time
import urllib.parse
import urllib.request

from datetime import datetime, timezone
from pathlib import Path


class PhotonicM59BiologyKnowledge:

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
        raw = json.dumps(value, ensure_ascii=False, sort_keys=True)
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def connect(self):
        con = sqlite3.connect(str(self.database), timeout=30)
        con.row_factory = sqlite3.Row
        con.execute("PRAGMA busy_timeout=30000")
        con.execute("PRAGMA foreign_keys=ON")
        return con

    def _initialize(self):
        with self.connect() as con:
            con.executescript("""
            CREATE TABLE IF NOT EXISTS m59_protein (
                accession TEXT PRIMARY KEY,
                entry_name TEXT,
                protein_name TEXT,
                gene_name TEXT,
                organism TEXT,
                tax_id INTEGER,
                sequence_length INTEGER,
                sequence TEXT,
                function_summary TEXT,
                ec_numbers_json TEXT,
                go_terms_json TEXT,
                source TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS m59_protein_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                accession TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                snapshot_json TEXT NOT NULL,
                captured_at TEXT NOT NULL,
                UNIQUE(accession, content_hash)
            );

            CREATE TABLE IF NOT EXISTS m59_gene (
                gene_id INTEGER PRIMARY KEY,
                symbol TEXT,
                description TEXT,
                organism TEXT,
                tax_id INTEGER,
                chromosome TEXT,
                map_location TEXT,
                summary TEXT,
                aliases_json TEXT,
                source TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS m59_gene_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                gene_id INTEGER NOT NULL,
                content_hash TEXT NOT NULL,
                snapshot_json TEXT NOT NULL,
                captured_at TEXT NOT NULL,
                UNIQUE(gene_id, content_hash)
            );

            CREATE TABLE IF NOT EXISTS m59_bio_publication (
                pub_key TEXT PRIMARY KEY,
                pmid TEXT,
                pmcid TEXT,
                doi TEXT,
                title TEXT,
                authors TEXT,
                journal TEXT,
                pub_year TEXT,
                abstract_text TEXT,
                is_open_access TEXT,
                query TEXT,
                source TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS m59_bio_publication_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pub_key TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                snapshot_json TEXT NOT NULL,
                captured_at TEXT NOT NULL,
                UNIQUE(pub_key, content_hash)
            );

            CREATE TABLE IF NOT EXISTS m59_bio_concordance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                left_type TEXT NOT NULL,
                left_id TEXT NOT NULL,
                right_type TEXT NOT NULL,
                right_id TEXT NOT NULL,
                relation TEXT NOT NULL,
                confidence TEXT NOT NULL,
                review_status TEXT NOT NULL DEFAULT 'PENDING_REVIEW',
                created_at TEXT NOT NULL,
                UNIQUE(left_type, left_id, right_type, right_id, relation)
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

            CREATE INDEX IF NOT EXISTS idx_m59_protein_gene
                ON m59_protein(gene_name);

            CREATE INDEX IF NOT EXISTS idx_m59_protein_name
                ON m59_protein(protein_name);

            CREATE INDEX IF NOT EXISTS idx_m59_gene_symbol
                ON m59_gene(symbol);

            CREATE INDEX IF NOT EXISTS idx_m59_bio_pub_year
                ON m59_bio_publication(pub_year);
            """)

    def log(self, source, operation, status, records=0, details=""):
        with self.connect() as con:
            con.execute(
                """
                INSERT INTO m59_connector_history
                (source, operation, status, records, details, executed_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (source, operation, status, records, str(details), self.now()),
            )

    def request_json(self, url):
        request = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Photonic40x40-M59-Biology/1.0",
                "Accept": "application/json",
            },
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.loads(response.read().decode("utf-8"))

    # -----------------------------------------
    # 1. UNIPROTKB - PROTEOMICS CONNECTOR
    # -----------------------------------------

    def sync_uniprot(self, query, limit=5):
        safe_limit = max(1, min(25, int(limit)))
        params = urllib.parse.urlencode(
            {
                "query": query,
                "format": "json",
                "size": safe_limit,
            }
        )
        url = "https://rest.uniprot.org/uniprotkb/search?" + params

        try:
            data = self.request_json(url)
            results = data.get("results", [])
            saved = 0

            for item in results:
                accession = str(item.get("primaryAccession", "")).strip()
                if not accession:
                    continue

                entry_name = item.get("uniProtkbId", "")
                prot_desc = item.get("proteinDescription", {})
                rec_name = prot_desc.get("recommendedName", {})
                protein_name = (
                    rec_name.get("fullName", {}).get("value")
                    or (
                        prot_desc.get("submissionNames", [{}])[0]
                        .get("fullName", {})
                        .get("value")
                        if prot_desc.get("submissionNames")
                        else ""
                    )
                    or accession
                )

                ec_numbers = [
                    ec.get("value")
                    for ec in rec_name.get("ecNumbers", [])
                    if ec.get("value")
                ]

                genes = item.get("genes", [])
                gene_name = ""
                if genes:
                    gene_name = genes[0].get("geneName", {}).get("value", "")

                org = item.get("organism", {})
                organism = org.get("scientificName", "")
                tax_id = org.get("taxonId")

                seq_obj = item.get("sequence", {})
                seq_val = seq_obj.get("value", "")
                seq_len = seq_obj.get("length", len(seq_val) if seq_val else 0)

                function_texts = []
                for comment in item.get("comments", []):
                    if comment.get("commentType") == "FUNCTION":
                        for txt in comment.get("texts", []):
                            if txt.get("value"):
                                function_texts.append(txt["value"])
                function_summary = " ".join(function_texts).strip()

                go_terms = []
                for xref in item.get("uniProtKBCrossReferences", []):
                    if xref.get("database") == "GO":
                        go_id = xref.get("id")
                        term_label = ""
                        for prop in xref.get("properties", []):
                            if prop.get("key") == "GoTerm":
                                term_label = prop.get("value", "")
                                break
                        if go_id:
                            go_terms.append({"id": go_id, "term": term_label})

                record = {
                    "accession": accession,
                    "entry_name": entry_name,
                    "protein_name": protein_name,
                    "gene_name": gene_name,
                    "organism": organism,
                    "tax_id": tax_id,
                    "sequence_length": seq_len,
                    "sequence": seq_val,
                    "function_summary": function_summary,
                    "ec_numbers": ec_numbers,
                    "go_terms": go_terms[:30],
                }
                content_hash = self.digest(record)

                with self.connect() as con:
                    previous = con.execute(
                        "SELECT content_hash FROM m59_protein WHERE accession=?",
                        (accession,),
                    ).fetchone()

                    con.execute(
                        """
                        INSERT INTO m59_protein (
                            accession, entry_name, protein_name, gene_name,
                            organism, tax_id, sequence_length, sequence,
                            function_summary, ec_numbers_json, go_terms_json,
                            source, content_hash, updated_at
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'UNIPROT', ?, ?)
                        ON CONFLICT(accession) DO UPDATE SET
                            entry_name=excluded.entry_name,
                            protein_name=excluded.protein_name,
                            gene_name=excluded.gene_name,
                            organism=excluded.organism,
                            tax_id=excluded.tax_id,
                            sequence_length=excluded.sequence_length,
                            sequence=excluded.sequence,
                            function_summary=excluded.function_summary,
                            ec_numbers_json=excluded.ec_numbers_json,
                            go_terms_json=excluded.go_terms_json,
                            content_hash=excluded.content_hash,
                            updated_at=excluded.updated_at
                        WHERE m59_protein.content_hash != excluded.content_hash
                        """,
                        (
                            accession,
                            entry_name,
                            protein_name,
                            gene_name,
                            organism,
                            tax_id,
                            seq_len,
                            seq_val,
                            function_summary,
                            json.dumps(ec_numbers, ensure_ascii=False),
                            json.dumps(go_terms[:30], ensure_ascii=False),
                            content_hash,
                            self.now(),
                        ),
                    )

                    if previous is None or previous["content_hash"] != content_hash:
                        con.execute(
                            """
                            INSERT OR IGNORE INTO m59_protein_history
                            (accession, content_hash, snapshot_json, captured_at)
                            VALUES (?, ?, ?, ?)
                            """,
                            (
                                accession,
                                content_hash,
                                json.dumps(record, ensure_ascii=False),
                                self.now(),
                            ),
                        )

                saved += 1

            self.log("UNIPROT", "SYNC", "SUCCESS", saved, query)
            return {"status": "success", "records": saved}

        except Exception as error:
            self.log("UNIPROT", "SYNC", "ERROR", 0, str(error))
            return {"status": "error", "message": str(error)}

    # -----------------------------------------
    # 2. NCBI ENTREZ GENE CONNECTOR
    # -----------------------------------------

    def sync_ncbi_gene(self, query, limit=5):
        safe_limit = max(1, min(25, int(limit)))
        base = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils"

        try:
            search_params = urllib.parse.urlencode(
                {
                    "db": "gene",
                    "term": query,
                    "retmode": "json",
                    "retmax": safe_limit,
                }
            )
            search_data = self.request_json(f"{base}/esearch.fcgi?{search_params}")
            id_list = search_data.get("esearchresult", {}).get("idlist", [])

            if not id_list:
                self.log("NCBI_GENE", "SYNC", "SUCCESS", 0, query)
                return {"status": "success", "records": 0}

            # Respect NCBI E-utilities rate limit (max 3 requests/sec without API key)
            time.sleep(0.35)

            summary_params = urllib.parse.urlencode(
                {
                    "db": "gene",
                    "id": ",".join(id_list),
                    "retmode": "json",
                }
            )
            summary_data = self.request_json(f"{base}/esummary.fcgi?{summary_params}")
            result_map = summary_data.get("result", {})

            saved = 0
            for raw_id in id_list:
                item = result_map.get(str(raw_id))
                if not isinstance(item, dict):
                    continue

                gene_id = int(raw_id)
                symbol = item.get("name", "")
                description = item.get("description", "")
                org_obj = item.get("organism", {})
                organism = org_obj.get("scientificname", "")
                tax_id = org_obj.get("taxid")
                chromosome = str(item.get("chromosome", ""))
                map_location = str(item.get("maplocation", ""))
                summary_text = item.get("summary", "")
                raw_aliases = item.get("otheraliases", "")
                aliases = [a.strip() for a in raw_aliases.split(",") if a.strip()]

                record = {
                    "gene_id": gene_id,
                    "symbol": symbol,
                    "description": description,
                    "organism": organism,
                    "tax_id": tax_id,
                    "chromosome": chromosome,
                    "map_location": map_location,
                    "summary": summary_text,
                    "aliases": aliases,
                }
                content_hash = self.digest(record)

                with self.connect() as con:
                    previous = con.execute(
                        "SELECT content_hash FROM m59_gene WHERE gene_id=?",
                        (gene_id,),
                    ).fetchone()

                    con.execute(
                        """
                        INSERT INTO m59_gene (
                            gene_id, symbol, description, organism, tax_id,
                            chromosome, map_location, summary, aliases_json,
                            source, content_hash, updated_at
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'NCBI_GENE', ?, ?)
                        ON CONFLICT(gene_id) DO UPDATE SET
                            symbol=excluded.symbol,
                            description=excluded.description,
                            organism=excluded.organism,
                            tax_id=excluded.tax_id,
                            chromosome=excluded.chromosome,
                            map_location=excluded.map_location,
                            summary=excluded.summary,
                            aliases_json=excluded.aliases_json,
                            content_hash=excluded.content_hash,
                            updated_at=excluded.updated_at
                        WHERE m59_gene.content_hash != excluded.content_hash
                        """,
                        (
                            gene_id,
                            symbol,
                            description,
                            organism,
                            tax_id,
                            chromosome,
                            map_location,
                            summary_text,
                            json.dumps(aliases, ensure_ascii=False),
                            content_hash,
                            self.now(),
                        ),
                    )

                    if previous is None or previous["content_hash"] != content_hash:
                        con.execute(
                            """
                            INSERT OR IGNORE INTO m59_gene_history
                            (gene_id, content_hash, snapshot_json, captured_at)
                            VALUES (?, ?, ?, ?)
                            """,
                            (
                                gene_id,
                                content_hash,
                                json.dumps(record, ensure_ascii=False),
                                self.now(),
                            ),
                        )

                saved += 1

            self.log("NCBI_GENE", "SYNC", "SUCCESS", saved, query)
            return {"status": "success", "records": saved}

        except Exception as error:
            self.log("NCBI_GENE", "SYNC", "ERROR", 0, str(error))
            return {"status": "error", "message": str(error)}

    # -----------------------------------------
    # 3. EUROPE PMC - BIOMEDICAL LITERATURE
    # -----------------------------------------

    def sync_europepmc(self, query, limit=5):
        safe_limit = max(1, min(25, int(limit)))
        params = urllib.parse.urlencode(
            {
                "query": query,
                "format": "json",
                "pageSize": safe_limit,
                "resultType": "core",
            }
        )
        url = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?" + params

        try:
            data = self.request_json(url)
            results = data.get("resultList", {}).get("result", [])
            saved = 0

            for item in results:
                src = item.get("source", "MED")
                ident = str(item.get("id", "")).strip()
                if not ident:
                    continue
                pub_key = f"{src}:{ident}"

                record = {
                    "pub_key": pub_key,
                    "pmid": item.get("pmid", ""),
                    "pmcid": item.get("pmcid", ""),
                    "doi": item.get("doi", ""),
                    "title": item.get("title", ""),
                    "authors": item.get("authorString", ""),
                    "journal": item.get("journalTitle", ""),
                    "pub_year": str(item.get("pubYear", "")),
                    "abstract_text": item.get("abstractText", ""),
                    "is_open_access": item.get("isOpenAccess", ""),
                    "query": query,
                }
                content_hash = self.digest(record)

                with self.connect() as con:
                    previous = con.execute(
                        "SELECT content_hash FROM m59_bio_publication WHERE pub_key=?",
                        (pub_key,),
                    ).fetchone()

                    con.execute(
                        """
                        INSERT INTO m59_bio_publication (
                            pub_key, pmid, pmcid, doi, title, authors,
                            journal, pub_year, abstract_text, is_open_access,
                            query, source, content_hash, updated_at
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'EUROPE_PMC', ?, ?)
                        ON CONFLICT(pub_key) DO UPDATE SET
                            pmid=excluded.pmid,
                            pmcid=excluded.pmcid,
                            doi=excluded.doi,
                            title=excluded.title,
                            authors=excluded.authors,
                            journal=excluded.journal,
                            pub_year=excluded.pub_year,
                            abstract_text=excluded.abstract_text,
                            is_open_access=excluded.is_open_access,
                            query=excluded.query,
                            content_hash=excluded.content_hash,
                            updated_at=excluded.updated_at
                        WHERE m59_bio_publication.content_hash != excluded.content_hash
                        """,
                        (
                            pub_key,
                            record["pmid"],
                            record["pmcid"],
                            record["doi"],
                            record["title"],
                            record["authors"],
                            record["journal"],
                            record["pub_year"],
                            record["abstract_text"],
                            record["is_open_access"],
                            query,
                            content_hash,
                            self.now(),
                        ),
                    )

                    if previous is None or previous["content_hash"] != content_hash:
                        con.execute(
                            """
                            INSERT OR IGNORE INTO m59_bio_publication_history
                            (pub_key, content_hash, snapshot_json, captured_at)
                            VALUES (?, ?, ?, ?)
                            """,
                            (
                                pub_key,
                                content_hash,
                                json.dumps(record, ensure_ascii=False),
                                self.now(),
                            ),
                        )

                saved += 1

            self.log("EUROPE_PMC", "SYNC", "SUCCESS", saved, query)
            return {"status": "success", "records": saved}

        except Exception as error:
            self.log("EUROPE_PMC", "SYNC", "ERROR", 0, str(error))
            return {"status": "error", "message": str(error)}

    # -----------------------------------------
    # 4. BIOLOGICAL / CROSS-DOMAIN CONCORDANCE
    # -----------------------------------------

    def detect_bio_concordance(self):
        candidates = 0

        with self.connect() as con:
            tables = {
                row["name"]
                for row in con.execute(
                    "SELECT name FROM sqlite_master WHERE type='table'"
                )
            }

            proteins = con.execute(
                "SELECT accession, protein_name, gene_name, tax_id, function_summary FROM m59_protein"
            ).fetchall()
            genes = con.execute(
                "SELECT gene_id, symbol, description, tax_id, aliases_json FROM m59_gene"
            ).fetchall()

            gene_by_symbol = {}
            for g in genes:
                sym = self.normalize(g["symbol"] or "")
                if sym:
                    gene_by_symbol.setdefault(sym, []).append(g)
                for alias in json.loads(g["aliases_json"] or "[]"):
                    ak = self.normalize(alias)
                    if ak:
                        gene_by_symbol.setdefault(ak, []).append(g)

            # 1) Protein <-> Gene symbol match
            for p in proteins:
                pgene = self.normalize(p["gene_name"] or "")
                if pgene and pgene in gene_by_symbol:
                    for g in gene_by_symbol[pgene]:
                        confidence = (
                            "EXACT_SYMBOL_AND_TAXID"
                            if (p["tax_id"] and g["tax_id"] and p["tax_id"] == g["tax_id"])
                            else "EXACT_GENE_SYMBOL"
                        )
                        cur = con.execute(
                            """
                            INSERT OR IGNORE INTO m59_bio_concordance
                            (left_type, left_id, right_type, right_id, relation, confidence, review_status, created_at)
                            VALUES (?, ?, ?, ?, ?, ?, 'PENDING_REVIEW', ?)
                            """,
                            (
                                "PROTEIN",
                                p["accession"],
                                "GENE",
                                str(g["gene_id"]),
                                "ENCODES_OR_SYMBOL_MATCH",
                                confidence,
                                self.now(),
                            ),
                        )
                        candidates += cur.rowcount

            # 2) Protein/Gene <-> RAE Term match (if m59_rae_term exists)
            if "m59_rae_term" in tables:
                rae_terms = {
                    row["term_key"]: row["term"]
                    for row in con.execute("SELECT term_key, term FROM m59_rae_term")
                }
                for p in proteins:
                    pname = self.normalize(p["protein_name"] or "")
                    pgene = self.normalize(p["gene_name"] or "")
                    for key in {pname, pgene}:
                        if key and key in rae_terms:
                            cur = con.execute(
                                """
                                INSERT OR IGNORE INTO m59_bio_concordance
                                (left_type, left_id, right_type, right_id, relation, confidence, review_status, created_at)
                                VALUES (?, ?, ?, ?, ?, ?, 'PENDING_REVIEW', ?)
                                """,
                                (
                                    "PROTEIN",
                                    p["accession"],
                                    "RAE_TERM",
                                    key,
                                    "EXACT_TERM_MATCH",
                                    "EXACT_TEXT_MATCH",
                                    self.now(),
                                ),
                            )
                            candidates += cur.rowcount

                for g in genes:
                    gsym = self.normalize(g["symbol"] or "")
                    gdesc = self.normalize(g["description"] or "")
                    for key in {gsym, gdesc}:
                        if key and key in rae_terms:
                            cur = con.execute(
                                """
                                INSERT OR IGNORE INTO m59_bio_concordance
                                (left_type, left_id, right_type, right_id, relation, confidence, review_status, created_at)
                                VALUES (?, ?, ?, ?, ?, ?, 'PENDING_REVIEW', ?)
                                """,
                                (
                                    "GENE",
                                    str(g["gene_id"]),
                                    "RAE_TERM",
                                    key,
                                    "EXACT_TERM_MATCH",
                                    "EXACT_TEXT_MATCH",
                                    self.now(),
                                ),
                            )
                            candidates += cur.rowcount

            # 3) Protein <-> PubChem Molecule mention in function_summary (if m59_molecule exists)
            if "m59_molecule" in tables:
                molecules = con.execute(
                    "SELECT cid, preferred_name FROM m59_molecule"
                ).fetchall()
                for p in proteins:
                    fn_norm = self.normalize(p["function_summary"] or "")
                    if not fn_norm:
                        continue
                    for m in molecules:
                        mname = self.normalize(m["preferred_name"] or "")
                        if len(mname) >= 4 and f" {mname} " in f" {fn_norm} ":
                            cur = con.execute(
                                """
                                INSERT OR IGNORE INTO m59_bio_concordance
                                (left_type, left_id, right_type, right_id, relation, confidence, review_status, created_at)
                                VALUES (?, ?, ?, ?, ?, ?, 'PENDING_REVIEW', ?)
                                """,
                                (
                                    "PROTEIN",
                                    p["accession"],
                                    "MOLECULE",
                                    str(m["cid"]),
                                    "FUNCTION_MENTIONS_MOLECULE",
                                    "TEXT_MENTION",
                                    self.now(),
                                ),
                            )
                            candidates += cur.rowcount

        self.log("M59_BIO", "CONCORDANCE_SCAN", "SUCCESS", candidates)
        return candidates

    # -----------------------------------------
    # 5. LOCAL SEARCH AND STATUS
    # -----------------------------------------

    def search(self, query):
        pattern = "%" + query + "%"

        with self.connect() as con:
            proteins = [
                dict(row)
                for row in con.execute(
                    """
                    SELECT accession, entry_name, protein_name, gene_name,
                           organism, tax_id, sequence_length, function_summary,
                           ec_numbers_json, go_terms_json, source, content_hash, updated_at
                    FROM m59_protein
                    WHERE accession LIKE ?
                       OR entry_name LIKE ?
                       OR protein_name LIKE ?
                       OR gene_name LIKE ?
                       OR organism LIKE ?
                       OR function_summary LIKE ?
                    """,
                    (pattern, pattern, pattern, pattern, pattern, pattern),
                )
            ]

            genes = [
                dict(row)
                for row in con.execute(
                    """
                    SELECT * FROM m59_gene
                    WHERE symbol LIKE ?
                       OR description LIKE ?
                       OR organism LIKE ?
                       OR summary LIKE ?
                    """,
                    (pattern, pattern, pattern, pattern),
                )
            ]

            publications = [
                dict(row)
                for row in con.execute(
                    """
                    SELECT * FROM m59_bio_publication
                    WHERE title LIKE ?
                       OR abstract_text LIKE ?
                       OR authors LIKE ?
                       OR doi LIKE ?
                    """,
                    (pattern, pattern, pattern, pattern),
                )
            ]

        return {
            "proteins": proteins,
            "genes": genes,
            "publications": publications,
        }

    def status(self):
        with self.connect() as con:
            tables = {
                row["name"]
                for row in con.execute(
                    "SELECT name FROM sqlite_master WHERE type='table'"
                )
            }

            def count(table):
                if table not in tables:
                    return 0
                return con.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]

            return {
                "database": str(self.database),
                "proteins": count("m59_protein"),
                "protein_versions": count("m59_protein_history"),
                "genes": count("m59_gene"),
                "gene_versions": count("m59_gene_history"),
                "publications": count("m59_bio_publication"),
                "publication_versions": count("m59_bio_publication_history"),
                "bio_concordance_candidates": count("m59_bio_concordance"),
            }


def main():
    parser = argparse.ArgumentParser(
        description="PHOTONIC 40x40 - Module 59 Biology Knowledge Connectors"
    )
    parser.add_argument(
        "--db",
        required=True,
        help="Exact existing M59 SQLite database path",
    )
    parser.add_argument("--status", action="store_true")
    parser.add_argument("--protein", help="Sync UniProtKB protein query")
    parser.add_argument("--gene", help="Sync NCBI Entrez Gene query")
    parser.add_argument("--literature", help="Sync Europe PMC biomedical query")
    parser.add_argument("--limit", type=int, default=5)
    parser.add_argument("--concordance", action="store_true")
    parser.add_argument("--search", help="Search local biology tables")

    args = parser.parse_args()
    library = PhotonicM59BiologyKnowledge(args.db)

    if args.status:
        result = library.status()
    elif args.protein:
        result = library.sync_uniprot(args.protein, args.limit)
    elif args.gene:
        result = library.sync_ncbi_gene(args.gene, args.limit)
    elif args.literature:
        result = library.sync_europepmc(args.literature, args.limit)
    elif args.concordance:
        result = {"candidates": library.detect_bio_concordance()}
    elif args.search:
        result = library.search(args.search)
    else:
        parser.print_help()
        return

    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
