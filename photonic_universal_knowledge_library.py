#!/usr/bin/env python3
"""
PHOTONIC 40x40 - MODULE 59
Entrypoint & CLI / Universal Connector 2.0 Adapter for
Universal Knowledge Library Engine (photonic_knowledge_library_59.py)
"""

from __future__ import annotations

import argparse
import json
import select
import sys

from photonic_knowledge_library_59 import (
    DATABASE,
    MODULE_ID,
    USER_AGENT,
    VERSION,
    ExternalKnowledgeConnector,
    KnowledgeDatabase,
    KnowledgeSources,
    UniversalKnowledgeLibrary,
)

__all__ = [
    "MODULE_ID",
    "VERSION",
    "DATABASE",
    "USER_AGENT",
    "KnowledgeDatabase",
    "ExternalKnowledgeConnector",
    "KnowledgeSources",
    "UniversalKnowledgeLibrary",
    "status",
    "list_sources",
    "search",
    "sync",
    "sync_all",
    "update_due",
    "history",
    "restore_version",
    "execute",
    "main",
]

_default_engine: UniversalKnowledgeLibrary | None = None


def _get_engine() -> UniversalKnowledgeLibrary:
    global _default_engine
    if _default_engine is None:
        _default_engine = UniversalKnowledgeLibrary()
    return _default_engine


# ============================================================
# TOP-LEVEL ADAPTER FUNCTIONS FOR UNIVERSAL GLOBAL CONNECTOR 2.0
# ============================================================

def status(payload=None):
    return _get_engine().execute("status", payload or {})


def list_sources(payload=None):
    return _get_engine().execute("list_sources", payload or {})


def search(payload=None):
    return _get_engine().execute("search", payload or {})


def sync(payload=None):
    return _get_engine().execute("sync", payload or {})


def sync_all(payload=None):
    return _get_engine().execute("sync_all", payload or {})


def update_due(payload=None):
    return _get_engine().execute("update_due", payload or {})


def history(payload=None):
    return _get_engine().execute("history", payload or {})


def restore_version(payload=None):
    return _get_engine().execute("restore_version", payload or {})


def execute(payload=None):
    """Universal dispatch compatible with photonic_global_connector.py PythonAdapter."""
    payload = payload or {}
    operation = payload.get("operation", "status")
    op_payload = payload.get("payload", payload)
    return _get_engine().execute(operation, op_payload)


def _run_stdin_bridge(engine: UniversalKnowledgeLibrary, force_bridge: bool = False) -> bool:
    """Process piped JSON lines if --bridge is passed or stdin has immediate data."""
    if not force_bridge:
        if sys.stdin.isatty():
            return False
        ready, _, _ = select.select([sys.stdin], [], [], 0.05)
        if not ready:
            return False

    has_processed = False
    for line in sys.stdin:
        if not line.strip():
            continue
        has_processed = True
        try:
            request = json.loads(line)
            result = engine.execute(
                request.get("operation", "status"),
                request.get("payload", {}),
            )
            print(json.dumps(result, ensure_ascii=False, default=str), flush=True)
        except Exception as error:
            print(
                json.dumps({"status": "error", "message": str(error)}),
                flush=True,
            )
    return force_bridge or has_processed


def main():
    parser = argparse.ArgumentParser(
        description="PHOTONIC 40x40 - Module 59 Universal Knowledge Library Engine"
    )
    parser.add_argument("--status", action="store_true", help="Mostrar estado de la biblioteca")
    parser.add_argument("--sources", action="store_true", help="Listar fuentes externas soportadas")
    parser.add_argument("--search", type=str, default=None, help="Buscar localmente en FTS5")
    parser.add_argument(
        "--sync",
        nargs=2,
        metavar=("SOURCE", "QUERY"),
        default=None,
        help="Sincronizar una fuente externa (wikipedia, pubchem, europepmc, uniprot, arxiv)",
    )
    parser.add_argument("--sync-all", action="store_true", help="Sincronizar todas las fuentes predeterminadas")
    parser.add_argument("--update-due", action="store_true", help="Actualizar consultas vencidas")
    parser.add_argument(
        "--history",
        nargs=2,
        metavar=("SOURCE", "SOURCE_ID"),
        default=None,
        help="Consultar historial de versiones locales de un registro",
    )
    parser.add_argument(
        "--restore",
        nargs=3,
        metavar=("SOURCE", "SOURCE_ID", "VERSION"),
        default=None,
        help="Restaurar una version local anterior conservando el historial",
    )
    parser.add_argument("--limit", type=int, default=30, help="Limite de resultados para --search")
    parser.add_argument("--bridge", action="store_true", help="Forzar modo puente JSON stdin/stdout")

    args = parser.parse_args()
    engine = _get_engine()

    if _run_stdin_bridge(engine, force_bridge=args.bridge):
        return

    if args.sources:
        print(json.dumps(engine.execute("list_sources"), indent=2, ensure_ascii=False))
        return

    if args.search is not None:
        res = engine.execute("search", {"query": args.search, "limit": args.limit})
        print(json.dumps(res, indent=2, ensure_ascii=False, default=str))
        return

    if args.sync is not None:
        source, query = args.sync
        res = engine.execute("sync", {"source": source, "query": query})
        print(json.dumps(res, indent=2, ensure_ascii=False, default=str))
        return

    if args.sync_all:
        res = engine.execute("sync_all")
        print(json.dumps(res, indent=2, ensure_ascii=False, default=str))
        return

    if args.update_due:
        res = engine.execute("update_due")
        print(json.dumps(res, indent=2, ensure_ascii=False, default=str))
        return

    if args.history is not None:
        source, source_id = args.history
        res = engine.execute("history", {"source": source, "source_id": source_id})
        print(json.dumps(res, indent=2, ensure_ascii=False, default=str))
        return

    if args.restore is not None:
        source, source_id, version_num = args.restore
        res = engine.execute(
            "restore_version",
            {
                "source": source,
                "source_id": source_id,
                "version_number": int(version_num),
            },
        )
        print(json.dumps(res, indent=2, ensure_ascii=False, default=str))
        return

    st = engine.status()
    sources = engine.execute("list_sources")
    print(
        json.dumps(
            {
                **st,
                "available_sources": sources,
            },
            indent=2,
            ensure_ascii=False,
            default=str,
        )
    )


if __name__ == "__main__":
    main()
