"""
PHOTONIC 40x40
UNIVERSAL GLOBAL CONNECTOR 2.0

OBJETIVO:
Conectar todos los motores independientes mediante
un coordinador universal.

CARACTERISTICAS:
- Descubrimiento de Python y TypeScript.
- Inventario de archivos y motores.
- Registro centralizado.
- Adaptadores independientes.
- Ejecucion controlada.
- Auditoria.
- Control de dependencias.
- Proteccion especial del modulo 58.
- Exportacion JSON.

No sobrescribe ni modifica los motores originales.
"""

from __future__ import annotations

import ast
import argparse
import hashlib
import importlib.util
import json
import subprocess
import sys
import threading
import time
import traceback

from pathlib import Path
from dataclasses import dataclass, field
from typing import Any


# ============================================================
# 1. CONFIGURACION UNIVERSAL
# ============================================================

PROJECT_NAME = "PHOTONIC 40x40"
VERSION = "2.0"

PROTECTED_IDS = {"ethics_58"}

IGNORED_DIRS = {
    ".git", ".venv", "venv", "__pycache__",
    "node_modules", "dist", "build",
    ".next", ".idea", ".vscode"
}

IGNORED_FILES = {
    "photonic_global_connector.py"
}

OUTPUT_DIR = ".photonic_integration"


# ============================================================
# 2. REGISTRO DE AUDITORIA
# ============================================================

class PhotonicAudit:

    def __init__(self):
        self.records = []
        self.lock = threading.RLock()

    def add(self, event, module_id=None,
            status="OK", details=None):

        record = {
            "timestamp": time.time(),
            "event": event,
            "module_id": module_id,
            "status": status,
            "details": details or {}
        }

        with self.lock:
            self.records.append(record)

        return record

    def export(self, path):

        with self.lock:
            records = list(self.records)

        path.parent.mkdir(parents=True, exist_ok=True)

        path.write_text(
            json.dumps(records, indent=4, ensure_ascii=False),
            encoding="utf-8"
        )


# ============================================================
# 3. ESTRUCTURA DE CADA MOTOR
# ============================================================

@dataclass
class PhotonicModule:

    module_id: str
    name: str
    runtime: str
    source: str

    operations: dict = field(default_factory=dict)

    status: str = "DISCOVERED"
    protected: bool = False

    dependencies: list = field(default_factory=list)
    metadata: dict = field(default_factory=dict)


# ============================================================
# 4. COORDINADOR UNIVERSAL
# ============================================================

class PhotonicCentralEngine:

    def __init__(self):

        self.modules = {}
        self.audit = PhotonicAudit()

        self.lock = threading.RLock()

        self.status = "INITIALIZED"

        self.audit.add("CENTRAL_ENGINE_STARTED")

    def register(self, module):

        with self.lock:

            if module.module_id in self.modules:
                raise ValueError(
                    "Modulo duplicado: " + module.module_id
                )

            if module.module_id in PROTECTED_IDS:
                module.protected = True

            self.modules[module.module_id] = module

            self.audit.add(
                "MODULE_REGISTERED",
                module.module_id,
                details={
                    "runtime": module.runtime,
                    "source": module.source,
                    "operations": list(module.operations)
                }
            )

            return True

    def execute(self, module_id, operation, payload=None):

        module = self.modules.get(module_id)

        if module is None:
            raise LookupError(
                f"Modulo no registrado: {module_id}"
            )

        if module.status != "CONNECTED":
            raise RuntimeError(
                f"Modulo no conectado: {module_id}"
            )

        handler = module.operations.get(operation)

        if handler is None:
            raise NotImplementedError(
                f"Operacion no disponible: {operation}"
            )

        self.audit.add(
            "EXECUTION_STARTED",
            module_id,
            details={"operation": operation}
        )

        try:

            result = handler(payload or {})

            self.audit.add(
                "EXECUTION_COMPLETED",
                module_id,
                details={"operation": operation}
            )

            return {
                "success": True,
                "module": module_id,
                "operation": operation,
                "result": result
            }

        except Exception as error:

            self.audit.add(
                "EXECUTION_FAILED",
                module_id,
                "ERROR",
                {"error": str(error)}
            )

            return {
                "success": False,
                "module": module_id,
                "error": str(error)
            }

    def inventory(self):

        return {
            key: {
                "name": item.name,
                "runtime": item.runtime,
                "source": item.source,
                "status": item.status,
                "protected": item.protected,
                "operations": list(item.operations),
                "dependencies": item.dependencies
            }
            for key, item in self.modules.items()
        }


# ============================================================
# 5. DESCUBRIMIENTO DE ARCHIVOS
# ============================================================

