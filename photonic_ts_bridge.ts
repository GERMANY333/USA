/**
 * PHOTONIC 40x40
 * TypeScript / Node.js Bridge for Universal Global Connector 2.0
 *
 * Invoked by TypeScriptAdapter in photonic_global_connector.py via stdin/stdout JSON.
 * Executes independent TypeScript engines without modifying any original motor.
 */

import fs from 'node:fs';
import { motorCentralPhotonic } from './src/engine/photonicEngine';
import { globalEthics58, PhotonicDecision58 } from './src/engine/ethics58Engine';
import { globalHybridSubatomicClock } from './src/engine/hybridSubatomicClockEngine';
import { globalBindingEngine } from './src/engine/nuclearBindingEngine';
import { globalCentralMedica } from './src/engine/centralMedicaEngine';
import { globalPhotonicPhonetic75 } from './src/engine/photonicPhonetic75Engine';
import { globalArticulatedSemanticPhilosophical } from './src/engine/photonicArticulatedSemanticPhilosophicalEngine';

interface BridgeRequest {
  module_id: string;
  operation: string;
  payload: Record<string, unknown>;
}

function readStdin(): string {
  return fs.readFileSync(0, 'utf-8');
}

function runModule(req: BridgeRequest): unknown {
  const { module_id, operation, payload } = req;

  // TypeScript Central Engine (MotorPrincipalPhotonic40x40)
  if (module_id === 'ts_central_engine') {
    if (operation === 'receive_event' || operation === 'execute') {
      const channel = String(payload.channel ?? 'module59_knowledge');
      const event = payload.event ?? payload;
      const accepted = motorCentralPhotonic.receive_event(channel, event);
      return {
        accepted,
        channel,
        total_events: motorCentralPhotonic.listar_eventos().length,
        latest_event: motorCentralPhotonic.listar_eventos().slice(-1)[0] ?? null,
      };
    }
    if (operation === 'register_module') {
      const name = String(payload.name ?? 'photonic_knowledge_library_59');
      const registered = motorCentralPhotonic.registrar_modulo(name, payload.descriptor ?? { source: 'global_connector_2' });
      return {
        registered,
        module: name,
        registered_modules: motorCentralPhotonic.listar_modulos_registrados(),
      };
    }
    if (operation === 'listar_modulos') {
      return motorCentralPhotonic.listar_modulos_registrados();
    }
    if (operation === 'listar_eventos') {
      return motorCentralPhotonic.listar_eventos();
    }
    throw new Error(`Operacion no soportada en ts_central_engine: ${operation}`);
  }

  // Module 58 (Protected Ethics Gateway)
  if (module_id === 'ethics_58') {
    if (operation === 'process_request' || operation === 'execute') {
      const decision: PhotonicDecision58 = {
        module_id: String(payload.module_id ?? 'photonic_connector_2'),
        action: String(payload.action ?? 'analyze'),
        evidence:
          payload.evidence && typeof payload.evidence === 'object'
            ? (payload.evidence as Record<string, unknown>)
            : {},
        risks: Array.isArray(payload.risks) ? payload.risks.map(String) : [],
        impact: String(payload.impact ?? 'low'),
        confidence:
          typeof payload.confidence === 'number' ? payload.confidence : 0.95,
      };
      return globalEthics58.process_request(decision);
    }
    if (operation === 'get_audit_log') {
      return globalEthics58.get_audit_log();
    }
    throw new Error(`Operacion no soportada en ethics_58: ${operation}`);
  }

  // Hybrid Subatomic Clock Engine
  if (module_id === 'ts_hybrid_subatomic_clock') {
    if (operation === 'tick' || operation === 'execute') {
      const ops = typeof payload.operations === 'number' ? payload.operations : 1;
      return globalHybridSubatomicClock.tick(ops);
    }
    if (operation === 'status' || operation === 'audit') {
      return globalHybridSubatomicClock.audit();
    }
    throw new Error(`Operacion no soportada en ts_hybrid_subatomic_clock: ${operation}`);
  }

  // Nuclear Binding Energy Engine
  if (module_id === 'ts_nuclear_binding') {
    if (operation === 'compare' || operation === 'execute') {
      const first = String(payload.first_symbol ?? 'H-2');
      const second = String(payload.second_symbol ?? 'He-4');
      return globalBindingEngine.compare(first, second);
    }
    if (operation === 'compare_detailed') {
      const first = String(payload.first_symbol ?? 'H-2');
      const second = String(payload.second_symbol ?? 'Fe-56');
      return globalBindingEngine.compareDetailed(first, second);
    }
    if (operation === 'report') {
      return globalBindingEngine.report();
    }
    throw new Error(`Operacion no soportada en ts_nuclear_binding: ${operation}`);
  }

  // Central Medica Engine
  if (module_id === 'ts_central_medica') {
    if (operation === 'buscar_global' || operation === 'execute') {
      const texto = String(payload.termino ?? payload.texto ?? 'mitocondria');
      return globalCentralMedica.buscarConocimiento(texto);
    }
    if (operation === 'estado') {
      return globalCentralMedica.getTotalesGenerales();
    }
    if (operation === 'listar_modulos') {
      return globalCentralMedica.listarModulos();
    }
    throw new Error(`Operacion no soportada en ts_central_medica: ${operation}`);
  }

  // Photonic Phonetic 7+5 Engine
  if (module_id === 'ts_phonetic_7_5') {
    if (operation === 'inventory' || operation === 'execute') {
      return globalPhotonicPhonetic75.getInventory();
    }
    if (operation === 'analyze_word') {
      return globalPhotonicPhonetic75.analyzeWord(String(payload.word ?? 'fotónica'));
    }
    if (operation === 'classify') {
      return globalPhotonicPhonetic75.classify(String(payload.text ?? 'armonía cuántica'));
    }
    throw new Error(`Operacion no soportada en ts_phonetic_7_5: ${operation}`);
  }

  // Articulated Semantic Philosophical Engine
  if (module_id === 'ts_articulated_semantic_philosophical') {
    if (operation === 'process' || operation === 'execute') {
      return globalArticulatedSemanticPhilosophical.process(
        String(payload.text ?? 'vida tiempo luz mente armonia etica')
      );
    }
    if (operation === 'inventory') {
      return globalArticulatedSemanticPhilosophical.getInventory();
    }
    throw new Error(
      `Operacion no soportada en ts_articulated_semantic_philosophical: ${operation}`
    );
  }

  // Generic diagnostic bridge fallback for user-configured TS modules
  return {
    bridge: 'photonic_ts_bridge.ts',
    module_id,
    operation,
    status: 'EXECUTED_VIA_NODE_BRIDGE',
    received_payload: payload,
    timestamp: new Date().toISOString(),
  };
}

function main() {
  try {
    const raw = readStdin().trim();
    const parsed: BridgeRequest = raw
      ? JSON.parse(raw)
      : { module_id: 'unknown', operation: 'execute', payload: {} };

    const result = runModule({
      module_id: String(parsed.module_id ?? ''),
      operation: String(parsed.operation ?? 'execute'),
      payload:
        parsed.payload && typeof parsed.payload === 'object' ? parsed.payload : {},
    });

    process.stdout.write(JSON.stringify({ success: true, result }));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stdout.write(JSON.stringify({ success: false, error: message }));
  }
}

main();
