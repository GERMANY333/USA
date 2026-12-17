import express from "express";
import path from "path";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const execFileAsync = promisify(execFile);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API Health Check
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "online",
      engine: "Photonic Hybrid SDR 40x40",
      version: "1.1.0",
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // DIAGNOSTICO DEL ENTORNO GOOGLE PHOTONIC 40x40 (Ejecución Real Python + Web SDKs)
  app.get("/api/diagnostics/google-env", async (_req, res) => {
    const targetLibraries = [
      "google.cloud.aiplatform",
      "google.cloud.bigquery",
      "firebase_admin",
      "google.genai",
    ];

    let pythonVersion = "Desconocida";
    let pythonStdout = "";
    let pythonResults: Array<{ libreria: string; disponible: boolean; estado: string }> =
      targetLibraries.map((libreria) => ({
        libreria,
        disponible: false,
        estado: "NO DETECTADA",
      }));

    try {
      const pyScript = `
import importlib.util, json, sys
libs = ${JSON.stringify(targetLibraries)}
res = []
for lib in libs:
    try:
        spec = importlib.util.find_spec(lib)
        ok = spec is not None
    except (ImportError, ModuleNotFoundError, ValueError):
        ok = False
    res.append({"libreria": lib, "disponible": ok, "estado": "DISPONIBLE" if ok else "NO DETECTADA"})
print(json.dumps({"python": sys.version.split()[0], "resultados": res}))
`;
      const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
        timeout: 5000,
      });
      const parsed = JSON.parse(stdout.trim());
      pythonVersion = parsed.python || "Desconocida";
      if (Array.isArray(parsed.resultados)) {
        pythonResults = parsed.resultados;
      }
      pythonStdout =
        "DIAGNOSTICO DEL ENTORNO GOOGLE\n\n" +
        pythonResults.map((r) => `${r.libreria} : ${r.estado}`).join("\n");
    } catch (err: any) {
      pythonStdout = `Error ejecutando python3: ${err?.message || "No disponible"}`;
    }

    let pkgDeps: Record<string, string> = {};
    let hasFirebaseConfig = false;
    try {
      const pkgRaw = await fs.readFile(path.join(process.cwd(), "package.json"), "utf-8");
      const pkg = JSON.parse(pkgRaw);
      pkgDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    } catch {
      pkgDeps = {};
    }

    try {
      await fs.access(path.join(process.cwd(), "firebase-applet-config.json"));
      hasFirebaseConfig = true;
    } catch {
      hasFirebaseConfig = false;
    }

    const webRuntimeChecks = [
      {
        paquete: "@google/genai (Node / TS SDK)",
        disponible: Boolean(pkgDeps["@google/genai"]),
        version: pkgDeps["@google/genai"] || null,
        estado: pkgDeps["@google/genai"] ? "DISPONIBLE" : "NO DETECTADA",
      },
      {
        paquete: "firebase (Web Client SDK)",
        disponible: Boolean(pkgDeps["firebase"]),
        version: pkgDeps["firebase"] || null,
        estado: pkgDeps["firebase"] ? "DISPONIBLE" : "NO DETECTADA",
      },
      {
        paquete: "GEMINI_API_KEY (Entorno Servidor)",
        disponible: Boolean(process.env.GEMINI_API_KEY),
        version: process.env.GEMINI_API_KEY ? "Configurada" : null,
        estado: process.env.GEMINI_API_KEY ? "DISPONIBLE" : "NO DETECTADA",
      },
      {
        paquete: "firebase-applet-config.json (Proyecto Firebase)",
        disponible: hasFirebaseConfig,
        version: hasFirebaseConfig ? "Presente" : null,
        estado: hasFirebaseConfig ? "DISPONIBLE" : "NO DETECTADA",
      },
    ];

    res.json({
      timestamp: new Date().toISOString(),
      pythonVersion,
      pythonStdout,
      pythonResults,
      webRuntimeChecks,
    });
  });

  // MÓDULO 1: PROCESAMIENTO DE COLOR E IMAGEN
  app.post("/api/analyze/image", async (req, res) => {
    try {
      const { imageBase64, mimeType = "image/jpeg", prompt } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "Missing imageBase64 data." });
      }

      const ai = getGeminiClient();
      const defaultPrompt =
        prompt ||
        "Analiza los patrones de color, composición visual e iluminación de esta imagen. Resume la paleta cromática, distribución de longitudes de onda (nm estimadas), e indica cómo mapear estos colores a parámetros de interferometría óptica (láser WDM, desfase MZI).";

      // Clean base64 header if present
      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, "");

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType,
            },
          },
          { text: defaultPrompt },
        ],
      });

      res.json({
        success: true,
        analysis: response.text,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Gemini Image Error]:", err);
      res.status(500).json({
        error: err?.message || "Internal server error during image analysis.",
      });
    }
  });

  // MÓDULO 2: PROCESAMIENTO DE SONIDO Y AUDIO
  app.post("/api/analyze/audio", async (req, res) => {
    try {
      const { audioBase64, mimeType = "audio/mp3", prompt } = req.body;
      if (!audioBase64) {
        return res.status(400).json({ error: "Missing audioBase64 data." });
      }

      const ai = getGeminiClient();
      const defaultPrompt =
        prompt ||
        "Analiza las frecuencias, ritmos, tiempos y patrones de sonido de este archivo. Identifica frecuencias armónicas principales, nivel de ruido y cómo se relacionan con modulaciones SDR / eco fotónico 40x40.";

      // Clean base64 header if present
      const cleanBase64 = audioBase64.replace(/^data:[^;]+;base64,/, "");

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType,
            },
          },
          { text: defaultPrompt },
        ],
      });

      res.json({
        success: true,
        analysis: response.text,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Gemini Audio Error]:", err);
      res.status(500).json({
        error: err?.message || "Internal server error during audio analysis.",
      });
    }
  });

  // MÓDULO 3: PROCESAMIENTO UNIFICADO (COLOR + SONIDO)
  app.post("/api/analyze/combined", async (req, res) => {
    try {
      const {
        imageBase64,
        imageMimeType = "image/jpeg",
        audioBase64,
        audioMimeType = "audio/mp3",
        prompt,
      } = req.body;

      if (!imageBase64 && !audioBase64) {
        return res.status(400).json({
          error: "Debe proporcionar al menos una imagen o un audio.",
        });
      }

      const ai = getGeminiClient();
      const defaultPrompt =
        prompt ||
        "Realiza una síntesis unificada de los patrones visuales/cromáticos de la imagen y la respuesta de frecuencia/ritmo del audio. Explica la correlación entre la energía fotónica (color) y las frecuencias acústicas/SDR, y sugiere parámetros óptimos para el interferómetro Mach-Zehnder (MZI 40x40).";

      const parts: any[] = [];

      if (imageBase64) {
        const cleanImg = imageBase64.replace(/^data:[^;]+;base64,/, "");
        parts.push({
          inlineData: {
            data: cleanImg,
            mimeType: imageMimeType,
          },
        });
      }

      if (audioBase64) {
        const cleanAud = audioBase64.replace(/^data:[^;]+;base64,/, "");
        parts.push({
          inlineData: {
            data: cleanAud,
            mimeType: audioMimeType,
          },
        });
      }

      parts.push({ text: defaultPrompt });

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: parts,
      });

      res.json({
        success: true,
        analysis: response.text,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Gemini Combined Error]:", err);
      res.status(500).json({
        error: err?.message || "Internal server error during combined analysis.",
      });
    }
  });

  // INTEGRACIÓN MÉDICA CON GEMINI (PhotonicMedicalCore — Reutiliza getGeminiClient existente)
  app.post("/api/medical/consultar-gemini", async (req, res) => {
    try {
      const { consulta, contexto } = req.body;
      if (!consulta || typeof consulta !== "string" || !consulta.trim()) {
        return res.status(400).json({ error: "La consulta médica no puede estar vacía." });
      }

      const ai = getGeminiClient();
      const modelName = "gemini-4-hydrogen";

      const systemInstruction =
        "Eres el motor de inteligencia artificial de PHOTONIC 40x40. " +
        "Analiza la consulta utilizando los cinco módulos médicos disponibles. " +
        "Distingue siempre de forma explícita: " +
        "1) Evidencia científica, 2) Hipótesis, 3) Información no confirmada. " +
        "No inventes resultados médicos ni estudios inexistentes.";

      const contenidos = `CONTEXTO:\n${JSON.stringify(contexto ?? {}, null, 2)}\n\nCONSULTA:\n${consulta.trim()}`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: contenidos,
        config: {
          systemInstruction,
        },
      });

      res.json({
        success: true,
        model: modelName,
        respuesta: response.text ?? "",
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[PhotonicMedicalCore Gemini Error]:", err);
      res.status(500).json({
        error: err?.message || "Error al consultar Gemini desde PhotonicMedicalCore.",
      });
    }
  });

  // PHOTONIC 40x40 MOTOR UNIVERSAL DE INTEGRACIÓN v1.0 (Puente Python Real)
  app.get("/api/universal-motor/python-modules", async (_req, res) => {
    try {
      const entries = await fs.readdir(process.cwd(), { withFileTypes: true });
      const pyFiles = entries
        .filter((e) => e.isFile() && e.name.endsWith(".py") && !e.name.startsWith("test_"))
        .map((e) => e.name.replace(/\.py$/, ""))
        .sort();

      res.json({
        success: true,
        modules: pyFiles,
        engineFile: "photonic_universal_integration_engine.py",
      });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || "Error al listar módulos Python." });
    }
  });

  app.get("/api/universal-motor/inspect-python/:modulePath", async (req, res) => {
    try {
      const { modulePath } = req.params;
      const validIdent = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
      if (!validIdent.test(modulePath)) {
        return res.status(400).json({ error: "Identificador de módulo Python inválido." });
      }
      const pyFilePath = path.join(process.cwd(), `${modulePath}.py`);
      await fs.access(pyFilePath);

      const inspectScript = `
import ast, json, sys
with open(sys.argv[1], "r", encoding="utf-8") as f:
    src = f.read()
tree = ast.parse(src)
funcs = []
classes = []
for node in tree.body:
    if isinstance(node, ast.FunctionDef) and not node.name.startswith("_"):
        args = [a.arg for a in node.args.args]
        funcs.append({"name": node.name, "args": args})
    elif isinstance(node, ast.ClassDef) and not node.name.startswith("_"):
        classes.append(node.name)
print(json.dumps({"functions": funcs, "classes": classes}, ensure_ascii=False))
`;
      const { stdout } = await execFileAsync("python3", ["-c", inspectScript, pyFilePath], {
        cwd: process.cwd(),
        timeout: 5000,
      });
      const parsed = JSON.parse(stdout.trim());
      res.json({
        success: true,
        modulePath,
        ...parsed,
      });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || "Error inspeccionando módulo Python." });
    }
  });

  app.post("/api/universal-motor/run-python-self-test", async (_req, res) => {
    try {
      const pyRunner = `
import json, os, tempfile, sys
sys.path.insert(0, os.getcwd())
import photonic_universal_integration_engine as pui
from photonic_ethics_58 import PhotonicCentralEthicsGateway58, PhotonicDecision

photonic = pui.PhotonicSystem()

# 1. Registrar Módulo 58 de forma protegida
gateway = PhotonicCentralEthicsGateway58()
def ethics_eval(payload):
    d = PhotonicDecision(
        module_id=str(payload.get("module_id", "photonic_test_001")),
        action=str(payload.get("action", "analyze")),
        evidence=payload.get("evidence", {}),
        risks=payload.get("risks", []),
        impact=str(payload.get("impact", "low")),
        confidence=float(payload.get("confidence", 0.95)),
    )
    return gateway.process_request(d)

photonic.register_ethics_58({
    "process_request": ethics_eval,
    "get_audit_log": lambda _payload=None: gateway.get_audit_log(),
})

# 2. Registrar módulo de prueba independiente
def test_module(payload):
    return {"message": "Motor de prueba operativo", "received_data": payload}

test_engine = pui.PhotonicModule(
    module_id="photonic_test_001",
    name="Motor de diagnóstico",
    version="1.0",
    category="diagnostics",
    runtime="python",
    operations={"execute": test_module}
)
photonic.central_engine.connect_module(test_engine)

# 3. Verificar protección inmutable del Módulo 58
protection_checks = {}
try:
    photonic.registry.register(pui.PhotonicModule(module_id="ethics_58", name="Fake", version="1.0", category="ethics", runtime="python"))
    protection_checks["block_direct_register"] = False
except PermissionError as e:
    protection_checks["block_direct_register"] = str(e)

try:
    photonic.registry.register_module58(pui.PhotonicModule(module_id="ethics_58", name="Dup", version="1.0", category="ethics", runtime="python"))
    protection_checks["block_duplicate_58"] = False
except PermissionError as e:
    protection_checks["block_duplicate_58"] = str(e)

try:
    photonic.registry.unregister("ethics_58")
    protection_checks["block_unregister_58"] = False
except PermissionError as e:
    protection_checks["block_unregister_58"] = str(e)

exec_test = photonic.execute("photonic_test_001", "execute", {"test": True})
exec_ethics = photonic.execute("ethics_58", "process_request", {"module_id": "photonic_test_001", "action": "analyze", "confidence": 0.95, "impact": "low"})

with tempfile.TemporaryDirectory() as tmpdir:
    manifest_file = photonic.registry.export_manifest(os.path.join(tmpdir, "photonic_universal_manifest.json"))
    audit_file = photonic.central_engine.audit.export(os.path.join(tmpdir, "photonic_audit.json"))
    with open(manifest_file, "r", encoding="utf-8") as mf:
        manifest_data = json.load(mf)
    with open(audit_file, "r", encoding="utf-8") as af:
        audit_data = json.load(af)

print(json.dumps({
    "status": photonic.status(),
    "exec_test": exec_test,
    "exec_ethics": exec_ethics,
    "protection_checks": protection_checks,
    "manifest": manifest_data,
    "audit": audit_data,
}, default=str, ensure_ascii=False))
`;
      const { stdout } = await execFileAsync("python3", ["-c", pyRunner], {
        cwd: process.cwd(),
        timeout: 10000,
      });
      const parsed = JSON.parse(stdout.trim());
      res.json({
        success: true,
        timestamp: new Date().toISOString(),
        ...parsed,
      });
    } catch (err: any) {
      console.error("[Universal Motor Python Self-Test Error]:", err);
      res.status(500).json({
        error: err?.message || "Error ejecutando photonic_universal_integration_engine.py",
      });
    }
  });

  app.post("/api/universal-motor/execute-python", async (req, res) => {
    try {
      const { modulePath, moduleId, name, operation = "execute", payload = {} } = req.body ?? {};
      const validIdent = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
      if (typeof modulePath !== "string" || !validIdent.test(modulePath)) {
        return res.status(400).json({ error: "modulePath inválido. Debe ser un identificador Python válido." });
      }
      if (typeof operation !== "string" || !validIdent.test(operation)) {
        return res.status(400).json({ error: "operation inválido." });
      }

      const pyInput = JSON.stringify({
        module_path: modulePath,
        module_id: typeof moduleId === "string" && moduleId.trim() ? moduleId.trim() : modulePath,
        name: typeof name === "string" && name.trim() ? name.trim() : modulePath,
        operation,
        payload: payload && typeof payload === "object" ? payload : {},
      });

      const pyScript = `
import importlib, inspect, json, os, sys
sys.path.insert(0, os.getcwd())
import photonic_universal_integration_engine as pui

cfg = json.loads(sys.argv[1])
module_path = cfg["module_path"]
op_name = cfg["operation"]
payload = cfg["payload"]

imported = importlib.import_module(module_path)
callable_ops = [
    k for k, v in vars(imported).items()
    if not k.startswith("_") and callable(v) and not inspect.isclass(v)
]

if op_name not in callable_ops:
    print(json.dumps({
        "success": False,
        "error": f"Operación '{op_name}' no encontrada en {module_path}.py",
        "available_operations": callable_ops[:25]
    }, ensure_ascii=False))
    sys.exit(0)

fn = getattr(imported, op_name)
sig = inspect.signature(fn)

def bridge_wrapper(data):
    if isinstance(data, dict) and len(sig.parameters) > 0:
        params = sig.parameters
        if len(params) == 1 and next(iter(params.values())).kind in (
            inspect.Parameter.POSITIONAL_OR_KEYWORD,
            inspect.Parameter.POSITIONAL_ONLY,
        ):
            first_name = next(iter(params.keys()))
            if first_name in data:
                return fn(**{k: v for k, v in data.items() if k in params})
            if first_name in ("payload", "data", "config", "entrada"):
                return fn(data)
        try:
            return fn(**data)
        except TypeError:
            return fn(data)
    return fn()

photonic = pui.PhotonicSystem()
mod = pui.PhotonicModule(
    module_id=cfg["module_id"],
    name=cfg["name"],
    version="1.0",
    category="python_module",
    runtime="python",
    operations={op_name: bridge_wrapper}
)
photonic.central_engine.connect_module(mod)
exec_res = photonic.execute(cfg["module_id"], op_name, payload)
print(json.dumps({
    **exec_res,
    "available_operations": callable_ops[:25],
    "audit": photonic.audit(10),
    "status": photonic.status()
}, default=str, ensure_ascii=False))
`;

      const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
        cwd: process.cwd(),
        timeout: 10000,
      });
      const parsed = JSON.parse(stdout.trim());
      res.json(parsed);
    } catch (err: any) {
      console.error("[Universal Motor Execute Python Error]:", err);
      res.status(500).json({
        error: err?.message || "Error al ejecutar módulo Python mediante adaptador.",
      });
    }
  });

  // PHOTONIC 40x40 UNIVERSAL GLOBAL CONNECTOR 2.0 (photonic_global_connector.py)
  const gc2OutputDir = path.join(process.cwd(), ".photonic_integration");
  const gc2ConfigPath = path.join(process.cwd(), "photonic_integration_config.json");

  async function readJsonIfExists(filePath: string) {
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function getRecommendedGc2Config() {
    return {
      modules: [
        {
          module_id: "ethics_58",
          name: "Módulo 58 · Ética, Responsabilidad y Autonomía Limitada",
          runtime: "typescript",
          file: "src/engine/ethics58Engine.ts",
          command: ["./node_modules/.bin/tsx", "photonic_ts_bridge.ts"],
          operations: ["process_request", "get_audit_log"],
          dependencies: [],
          timeout: 30,
          metadata: {
            protected_module: 58,
            bridge: "photonic_ts_bridge.ts",
            category: "governance_ethics",
          },
        },
        {
          module_id: "ts_central_engine",
          name: "Motor Central Photonic 40x40 (TypeScript Bridge)",
          runtime: "typescript",
          file: "src/engine/photonicEngine.ts",
          command: ["./node_modules/.bin/tsx", "photonic_ts_bridge.ts"],
          operations: ["receive_event", "register_module", "listar_modulos", "listar_eventos"],
          dependencies: ["ethics_58"],
          timeout: 30,
          metadata: { category: "central_coordinator" },
        },
        {
          module_id: "photonic_knowledge_library_59",
          name: "Módulo 59 · Universal Knowledge Library Engine",
          runtime: "python",
          file: "photonic_universal_knowledge_library.py",
          operations: [
            "status",
            "list_sources",
            "search",
            "sync",
            "sync_all",
            "update_due",
            "history",
            "restore_version",
            "execute",
          ],
          dependencies: ["ethics_58", "ts_central_engine"],
          metadata: {
            module_number: 59,
            database: "photonic_knowledge.db",
            category: "knowledge_library",
          },
        },
        {
          module_id: "py_phonetic_7_5",
          name: "Módulo Fonético 7+5 (Python)",
          runtime: "python",
          file: "photonic_phonetic_7_5.py",
          operations: ["execute"],
          dependencies: ["ethics_58"],
          metadata: { category: "phonetics_7_5" },
        },
        {
          module_id: "py_articulated_semantic_philosophical",
          name: "Motor Articulado Semántico-Filosófico (Python)",
          runtime: "python",
          file: "photonic_articulated_semantic_philosophical.py",
          operations: ["execute"],
          dependencies: ["py_phonetic_7_5", "ethics_58"],
          metadata: { category: "semantic_philosophy" },
        },
        {
          module_id: "ts_hybrid_subatomic_clock",
          name: "Reloj Híbrido Subatómico (TypeScript Bridge)",
          runtime: "typescript",
          file: "src/engine/hybridSubatomicClockEngine.ts",
          command: ["./node_modules/.bin/tsx", "photonic_ts_bridge.ts"],
          operations: ["tick", "audit"],
          dependencies: [],
          timeout: 30,
          metadata: { category: "temporal_physics" },
        },
        {
          module_id: "ts_nuclear_binding",
          name: "Energía de Enlace Nuclear (TypeScript Bridge)",
          runtime: "typescript",
          file: "src/engine/nuclearBindingEngine.ts",
          command: ["./node_modules/.bin/tsx", "photonic_ts_bridge.ts"],
          operations: ["compare", "compare_detailed", "report"],
          dependencies: [],
          timeout: 30,
          metadata: { category: "nuclear_physics" },
        },
        {
          module_id: "ts_central_medica",
          name: "Central Médica Integrada (TypeScript Bridge)",
          runtime: "typescript",
          file: "src/engine/centralMedicaEngine.ts",
          command: ["./node_modules/.bin/tsx", "photonic_ts_bridge.ts"],
          operations: ["buscar_global", "estado", "listar_modulos"],
          dependencies: ["ethics_58"],
          timeout: 30,
          metadata: { category: "biomedical" },
        },
        {
          module_id: "ts_phonetic_7_5",
          name: "Módulo Fonético 7+5 (TypeScript Bridge)",
          runtime: "typescript",
          file: "src/engine/photonicPhonetic75Engine.ts",
          command: ["./node_modules/.bin/tsx", "photonic_ts_bridge.ts"],
          operations: ["inventory", "analyze_word", "classify"],
          dependencies: [],
          timeout: 30,
          metadata: { category: "phonetics_7_5" },
        },
      ],
      typescript_bridges: {
        default_command: ["./node_modules/.bin/tsx", "photonic_ts_bridge.ts"],
        protocol: "stdin_stdout_json",
      },
    };
  }

  app.get("/api/global-connector-2/state", async (_req, res) => {
    try {
      const [config, inventory, connectionReport, registry, audit] = await Promise.all([
        readJsonIfExists(gc2ConfigPath),
        readJsonIfExists(path.join(gc2OutputDir, "photonic_inventory.json")),
        readJsonIfExists(path.join(gc2OutputDir, "photonic_connection_report.json")),
        readJsonIfExists(path.join(gc2OutputDir, "photonic_global_registry.json")),
        readJsonIfExists(path.join(gc2OutputDir, "photonic_global_audit.json")),
      ]);

      res.json({
        success: true,
        configExists: config !== null,
        config,
        inventory,
        connectionReport,
        registry,
        audit,
      });
    } catch (err: any) {
      res.status(500).json({
        error: err?.message || "Error leyendo estado de Universal Global Connector 2.0.",
      });
    }
  });

  app.post("/api/global-connector-2/scan", async (_req, res) => {
    try {
      const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_global_connector import PhotonicGlobalConnector

connector = PhotonicGlobalConnector(os.getcwd())
config_exists = connector.load_config()
inventory = connector.scan()
connector.engine.audit.export(connector.output / "photonic_global_audit.json")

print(json.dumps({
    "configExists": config_exists,
    "config": connector.config,
    "inventory": inventory,
    "audit": connector.engine.audit.records,
}, ensure_ascii=False))
`;
      const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
        cwd: process.cwd(),
        timeout: 20000,
        maxBuffer: 10 * 1024 * 1024,
      });
      const parsed = JSON.parse(stdout.trim());
      res.json({
        success: true,
        timestamp: new Date().toISOString(),
        ...parsed,
      });
    } catch (err: any) {
      console.error("[Global Connector 2.0 Scan Error]:", err);
      res.status(500).json({
        error: err?.message || "Error ejecutando escaneo en photonic_global_connector.py.",
      });
    }
  });

  app.post("/api/global-connector-2/config", async (req, res) => {
    try {
      const body = req.body ?? {};
      let nextConfig: { modules: any[]; typescript_bridges: Record<string, unknown> };

      if (body.preset === "recommended") {
        nextConfig = getRecommendedGc2Config();
      } else {
        if (!Array.isArray(body.modules)) {
          return res.status(400).json({ error: "El campo 'modules' debe ser un arreglo." });
        }
        const rootResolved = path.resolve(process.cwd());
        for (const mod of body.modules) {
          if (!mod || typeof mod.module_id !== "string" || !mod.module_id.trim()) {
            return res.status(400).json({ error: "Cada módulo requiere un 'module_id' válido." });
          }
          if (mod.runtime !== "python" && mod.runtime !== "typescript") {
            return res.status(400).json({
              error: `Runtime inválido en '${mod.module_id}'. Debe ser 'python' o 'typescript'.`,
            });
          }
          if (typeof mod.file !== "string" || !mod.file.trim()) {
            return res.status(400).json({
              error: `El módulo '${mod.module_id}' requiere una ruta 'file'.`,
            });
          }
          const resolvedFile = path.resolve(rootResolved, mod.file);
          if (!resolvedFile.startsWith(rootResolved + path.sep) && resolvedFile !== rootResolved) {
            return res.status(403).json({
              error: `Ruta fuera del proyecto en '${mod.module_id}': ${mod.file}`,
            });
          }
        }
        nextConfig = {
          modules: body.modules,
          typescript_bridges:
            body.typescript_bridges && typeof body.typescript_bridges === "object"
              ? body.typescript_bridges
              : {},
        };
      }

      await fs.writeFile(
        gc2ConfigPath,
        JSON.stringify(nextConfig, null, 4),
        "utf-8"
      );

      res.json({
        success: true,
        config: nextConfig,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Global Connector 2.0 Config Error]:", err);
      res.status(500).json({
        error: err?.message || "Error guardando photonic_integration_config.json.",
      });
    }
  });

  app.post("/api/global-connector-2/connect", async (_req, res) => {
    try {
      const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_global_connector import PhotonicGlobalConnector

connector = PhotonicGlobalConnector(os.getcwd())
config_exists = connector.load_config()
inventory = connector.scan()
connection_report = connector.connect_all()
export_info = connector.export()

print(json.dumps({
    "configExists": config_exists,
    "config": connector.config,
    "inventory": inventory,
    "connectionReport": connection_report,
    "registry": connector.engine.inventory(),
    "audit": connector.engine.audit.records,
    "exportInfo": export_info,
}, ensure_ascii=False, default=str))
`;
      const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
        cwd: process.cwd(),
        timeout: 30000,
        maxBuffer: 10 * 1024 * 1024,
      });
      const parsed = JSON.parse(stdout.trim());
      res.json({
        success: true,
        timestamp: new Date().toISOString(),
        ...parsed,
      });
    } catch (err: any) {
      console.error("[Global Connector 2.0 Connect Error]:", err);
      res.status(500).json({
        error: err?.message || "Error conectando módulos en photonic_global_connector.py.",
      });
    }
  });

  app.post("/api/global-connector-2/execute", async (req, res) => {
    try {
      const { moduleId, operation = "execute", payload = {} } = req.body ?? {};
      if (typeof moduleId !== "string" || !moduleId.trim()) {
        return res.status(400).json({ error: "moduleId inválido." });
      }
      if (typeof operation !== "string" || !operation.trim()) {
        return res.status(400).json({ error: "operation inválido." });
      }

      const pyInput = JSON.stringify({
        module_id: moduleId.trim(),
        operation: operation.trim(),
        payload: payload && typeof payload === "object" ? payload : {},
      });

      const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_global_connector import PhotonicGlobalConnector

req_data = json.loads(sys.argv[1])
module_id = req_data["module_id"]
operation = req_data["operation"]
payload = req_data["payload"]

connector = PhotonicGlobalConnector(os.getcwd())
connector.load_config()
connection_report = connector.connect_all()

mod = connector.engine.modules.get(module_id)
exec_payload = dict(payload)
if mod is not None and mod.runtime == "typescript":
    exec_payload["_operation"] = operation

execution = connector.execute(module_id, operation, exec_payload)
export_info = connector.export()

print(json.dumps({
    "execution": execution,
    "connectionReport": connection_report,
    "registry": connector.engine.inventory(),
    "audit": connector.engine.audit.records,
    "exportInfo": export_info,
}, ensure_ascii=False, default=str))
`;
      const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
        cwd: process.cwd(),
        timeout: 30000,
        maxBuffer: 10 * 1024 * 1024,
      });
      const parsed = JSON.parse(stdout.trim());
      res.json({
        success: true,
        timestamp: new Date().toISOString(),
        ...parsed,
      });
    } catch (err: any) {
      console.error("[Global Connector 2.0 Execute Error]:", err);
      res.status(500).json({
        error: err?.message || "Error ejecutando módulo en photonic_global_connector.py.",
      });
    }
  });

  app.post("/api/global-connector-2/test-protection", async (_req, res) => {
    try {
      const pyScript = `
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.getcwd())
from photonic_global_connector import (
    PROTECTED_IDS,
    PhotonicCentralEngine,
    PhotonicModule,
    PythonAdapter,
)

engine = PhotonicCentralEngine()
checks = []

# 1. PROTECTED_IDS includes ethics_58
checks.append({
    "id": "protected_ids_contains_58",
    "label": "PROTECTED_IDS incluye 'ethics_58'",
    "passed": "ethics_58" in PROTECTED_IDS,
    "detail": f"PROTECTED_IDS={sorted(PROTECTED_IDS)}",
})

# 2. Auto-protection on register
m58 = PhotonicModule(
    module_id="ethics_58",
    name="Module 58 Test",
    runtime="python",
    source="photonic_ethics_58.py",
    operations={"execute": lambda p: {"ok": True}},
    status="CONNECTED",
    protected=False,
)
engine.register(m58)
checks.append({
    "id": "auto_protect_58",
    "label": "Protección automática al registrar ethics_58",
    "passed": engine.modules["ethics_58"].protected is True,
    "detail": f"protected={engine.modules['ethics_58'].protected}",
})

# 3. Duplicate registration blocked
dup_blocked = False
dup_msg = ""
try:
    engine.register(PhotonicModule(
        module_id="ethics_58",
        name="Duplicate 58",
        runtime="python",
        source="fake.py",
        status="CONNECTED",
    ))
except ValueError as e:
    dup_blocked = True
    dup_msg = str(e)

checks.append({
    "id": "block_duplicate_58",
    "label": "Bloqueo de registro duplicado para ethics_58",
    "passed": dup_blocked,
    "detail": dup_msg,
})

# 4. Unconnected module blocked
unconn = PhotonicModule(
    module_id="unconnected_probe",
    name="Unconnected",
    runtime="python",
    source="probe.py",
    operations={"execute": lambda p: p},
    status="DISCOVERED",
)
engine.register(unconn)
unconn_blocked = False
unconn_msg = ""
try:
    engine.execute("unconnected_probe", "execute", {})
except RuntimeError as e:
    unconn_blocked = True
    unconn_msg = str(e)

checks.append({
    "id": "block_unconnected_exec",
    "label": "Bloqueo de ejecución en módulo no conectado",
    "passed": unconn_blocked,
    "detail": unconn_msg,
})

# 5. Path traversal blocked in PythonAdapter
traversal_blocked = False
traversal_msg = ""
try:
    PythonAdapter.connect(
        Path(os.getcwd()),
        {"file": "../../etc/passwd"},
        PhotonicModule(module_id="evil", name="Evil", runtime="python", source="../../etc/passwd"),
    )
except PermissionError as e:
    traversal_blocked = True
    traversal_msg = str(e)

checks.append({
    "id": "block_path_traversal",
    "label": "Bloqueo de ruta fuera del proyecto en PythonAdapter",
    "passed": traversal_blocked,
    "detail": traversal_msg,
})

print(json.dumps({"checks": checks, "allPassed": all(c["passed"] for c in checks)}, ensure_ascii=False))
`;
      const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
        cwd: process.cwd(),
        timeout: 10000,
      });
      const parsed = JSON.parse(stdout.trim());
      res.json({
        success: true,
        timestamp: new Date().toISOString(),
        ...parsed,
      });
    } catch (err: any) {
      console.error("[Global Connector 2.0 Protection Test Error]:", err);
      res.status(500).json({
        error: err?.message || "Error ejecutando pruebas de protección.",
      });
    }
  });

  // PHOTONIC 40x40 MODULE 59: UNIVERSAL KNOWLEDGE LIBRARY ENGINE (v2.0.0)
  const MODULE59_ALLOWED_SOURCES = new Set([
    "wikipedia",
    "pubchem",
    "europepmc",
    "uniprot",
    "arxiv",
  ]);
  const MODULE59_ALLOWED_OPS = new Set([
    "status",
    "search",
    "sync",
    "sync_all",
    "update_due",
    "list_sources",
    "history",
    "restore_version",
  ]);

  let module59Queue: Promise<unknown> = Promise.resolve();
  function enqueueModule59Task<T>(task: () => Promise<T>): Promise<T> {
    const next = module59Queue.then(task, task);
    module59Queue = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  function runModule59BridgeProcess(
    operation: string,
    payload: Record<string, unknown> = {},
    timeoutMs = 45000
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      const child = spawn("python3", ["photonic_knowledge_library_59.py"], {
        cwd: process.cwd(),
      });

      let stdout = "";
      let stderr = "";
      let settled = false;

      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          child.kill("SIGKILL");
          reject(new Error(`Tiempo agotado (${timeoutMs} ms) ejecutando Módulo 59.`));
        }
      }, timeoutMs);

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString("utf-8");
      });
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString("utf-8");
      });
      child.on("error", (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      });
      child.on("close", (code) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const trimmed = stdout.trim();
        if (!trimmed) {
          return reject(
            new Error(stderr.trim() || `Módulo 59 finalizó sin salida (código ${code}).`)
          );
        }
        try {
          const lines = trimmed.split(/\r?\n/).filter(Boolean);
          resolve(JSON.parse(lines[lines.length - 1]));
        } catch (parseErr: any) {
          reject(
            new Error(
              `Respuesta JSON inválida del Módulo 59: ${parseErr?.message || trimmed}`
            )
          );
        }
      });

      child.stdin.write(JSON.stringify({ operation, payload }) + "\n");
      child.stdin.end();
    });
  }

  function invokeModule59Bridge(
    operation: string,
    payload: Record<string, unknown> = {},
    timeoutMs = 45000
  ): Promise<any> {
    return enqueueModule59Task(() =>
      runModule59BridgeProcess(operation, payload, timeoutMs)
    );
  }

  async function readModule59FullStatus(historySource?: string, historySourceId?: string) {
    return enqueueModule59Task(async () => {
      const pyInput = JSON.stringify({
        historySource: historySource ?? null,
        historySourceId: historySourceId ?? null,
      });
      const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import UniversalKnowledgeLibrary

cfg = json.loads(sys.argv[1])
engine = UniversalKnowledgeLibrary()
try:
    status_data = engine.status()
    sources_list = list(engine.adapters.keys())
    sync_rows = engine.db.connection.execute(
        "SELECT source, query, last_sync, last_status, records_received, error "
        "FROM sync_state ORDER BY last_sync DESC LIMIT 50"
    ).fetchall()
    rec_rows = engine.db.connection.execute(
        "SELECT id, source, source_id, category, query, title, content, url, "
        "evidence_type, metadata, content_hash, retrieved_at, updated_at "
        "FROM knowledge ORDER BY updated_at DESC LIMIT 30"
    ).fetchall()
    versions = []
    if cfg.get("historySource") and cfg.get("historySourceId"):
        versions = engine.get_history(cfg["historySource"], cfg["historySourceId"])
    print(json.dumps({
        "status": status_data,
        "sources": sources_list,
        "syncStates": [dict(r) for r in sync_rows],
        "recentRecords": [dict(r) for r in rec_rows],
        "versions": versions,
    }, ensure_ascii=False, default=str))
finally:
    engine.db.close()
`;
      const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
        cwd: process.cwd(),
        timeout: 15000,
        maxBuffer: 10 * 1024 * 1024,
      });
      return JSON.parse(stdout.trim());
    });
  }

  app.get("/api/module59/status", async (_req, res) => {
    try {
      const snapshot = await readModule59FullStatus();

      res.json({
        success: true,
        status: snapshot.status,
        sources: Array.isArray(snapshot.sources) ? snapshot.sources : [],
        syncStates: snapshot.syncStates ?? [],
        recentRecords: snapshot.recentRecords ?? [],
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Status Error]:", err);
      res.status(500).json({
        error: err?.message || "Error consultando estado del Módulo 59.",
      });
    }
  });

  app.post("/api/module59/sync", async (req, res) => {
    try {
      const { source, query } = req.body ?? {};
      if (typeof source !== "string" || !MODULE59_ALLOWED_SOURCES.has(source)) {
        return res.status(400).json({
          error: "Fuente inválida. Fuentes válidas: wikipedia, pubchem, europepmc, uniprot, arxiv.",
        });
      }
      if (typeof query !== "string" || !query.trim()) {
        return res.status(400).json({
          error: "La consulta de sincronización no puede estar vacía.",
        });
      }

      const syncResult = await invokeModule59Bridge(
        "sync",
        { source, query: query.trim() },
        60000
      );
      const snapshot = await readModule59FullStatus();

      res.json({
        success: true,
        syncResult,
        status: snapshot.status,
        syncStates: snapshot.syncStates ?? [],
        recentRecords: snapshot.recentRecords ?? [],
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Sync Error]:", err);
      res.status(500).json({
        error: err?.message || "Error sincronizando fuente externa en Módulo 59.",
      });
    }
  });

  app.post("/api/module59/sync-all", async (req, res) => {
    try {
      const { mode = "update_due", topics, interval } = req.body ?? {};
      if (mode !== "sync_all" && mode !== "update_due") {
        return res.status(400).json({ error: "Modo inválido (use 'sync_all' o 'update_due')." });
      }

      const payload: Record<string, unknown> = {};
      if (mode === "sync_all" && topics && typeof topics === "object") {
        payload.topics = topics;
      }
      if (mode === "update_due" && typeof interval === "number" && interval > 0) {
        payload.interval = interval;
      }

      const results = await invokeModule59Bridge(mode, payload, 120000);
      const snapshot = await readModule59FullStatus();

      res.json({
        success: true,
        mode,
        results: Array.isArray(results) ? results : [results],
        status: snapshot.status,
        syncStates: snapshot.syncStates ?? [],
        recentRecords: snapshot.recentRecords ?? [],
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Batch Sync Error]:", err);
      res.status(500).json({
        error: err?.message || "Error ejecutando sincronización múltiple en Módulo 59.",
      });
    }
  });

  app.post("/api/module59/search", async (req, res) => {
    try {
      const { query, limit = 30, source } = req.body ?? {};
      if (typeof query !== "string" || !query.trim()) {
        return res.status(400).json({ error: "La búsqueda local requiere un texto 'query'." });
      }
      const cleanQuery = query.trim();
      const safeLimit =
        typeof limit === "number" && Number.isFinite(limit)
          ? Math.max(1, Math.min(100, Math.floor(limit)))
          : 30;

      let bridgeResult = await invokeModule59Bridge("search", {
        query: cleanQuery,
        limit: safeLimit,
      });

      // Fallback if FTS5 syntax rejects punctuation (e.g., hyphens or colons)
      if (
        bridgeResult &&
        !Array.isArray(bridgeResult) &&
        bridgeResult.status === "error"
      ) {
        const quotedFts = `"${cleanQuery.replace(/"/g, '""')}"`;
        bridgeResult = await invokeModule59Bridge("search", {
          query: quotedFts,
          limit: safeLimit,
        });
      }

      let rows: any[] = Array.isArray(bridgeResult) ? bridgeResult : [];
      if (typeof source === "string" && MODULE59_ALLOWED_SOURCES.has(source)) {
        rows = rows.filter((r) => r.source === source);
      }

      res.json({
        success: true,
        query: cleanQuery,
        count: rows.length,
        results: rows,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Search Error]:", err);
      res.status(500).json({
        error: err?.message || "Error buscando en photonic_knowledge.db.",
      });
    }
  });

  app.post("/api/module59/bridge", async (req, res) => {
    try {
      const { operation = "status", payload = {} } = req.body ?? {};
      if (typeof operation !== "string" || !MODULE59_ALLOWED_OPS.has(operation)) {
        return res.status(400).json({
          error: `Operación no permitida: ${String(operation)}`,
        });
      }
      const safePayload =
        payload && typeof payload === "object" && !Array.isArray(payload)
          ? (payload as Record<string, unknown>)
          : {};

      const response = await invokeModule59Bridge(operation, safePayload, 60000);
      res.json({
        success: true,
        request: { operation, payload: safePayload },
        response,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Bridge Error]:", err);
      res.status(500).json({
        error: err?.message || "Error en puente JSON stdin/stdout del Módulo 59.",
      });
    }
  });

  app.post("/api/module59/history", async (req, res) => {
    try {
      const { source, sourceId } = req.body ?? {};
      if (typeof source !== "string" || !MODULE59_ALLOWED_SOURCES.has(source)) {
        return res.status(400).json({ error: "Fuente inválida." });
      }
      if (!sourceId || typeof sourceId !== "string") {
        return res.status(400).json({ error: "sourceId inválido." });
      }
      const versions = await invokeModule59Bridge("history", {
        source,
        source_id: sourceId.trim(),
      });
      res.json({
        success: true,
        source,
        sourceId: sourceId.trim(),
        versions: Array.isArray(versions) ? versions : [],
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 History Error]:", err);
      res.status(500).json({
        error: err?.message || "Error consultando historial de versiones del Módulo 59.",
      });
    }
  });

  app.post("/api/module59/restore", async (req, res) => {
    try {
      const { source, sourceId, versionNumber } = req.body ?? {};
      if (typeof source !== "string" || !MODULE59_ALLOWED_SOURCES.has(source)) {
        return res.status(400).json({ error: "Fuente inválida." });
      }
      if (!sourceId || typeof sourceId !== "string") {
        return res.status(400).json({ error: "sourceId inválido." });
      }
      const verNum = Number(versionNumber);
      if (!Number.isInteger(verNum) || verNum < 1) {
        return res.status(400).json({ error: "versionNumber debe ser un entero >= 1." });
      }

      const cleanId = sourceId.trim();
      const restoreResult = await invokeModule59Bridge("restore_version", {
        source,
        source_id: cleanId,
        version_number: verNum,
      });
      const snapshot = await readModule59FullStatus(source, cleanId);

      res.json({
        success: true,
        restoreResult,
        status: snapshot.status,
        syncStates: snapshot.syncStates ?? [],
        recentRecords: snapshot.recentRecords ?? [],
        versions: Array.isArray(snapshot.versions) ? snapshot.versions : [],
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Restore Error]:", err);
      res.status(500).json({
        error: err?.message || "Error restaurando versión local en Módulo 59.",
      });
    }
  });

  // PHOTONIC 40x40 MODULE 59: MOLECULAR + RAE KNOWLEDGE CONNECTORS (photonic_m59_connectors.py)
  async function readM59ConnectorsSnapshot() {
    const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_connectors import PhotonicM59Knowledge

db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

m59 = PhotonicM59Knowledge(db_path)
with m59.connect() as con:
    molecules = [dict(r) for r in con.execute(
        "SELECT cid, preferred_name, formula, molecular_weight, smiles, inchi, inchikey, "
        "iupac_name, synonyms_json, source, content_hash, updated_at "
        "FROM m59_molecule ORDER BY updated_at DESC LIMIT 50"
    ).fetchall()]
    rae_terms = [dict(r) for r in con.execute(
        "SELECT term_key, term, definition, source_id, edition, content_hash, updated_at "
        "FROM m59_rae_term ORDER BY updated_at DESC LIMIT 50"
    ).fetchall()]
    concordances = [dict(r) for r in con.execute(
        "SELECT c.id, c.cid, c.term_key, c.relation, c.confidence, c.review_status, c.created_at, "
        "m.preferred_name AS molecule_name, m.formula AS molecule_formula, "
        "r.term AS rae_term, r.definition AS rae_definition, r.edition AS rae_edition "
        "FROM m59_concordance c "
        "LEFT JOIN m59_molecule m ON m.cid = c.cid "
        "LEFT JOIN m59_rae_term r ON r.term_key = c.term_key "
        "ORDER BY c.id DESC LIMIT 100"
    ).fetchall()]
    history = [dict(r) for r in con.execute(
        "SELECT id, source, operation, status, records, details, executed_at "
        "FROM m59_connector_history ORDER BY id DESC LIMIT 40"
    ).fetchall()]

print(json.dumps({
    "status": m59.status(),
    "molecules": molecules,
    "raeTerms": rae_terms,
    "concordances": concordances,
    "connectorHistory": history,
}, ensure_ascii=False, default=str))
`;
    const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
      cwd: process.cwd(),
      timeout: 15000,
      maxBuffer: 10 * 1024 * 1024,
    });
    return JSON.parse(stdout.trim());
  }

  app.get("/api/module59/connectors/status", async (_req, res) => {
    try {
      const snapshot = await enqueueModule59Task(() => readM59ConnectorsSnapshot());
      res.json({
        success: true,
        ...snapshot,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Connectors Status Error]:", err);
      res.status(500).json({
        error: err?.message || "Error consultando conectores moleculares/RAE del Módulo 59.",
      });
    }
  });

  app.post("/api/module59/connectors/pubchem", async (req, res) => {
    try {
      const { moleculeName } = req.body ?? {};
      if (typeof moleculeName !== "string" || !moleculeName.trim()) {
        return res.status(400).json({ error: "Ingresa un nombre de molécula válido." });
      }
      const cleanName = moleculeName.trim();
      const data = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({ moleculeName: cleanName });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_connectors import PhotonicM59Knowledge

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

m59 = PhotonicM59Knowledge(db_path)
sync_result = m59.sync_pubchem(cfg["moleculeName"])
print(json.dumps({"syncResult": sync_result}, ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 60000,
          maxBuffer: 10 * 1024 * 1024,
        });
        const parsed = JSON.parse(stdout.trim());
        const snapshot = await readM59ConnectorsSnapshot();
        return { ...parsed, ...snapshot };
      });

      res.json({
        success: true,
        ...data,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 PubChem Sync Error]:", err);
      res.status(500).json({
        error: err?.message || "Error sincronizando molécula con PubChem PUG-REST.",
      });
    }
  });

  app.post("/api/module59/connectors/rae-import", async (req, res) => {
    try {
      const { content, format = "csv", edition = "unspecified" } = req.body ?? {};
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({ error: "El contenido de importación RAE no puede estar vacío." });
      }
      const allowedFormats = new Set(["csv", "json", "jsonl", "ndjson"]);
      const fmt = typeof format === "string" ? format.toLowerCase().replace(/^\./, "") : "csv";
      if (!allowedFormats.has(fmt)) {
        return res.status(400).json({ error: "Formato RAE inválido. Usa CSV, JSON o JSONL." });
      }
      const safeEdition =
        typeof edition === "string" && edition.trim() ? edition.trim().slice(0, 120) : "unspecified";

      const data = await enqueueModule59Task(async () => {
        const tmpFile = path.join(
          process.cwd(),
          `.tmp_rae_import_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${fmt}`
        );
        try {
          await fs.writeFile(tmpFile, content, "utf-8");
          const pyInput = JSON.stringify({ filePath: tmpFile, edition: safeEdition });
          const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_connectors import PhotonicM59Knowledge

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

m59 = PhotonicM59Knowledge(db_path)
import_result = m59.import_rae(cfg["filePath"], cfg["edition"])
print(json.dumps({"importResult": import_result}, ensure_ascii=False, default=str))
`;
          const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
            cwd: process.cwd(),
            timeout: 30000,
            maxBuffer: 10 * 1024 * 1024,
          });
          const parsed = JSON.parse(stdout.trim());
          const snapshot = await readM59ConnectorsSnapshot();
          return { ...parsed, ...snapshot };
        } finally {
          await fs.unlink(tmpFile).catch(() => undefined);
        }
      });

      res.json({
        success: true,
        ...data,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 RAE Import Error]:", err);
      res.status(500).json({
        error: err?.message || "Error importando datos autorizados RAE en Módulo 59.",
      });
    }
  });

  app.post("/api/module59/connectors/concordance", async (_req, res) => {
    try {
      const data = await enqueueModule59Task(async () => {
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_connectors import PhotonicM59Knowledge

db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

m59 = PhotonicM59Knowledge(db_path)
candidates = m59.detect_concordance_candidates()
print(json.dumps({"candidates": candidates}, ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
          cwd: process.cwd(),
          timeout: 30000,
          maxBuffer: 10 * 1024 * 1024,
        });
        const parsed = JSON.parse(stdout.trim());
        const snapshot = await readM59ConnectorsSnapshot();
        return { ...parsed, ...snapshot };
      });

      res.json({
        success: true,
        ...data,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Concordance Error]:", err);
      res.status(500).json({
        error: err?.message || "Error detectando concordancia molecular/RAE.",
      });
    }
  });

  app.post("/api/module59/connectors/search", async (req, res) => {
    try {
      const { query } = req.body ?? {};
      if (typeof query !== "string" || !query.trim()) {
        return res.status(400).json({ error: "Ingresa un texto de búsqueda." });
      }
      const cleanQuery = query.trim();
      const data = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({ query: cleanQuery });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_connectors import PhotonicM59Knowledge

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

m59 = PhotonicM59Knowledge(db_path)
print(json.dumps(m59.search(cfg["query"]), ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 15000,
          maxBuffer: 10 * 1024 * 1024,
        });
        return JSON.parse(stdout.trim());
      });

      res.json({
        success: true,
        query: cleanQuery,
        molecules: data.molecules ?? [],
        raeTerms: data.rae_terms ?? [],
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Connectors Search Error]:", err);
      res.status(500).json({
        error: err?.message || "Error buscando en conectores M59.",
      });
    }
  });

  app.post("/api/module59/connectors/review", async (req, res) => {
    try {
      const { id, reviewStatus } = req.body ?? {};
      const numId = Number(id);
      const allowedStatuses = new Set(["PENDING_REVIEW", "APPROVED", "REJECTED"]);
      if (!Number.isInteger(numId) || numId < 1) {
        return res.status(400).json({ error: "ID de concordancia inválido." });
      }
      if (typeof reviewStatus !== "string" || !allowedStatuses.has(reviewStatus)) {
        return res.status(400).json({ error: "reviewStatus inválido." });
      }

      const snapshot = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({ id: numId, reviewStatus });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_m59_connectors import PhotonicM59Knowledge

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
m59 = PhotonicM59Knowledge(db_path)
with m59.connect() as con:
    con.execute(
        "UPDATE m59_concordance SET review_status=? WHERE id=?",
        (cfg["reviewStatus"], cfg["id"])
    )
`;
        await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 10000,
        });
        return await readM59ConnectorsSnapshot();
      });

      res.json({
        success: true,
        ...snapshot,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Concordance Review Error]:", err);
      res.status(500).json({
        error: err?.message || "Error actualizando estado de revisión de concordancia.",
      });
    }
  });

  // PHOTONIC 40x40 MODULE 59: BIOLOGY KNOWLEDGE CONNECTORS (photonic_m59_biology_connectors.py)
  async function readM59BiologySnapshot() {
    const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_biology_connectors import PhotonicM59BiologyKnowledge

db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

bio = PhotonicM59BiologyKnowledge(db_path)
with bio.connect() as con:
    proteins = [dict(r) for r in con.execute(
        "SELECT accession, entry_name, protein_name, gene_name, organism, tax_id, "
        "sequence_length, function_summary, ec_numbers_json, go_terms_json, "
        "source, content_hash, updated_at "
        "FROM m59_protein ORDER BY updated_at DESC LIMIT 50"
    ).fetchall()]
    genes = [dict(r) for r in con.execute(
        "SELECT gene_id, symbol, description, organism, tax_id, chromosome, "
        "map_location, summary, aliases_json, source, content_hash, updated_at "
        "FROM m59_gene ORDER BY updated_at DESC LIMIT 50"
    ).fetchall()]
    publications = [dict(r) for r in con.execute(
        "SELECT pub_key, pmid, pmcid, doi, title, authors, journal, pub_year, "
        "abstract_text, is_open_access, query, source, content_hash, updated_at "
        "FROM m59_bio_publication ORDER BY updated_at DESC LIMIT 50"
    ).fetchall()]
    concordances = [dict(r) for r in con.execute(
        "SELECT id, left_type, left_id, right_type, right_id, relation, "
        "confidence, review_status, created_at "
        "FROM m59_bio_concordance ORDER BY id DESC LIMIT 100"
    ).fetchall()]
    history = [dict(r) for r in con.execute(
        "SELECT id, source, operation, status, records, details, executed_at "
        "FROM m59_connector_history "
        "WHERE source IN ('UNIPROT', 'NCBI_GENE', 'EUROPE_PMC', 'M59_BIO') "
        "ORDER BY id DESC LIMIT 40"
    ).fetchall()]

print(json.dumps({
    "status": bio.status(),
    "proteins": proteins,
    "genes": genes,
    "publications": publications,
    "concordances": concordances,
    "connectorHistory": history,
}, ensure_ascii=False, default=str))
`;
    const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
      cwd: process.cwd(),
      timeout: 15000,
      maxBuffer: 10 * 1024 * 1024,
    });
    return JSON.parse(stdout.trim());
  }

  app.get("/api/module59/biology/status", async (_req, res) => {
    try {
      const snapshot = await enqueueModule59Task(() => readM59BiologySnapshot());
      res.json({
        success: true,
        ...snapshot,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology Status Error]:", err);
      res.status(500).json({
        error: err?.message || "Error consultando conectores biológicos del Módulo 59.",
      });
    }
  });

  app.post("/api/module59/biology/sync", async (req, res) => {
    try {
      const { source, query, limit = 5 } = req.body ?? {};
      const allowedBioSources = new Set(["uniprot", "ncbi_gene", "europepmc"]);
      if (typeof source !== "string" || !allowedBioSources.has(source)) {
        return res.status(400).json({
          error: "Fuente biológica inválida. Usa 'uniprot', 'ncbi_gene' o 'europepmc'.",
        });
      }
      if (typeof query !== "string" || !query.trim()) {
        return res.status(400).json({ error: "Ingresa una consulta biológica válida." });
      }
      const safeLimit =
        typeof limit === "number" && Number.isFinite(limit)
          ? Math.max(1, Math.min(25, Math.floor(limit)))
          : 5;

      const data = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({ source, query: query.trim(), limit: safeLimit });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_biology_connectors import PhotonicM59BiologyKnowledge

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

bio = PhotonicM59BiologyKnowledge(db_path)
src = cfg["source"]
if src == "uniprot":
    res = bio.sync_uniprot(cfg["query"], cfg["limit"])
elif src == "ncbi_gene":
    res = bio.sync_ncbi_gene(cfg["query"], cfg["limit"])
else:
    res = bio.sync_europepmc(cfg["query"], cfg["limit"])
print(json.dumps({"syncResult": res}, ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 60000,
          maxBuffer: 10 * 1024 * 1024,
        });
        const parsed = JSON.parse(stdout.trim());
        const snapshot = await readM59BiologySnapshot();
        return { ...parsed, ...snapshot };
      });

      res.json({
        success: true,
        ...data,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology Sync Error]:", err);
      res.status(500).json({
        error: err?.message || "Error sincronizando fuente biológica en Módulo 59.",
      });
    }
  });

  app.post("/api/module59/biology/concordance", async (_req, res) => {
    try {
      const data = await enqueueModule59Task(async () => {
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_biology_connectors import PhotonicM59BiologyKnowledge

db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

bio = PhotonicM59BiologyKnowledge(db_path)
candidates = bio.detect_bio_concordance()
print(json.dumps({"candidates": candidates}, ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
          cwd: process.cwd(),
          timeout: 30000,
          maxBuffer: 10 * 1024 * 1024,
        });
        const parsed = JSON.parse(stdout.trim());
        const snapshot = await readM59BiologySnapshot();
        return { ...parsed, ...snapshot };
      });

      res.json({
        success: true,
        ...data,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology Concordance Error]:", err);
      res.status(500).json({
        error: err?.message || "Error detectando concordancia biológica.",
      });
    }
  });

  app.post("/api/module59/biology/search", async (req, res) => {
    try {
      const { query } = req.body ?? {};
      if (typeof query !== "string" || !query.trim()) {
        return res.status(400).json({ error: "Ingresa un texto de búsqueda biológica." });
      }
      const cleanQuery = query.trim();
      const data = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({ query: cleanQuery });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_biology_connectors import PhotonicM59BiologyKnowledge

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

bio = PhotonicM59BiologyKnowledge(db_path)
print(json.dumps(bio.search(cfg["query"]), ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 15000,
          maxBuffer: 10 * 1024 * 1024,
        });
        return JSON.parse(stdout.trim());
      });

      res.json({
        success: true,
        query: cleanQuery,
        proteins: data.proteins ?? [],
        genes: data.genes ?? [],
        publications: data.publications ?? [],
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology Search Error]:", err);
      res.status(500).json({
        error: err?.message || "Error buscando en conectores biológicos M59.",
      });
    }
  });

  app.post("/api/module59/biology/review", async (req, res) => {
    try {
      const { id, reviewStatus } = req.body ?? {};
      const numId = Number(id);
      const allowedStatuses = new Set(["PENDING_REVIEW", "APPROVED", "REJECTED"]);
      if (!Number.isInteger(numId) || numId < 1) {
        return res.status(400).json({ error: "ID de concordancia inválido." });
      }
      if (typeof reviewStatus !== "string" || !allowedStatuses.has(reviewStatus)) {
        return res.status(400).json({ error: "reviewStatus inválido." });
      }

      const snapshot = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({ id: numId, reviewStatus });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_m59_biology_connectors import PhotonicM59BiologyKnowledge

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
bio = PhotonicM59BiologyKnowledge(db_path)
with bio.connect() as con:
    con.execute(
        "UPDATE m59_bio_concordance SET review_status=? WHERE id=?",
        (cfg["reviewStatus"], cfg["id"])
    )
`;
        await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 10000,
        });
        return await readM59BiologySnapshot();
      });

      res.json({
        success: true,
        ...snapshot,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology Review Error]:", err);
      res.status(500).json({
        error: err?.message || "Error actualizando estado de revisión biológica.",
      });
    }
  });

  // PHOTONIC 40x40 MODULE 59: BIOLOGY + NUCLEAR MEDICINE CONNECTOR (photonic_m59_biology_connector.py)
  async function readM59BiologyOntologySnapshot() {
    const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_biology_connector import PhotonicM59BiologyConnector

db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

connector = PhotonicM59BiologyConnector(db_path)
with connector.connect() as db:
    terms = [dict(r) for r in db.execute(
        "SELECT term_id, source, domain, preferred_label, definition, "
        "synonyms, language, version, is_current, source_url, updated_at "
        "FROM m59_biology_term WHERE is_current = 1 "
        "ORDER BY updated_at DESC, preferred_label ASC LIMIT 100"
    ).fetchall()]
    total_versions = db.execute("SELECT COUNT(*) FROM m59_biology_term").fetchone()[0]

print(json.dumps({
    "status": connector.status(),
    "domains": connector.DOMAINS,
    "terms": terms,
    "totalVersions": total_versions,
}, ensure_ascii=False, default=str))
`;
    const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
      cwd: process.cwd(),
      timeout: 15000,
      maxBuffer: 10 * 1024 * 1024,
    });
    return JSON.parse(stdout.trim());
  }

  app.get("/api/module59/biology-ontology/status", async (_req, res) => {
    try {
      const snapshot = await enqueueModule59Task(() => readM59BiologyOntologySnapshot());
      res.json({
        success: true,
        ...snapshot,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology+Nuclear Status Error]:", err);
      res.status(500).json({
        error: err?.message || "Error consultando conector Biología + Medicina Nuclear.",
      });
    }
  });

  app.post("/api/module59/biology-ontology/import", async (req, res) => {
    try {
      const {
        content,
        format = "csv",
        source = "custom_bio",
        version = "v1.0",
      } = req.body ?? {};
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
          error: "El contenido CSV, JSON o JSONL no puede estar vacío.",
        });
      }
      const allowedFormats = new Set(["csv", "json", "jsonl", "ndjson"]);
      const rawFmt = typeof format === "string" ? format.toLowerCase().replace(/^\./, "") : "csv";
      if (!allowedFormats.has(rawFmt)) {
        return res.status(400).json({
          error: "Formato permitido: CSV, JSON o JSONL.",
        });
      }
      const fmt = rawFmt === "ndjson" ? "jsonl" : rawFmt;
      const safeSource =
        typeof source === "string" && source.trim() ? source.trim().slice(0, 120) : "custom_bio";
      const safeVersion =
        typeof version === "string" && version.trim() ? version.trim().slice(0, 64) : "v1.0";

      const data = await enqueueModule59Task(async () => {
        const tmpFile = path.join(
          process.cwd(),
          `.tmp_bio_ont_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${fmt}`
        );
        try {
          await fs.writeFile(tmpFile, content, "utf-8");
          const pyInput = JSON.stringify({
            filePath: tmpFile,
            source: safeSource,
            version: safeVersion,
          });
          const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_biology_connector import PhotonicM59BiologyConnector

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

connector = PhotonicM59BiologyConnector(db_path)
imported = connector.import_file(cfg["filePath"], cfg["source"], cfg["version"])
print(json.dumps({"imported": imported}, ensure_ascii=False, default=str))
`;
          const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
            cwd: process.cwd(),
            timeout: 30000,
            maxBuffer: 10 * 1024 * 1024,
          });
          const parsed = JSON.parse(stdout.trim());
          const snapshot = await readM59BiologyOntologySnapshot();
          return { ...parsed, ...snapshot };
        } finally {
          await fs.unlink(tmpFile).catch(() => undefined);
        }
      });

      res.json({
        success: true,
        ...data,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology+Nuclear Import Error]:", err);
      res.status(500).json({
        error: err?.message || "Error importando términos de Biología + Medicina Nuclear.",
      });
    }
  });

  app.post("/api/module59/biology-ontology/search", async (req, res) => {
    try {
      const { query = "", domain = "", limit = 30 } = req.body ?? {};
      const cleanQuery = typeof query === "string" ? query.trim() : "";
      const cleanDomain = typeof domain === "string" && domain.trim() ? domain.trim() : null;
      const safeLimit =
        typeof limit === "number" && Number.isFinite(limit)
          ? Math.max(1, Math.min(100, Math.floor(limit)))
          : 30;

      const results = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({
          query: cleanQuery,
          domain: cleanDomain,
          limit: safeLimit,
        });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_biology_connector import PhotonicM59BiologyConnector

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

connector = PhotonicM59BiologyConnector(db_path)
print(json.dumps(
    connector.search(cfg["query"], cfg["domain"], cfg["limit"]),
    ensure_ascii=False,
    default=str,
))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 15000,
          maxBuffer: 10 * 1024 * 1024,
        });
        return JSON.parse(stdout.trim());
      });

      res.json({
        success: true,
        query: cleanQuery,
        domain: cleanDomain,
        results,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology+Nuclear Search Error]:", err);
      res.status(500).json({
        error: err?.message || "Error buscando en términos de Biología + Medicina Nuclear.",
      });
    }
  });

  app.get("/api/module59/biology-ontology/history/:termId", async (req, res) => {
    try {
      const termId = req.params.termId;
      const source =
        typeof req.query.source === "string" && req.query.source.trim()
          ? req.query.source.trim()
          : null;
      if (!termId) {
        return res.status(400).json({ error: "termId requerido." });
      }

      const versions = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({ termId, source });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from photonic_knowledge_library_59 import KnowledgeDatabase
from photonic_m59_biology_connector import PhotonicM59BiologyConnector

cfg = json.loads(sys.argv[1])
db_path = os.path.join(os.getcwd(), "photonic_knowledge.db")
if not os.path.isfile(db_path):
    init_db = KnowledgeDatabase(db_path)
    init_db.close()

connector = PhotonicM59BiologyConnector(db_path)
print(json.dumps(
    connector.history(cfg["termId"], cfg["source"]),
    ensure_ascii=False,
    default=str,
))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 15000,
          maxBuffer: 10 * 1024 * 1024,
        });
        return JSON.parse(stdout.trim());
      });

      res.json({
        success: true,
        termId,
        versions,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Biology+Nuclear History Error]:", err);
      res.status(500).json({
        error: err?.message || "Error consultando historial de versiones del término.",
      });
    }
  });

  // PHOTONIC 40x40 MODULE 59: QUANTUM PHYSICS & PROPAGATION (modulo_59_cuantica.py)
  app.get("/api/module59/cuantica/status", async (_req, res) => {
    try {
      const datos = await enqueueModule59Task(async () => {
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from modulo_59_cuantica import Modulo59Cuantica

mod59 = Modulo59Cuantica(os.path.join(os.getcwd(), "modulo_59_cuantica.json"))
print(json.dumps(mod59.datos, ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript], {
          cwd: process.cwd(),
          timeout: 15000,
          maxBuffer: 5 * 1024 * 1024,
        });
        return JSON.parse(stdout.trim());
      });

      res.json({
        success: true,
        datos,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Cuantica Status Error]:", err);
      res.status(500).json({
        error: err?.message || "Error consultando estado cuántico del Módulo 59.",
      });
    }
  });

  app.post("/api/module59/cuantica/register", async (req, res) => {
    try {
      const { clave, estado, descripcion, vinculos } = req.body ?? {};
      if (typeof clave !== "string" || !clave.trim()) {
        return res.status(400).json({ error: "La clave del concepto es obligatoria." });
      }
      if (typeof estado !== "string" || !estado.trim()) {
        return res.status(400).json({ error: "El estado del concepto es obligatorio." });
      }
      if (typeof descripcion !== "string" || !descripcion.trim()) {
        return res.status(400).json({ error: "La descripción del concepto es obligatoria." });
      }
      const cleanVinculos = Array.isArray(vinculos)
        ? vinculos.filter((v): v is string => typeof v === "string" && v.trim().length > 0)
        : null;

      const result = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({
          clave: clave.trim(),
          estado: estado.trim(),
          descripcion: descripcion.trim(),
          vinculos: cleanVinculos,
        });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from modulo_59_cuantica import Modulo59Cuantica

cfg = json.loads(sys.argv[1])
mod59 = Modulo59Cuantica(os.path.join(os.getcwd(), "modulo_59_cuantica.json"))
event = mod59.registrar_o_actualizar(
    clave=cfg["clave"],
    estado=cfg["estado"],
    descripcion=cfg["descripcion"],
    vinculos=cfg["vinculos"],
)
print(json.dumps({"event": event, "datos": mod59.datos}, ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 15000,
          maxBuffer: 5 * 1024 * 1024,
        });
        return JSON.parse(stdout.trim());
      });

      res.json({
        success: true,
        ...result,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Cuantica Register Error]:", err);
      res.status(500).json({
        error: err?.message || "Error registrando o actualizando concepto cuántico.",
      });
    }
  });

  app.post("/api/module59/cuantica/propagate", async (req, res) => {
    try {
      const { clave } = req.body ?? {};
      if (typeof clave !== "string" || !clave.trim()) {
        return res.status(400).json({ error: "La clave del concepto es obligatoria." });
      }

      const result = await enqueueModule59Task(async () => {
        const pyInput = JSON.stringify({ clave: clave.trim() });
        const pyScript = `
import json, os, sys
sys.path.insert(0, os.getcwd())
from modulo_59_cuantica import Modulo59Cuantica

cfg = json.loads(sys.argv[1])
mod59 = Modulo59Cuantica(os.path.join(os.getcwd(), "modulo_59_cuantica.json"))
if cfg["clave"] not in mod59.datos.get("conceptos", {}):
    raise KeyError(f"Concepto no encontrado: {cfg['clave']}")
event = mod59.propagar_a_dominios(cfg["clave"])
print(json.dumps({"event": event, "datos": mod59.datos}, ensure_ascii=False, default=str))
`;
        const { stdout } = await execFileAsync("python3", ["-c", pyScript, pyInput], {
          cwd: process.cwd(),
          timeout: 15000,
          maxBuffer: 5 * 1024 * 1024,
        });
        return JSON.parse(stdout.trim());
      });

      res.json({
        success: true,
        ...result,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error("[Module 59 Cuantica Propagate Error]:", err);
      res.status(500).json({
        error: err?.message || "Error propagando concepto cuántico.",
      });
    }
  });

  // Serve static assets in production or Vite middleware in dev
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Photonic SDR Engine] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