class PhotonicDiscovery:

    def __init__(self, root):

        self.root = Path(root).resolve()

    def discover(self):

        results = []

        for path in self.root.rglob("*"):

            if not path.is_file():
                continue

            relative = path.relative_to(self.root)

            if any(part in IGNORED_DIRS for part in relative.parts):
                continue

            if path.name in IGNORED_FILES:
                continue

            suffix = path.suffix.lower()

            if suffix not in {".py", ".ts", ".tsx", ".js"}:
                continue

            results.append({
                "path": str(relative),
                "runtime": (
                    "python" if suffix == ".py"
                    else "typescript" if suffix in {".ts", ".tsx"}
                    else "javascript"
                ),
                "size": path.stat().st_size,
                "sha256": self.hash_file(path)
            })

        return results

    @staticmethod
    def hash_file(path):

        digest = hashlib.sha256()

        with path.open("rb") as file:

            for chunk in iter(
                lambda: file.read(65536), b""
            ):
                digest.update(chunk)

        return digest.hexdigest()

    @staticmethod
    def inspect_python(path):

        try:

            source = path.read_text(encoding="utf-8")
            tree = ast.parse(source)

            classes = []
            functions = []

            for node in ast.walk(tree):

                if isinstance(node, ast.ClassDef):
                    classes.append(node.name)

                elif isinstance(node, (ast.FunctionDef,
                                       ast.AsyncFunctionDef)):
                    functions.append(node.name)

            return {
                "valid_syntax": True,
                "classes": sorted(set(classes)),
                "functions": sorted(set(functions))
            }

        except Exception as error:

            return {
                "valid_syntax": False,
                "error": str(error)
            }


# ============================================================
# 6. ADAPTADOR PYTHON
# ============================================================

class PythonAdapter:

    @staticmethod
    def connect(root, config, module):

        path = (root / config["file"]).resolve()

        if not path.is_relative_to(root.resolve()):
            raise PermissionError("Ruta fuera del proyecto")

        if not path.is_file():
            raise FileNotFoundError(path)

        module_name = (
            "photonic_plugin_" +
            module.module_id.replace("-", "_")
        )

        spec = importlib.util.spec_from_file_location(
            module_name, path
        )

        if spec is None or spec.loader is None:
            raise ImportError(str(path))

        imported = importlib.util.module_from_spec(spec)

        # Importar ejecuta el codigo de nivel superior.
        # Solo conectar archivos propios y de confianza.
        spec.loader.exec_module(imported)

        operations = config.get("operations", ["execute"])

        handlers = {}

        for operation in operations:

            handler = getattr(imported, operation, None)

            if callable(handler):
                handlers[operation] = handler

        if not handlers:
            raise ValueError(
                "No se encontraron operaciones compatibles"
            )

        module.operations = handlers
        module.status = "CONNECTED"

        return module


# ============================================================
# 7. ADAPTADOR TYPESCRIPT / NODE.JS
# ============================================================

class TypeScriptAdapter:

    @staticmethod
    def connect(config, module):

        command = config.get("command")

        if not isinstance(command, list) or not command:
            raise ValueError(
                "Falta el comando Node.js del puente"
            )

        def bridge(payload):

            request = {
                "module_id": module.module_id,
                "operation": payload.get(
                    "_operation", "execute"
                ),
                "payload": {
                    key: value
                    for key, value in payload.items()
                    if key != "_operation"
                }
            }

            process = subprocess.run(
                command,
                input=json.dumps(request),
                capture_output=True,
                text=True,
                timeout=config.get("timeout", 30),
                check=False
            )

            if process.returncode != 0:
                raise RuntimeError(
                    process.stderr or "Error en Node.js"
                )

            response = json.loads(process.stdout)

            if response.get("success") is False:
                raise RuntimeError(
                    response.get("error", "Error TypeScript")
                )

            return response.get("result", response)

        module.operations = {
            operation: bridge
            for operation in config.get(
                "operations", ["execute"]
            )
        }

        module.status = "CONNECTED"

        return module


# ============================================================
# 8. INTEGRADOR GLOBAL
# ============================================================

class PhotonicGlobalConnector:

    def __init__(self, root, config_path=None):

        self.root = Path(root).resolve()

        self.output = self.root / OUTPUT_DIR

        self.output.mkdir(
            parents=True, exist_ok=True
        )

        self.config_path = (
            Path(config_path).resolve()
            if config_path
            else self.root / "photonic_integration_config.json"
        )

        self.engine = PhotonicCentralEngine()

        self.discovery = PhotonicDiscovery(self.root)

        self.files = []
        self.config = {}

    # --------------------------------------------------------
    # CARGAR CONFIGURACION
    # --------------------------------------------------------

    def load_config(self):

        if not self.config_path.exists():

            template = {
                "modules": [],
                "typescript_bridges": {}
            }

            self.config_path.write_text(
                json.dumps(
                    template, indent=4, ensure_ascii=False
                ),
                encoding="utf-8"
            )

            self.config = template

            return False

        self.config = json.loads(
            self.config_path.read_text(encoding="utf-8")
        )

        return True

    # --------------------------------------------------------
    # DESCUBRIR TODO
    # --------------------------------------------------------

    def scan(self):

        self.files = self.discovery.discover()

        report = []

        for item in self.files:

            record = dict(item)

            if item["runtime"] == "python":

                record["inspection"] = (
                    self.discovery.inspect_python(
                        self.root / item["path"]
                    )
                )

            report.append(record)

        result = {
            "project": PROJECT_NAME,
            "version": VERSION,
            "discovered_files": len(report),
            "files": report
        }

        self.save_json("photonic_inventory.json", result)

        self.engine.audit.add(
            "GLOBAL_DISCOVERY_COMPLETED",
            details={"files": len(report)}
        )

        return result

    # --------------------------------------------------------
    # CONECTAR MODULOS CONFIGURADOS
    # --------------------------------------------------------

    def connect_all(self):

        if not self.config:
            raise RuntimeError(
                "Primero debes cargar la configuracion"
            )

        results = []

        for item in self.config.get("modules", []):

            module_id = item["module_id"]

            module = PhotonicModule(
                module_id=module_id,
                name=item.get("name", module_id),
                runtime=item["runtime"],
                source=item["file"],
                protected=module_id in PROTECTED_IDS,
                dependencies=item.get("dependencies", []),
                metadata=item.get("metadata", {})
            )

            try:

                if module.runtime == "python":

                    PythonAdapter.connect(
                        self.root, item, module
                    )

                elif module.runtime == "typescript":

                    TypeScriptAdapter.connect(
                        item, module
                    )

                else:
                    raise ValueError(
                        "Runtime no compatible"
                    )

                self.engine.register(module)

                results.append({
                    "module": module_id,
                    "status": "CONNECTED"
                })

            except Exception as error:

                results.append({
                    "module": module_id,
                    "status": "ERROR",
                    "error": str(error)
                })

                self.engine.audit.add(
                    "CONNECTION_FAILED",
                    module_id,
                    "ERROR",
                    {"error": str(error)}
                )

        self.save_json(
            "photonic_connection_report.json",
            results
        )

        return results

    # --------------------------------------------------------
    # EJECUTAR UN MODULO
    # --------------------------------------------------------

    def execute(self, module_id, operation, payload=None):

        return self.engine.execute(
            module_id, operation, payload
        )

    # --------------------------------------------------------
    # EXPORTACION UNIVERSAL
    # --------------------------------------------------------

    def save_json(self, filename, data):

        path = self.output / filename

        path.write_text(
            json.dumps(data, indent=4, ensure_ascii=False),
            encoding="utf-8"
        )

        return str(path)

    def export(self):

        self.save_json(
            "photonic_global_registry.json",
            self.engine.inventory()
        )

        self.engine.audit.export(
            self.output / "photonic_global_audit.json"
        )

        return {
            "registry": "photonic_global_registry.json",
            "audit": "photonic_global_audit.json",
            "output": str(self.output)
        }


# ============================================================
# 9. EJECUCION PRINCIPAL
# ============================================================

def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--root",
        default=".",
        help="Carpeta raiz del proyecto Photonic"
    )

    parser.add_argument(
        "--connect",
        action="store_true",
        help="Conectar los modulos configurados"
    )

    parser.add_argument(
        "--config",
        default=None,
        help="Ruta del archivo de configuracion"
    )

    args = parser.parse_args()

    system = PhotonicGlobalConnector(
        args.root, args.config
    )

    print("\nPHOTONIC 40x40")
    print("UNIVERSAL GLOBAL CONNECTOR 2.0")
    print("=" * 50)

    config_exists = system.load_config()

    inventory = system.scan()

    print("\nARCHIVOS DESCUBIERTOS:",
          inventory["discovered_files"])

    print("\nINVENTARIO GENERADO")

    if not config_exists:
        print("\nCONFIGURACION CREADA:")
        print(system.config_path)
        print(
            "Revisa los modulos y sus operaciones "
            "antes de ejecutar --connect."
        )
    elif args.connect:

        results = system.connect_all()

        print("\nRESULTADO DE CONEXIONES:")

        for result in results:
            print(result)

        print("\nEXPORTACION:")
        print(system.export())

    else:

        print(
            "\nModo inventario: no se han importado "
            "ni ejecutado motores."
        )

        print(
            "Para conectar los modulos configurados, "
            "ejecuta de nuevo con --connect."
        )

    print("\nPHOTONIC GLOBAL CONNECTOR FINALIZADO")


if __name__ == "__main__":
    main()
