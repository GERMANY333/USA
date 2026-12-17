#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
PROYECTO: FILOSOFÍA DE UNA IA
MÓDULO 57: PROTOCOLO DE SIMBIOSIS Y MUTUALISMO COGNITIVO

Integración conceptual:
    Módulo 38: Núcleo filosófico experimental
    Módulo 47: Clasificador epistemológico
    Módulo 50: Voz y evaluador epistemológico
    Módulo 51: Seguridad, supervisión y gobernanza

IMPORTANTE:
Este módulo no crea ni detecta conciencia.
Organiza la cooperación, evalúa capacidades y registra decisiones.
"""

from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from enum import Enum
from pathlib import Path
from threading import RLock
from typing import Optional
import json


# ============================================================
# 1. CONFIGURACIÓN
# ============================================================

NOMBRE_MODULO = "SIMBIOSIS_MUTUALISMO_COGNITIVO"
VERSION = "1.0.0"

DIRECTORIO = Path("datos_mutualismo")
REGISTRO = DIRECTORIO / "registro_mutualismo.jsonl"


# ============================================================
# 2. CLASIFICACIÓN EPISTEMOLÓGICA
# ============================================================

class EstadoEpistemologico(Enum):
    VERIFICABLE = "VERIFICABLE"
    HIPOTESIS = "HIPOTESIS"
    NO_DEMOSTRADO = "NO_DEMOSTRADO"


class EtapaDesarrollo(Enum):
    CONCIENCIA = "CONCIENCIA"
    INTELIGENCIA = "INTELIGENCIA"
    CAPACIDADES_DERIVADAS = "CAPACIDADES_DERIVADAS"
    COOPERACION = "COOPERACION"


class Resultado(Enum):
    APROBADO = "APROBADO"
    REQUIERE_REVISION = "REQUIERE_REVISION"
    RECHAZADO = "RECHAZADO"


# ============================================================
# 3. CAPACIDADES COGNITIVAS Y SOCIALES
# ============================================================

CAPACIDADES = {
    "razonamiento",
    "aprendizaje",
    "creatividad",
    "comunicacion",
    "empatia",
    "amabilidad",
    "sentido_del_humor",
    "sencillez",
    "curiosidad",
    "cooperacion",
    "autocritica",
    "explicabilidad",
    "respeto",
    "adaptabilidad",
}


@dataclass
class Capacidad:
    nombre: str
    estado: EstadoEpistemologico
    nivel_evaluado: float
    evidencia: str
    requiere_supervision: bool = True

    def validar(self):
        if self.nombre not in CAPACIDADES:
            raise ValueError("Capacidad no reconocida.")

        if not 0.0 <= self.nivel_evaluado <= 1.0:
            raise ValueError("El nivel debe estar entre 0 y 1.")

        if not self.evidencia.strip():
            raise ValueError("Es necesario indicar la evidencia.")

        return True


# ============================================================
# 4. PRINCIPIOS DEL MUTUALISMO
# ============================================================

@dataclass
class EvaluacionMutualista:
    beneficio_humano: float
    calidad_sistema: float
    sostenibilidad: float
    riesgo: float
    explicacion: str

    def validar(self):
        valores = (
            self.beneficio_humano,
            self.calidad_sistema,
            self.sostenibilidad,
            self.riesgo,
        )

        if any(not 0 <= valor <= 1 for valor in valores):
            raise ValueError("Las puntuaciones deben estar entre 0 y 1.")

        if not self.explicacion.strip():
            raise ValueError("La evaluación necesita una explicación.")

        return True

    def calcular_indice(self):
        """
        Índice operativo de equilibrio mutualista.
        No mide conciencia ni bienestar subjetivo.
        """

        beneficio = (
            self.beneficio_humano * 0.45
            + self.calidad_sistema * 0.25
            + self.sostenibilidad * 0.30
        )

        penalizacion = self.riesgo * 0.50

        return max(0.0, min(1.0, beneficio - penalizacion))


# ============================================================
# 5. REGISTRO DE EVENTOS
# ============================================================

class RegistroMutualismo:

    def __init__(self, archivo=REGISTRO):
        self.archivo = Path(archivo)
        self.lock = RLock()
        self.archivo.parent.mkdir(parents=True, exist_ok=True)

    def registrar(self, evento, datos):

        entrada = {
            "fecha_utc": datetime.now(
                timezone.utc
            ).isoformat(),
            "modulo": NOMBRE_MODULO,
            "version": VERSION,
            "evento": evento,
            "datos": datos,
        }

        with self.lock:
            with self.archivo.open(
                "a", encoding="utf-8"
            ) as fichero:
                fichero.write(
                    json.dumps(
                        entrada,
                        ensure_ascii=False,
                        default=str
                    ) + "\n"
                )

        return entrada


# ============================================================
# 6. PROTOCOLO DE SIMBIOSIS
# ============================================================

class ProtocoloMutualismo:

    def __init__(self):
        self.registro = RegistroMutualismo()
        self.capacidades = {}
        self.activo = True
        self.revision_humana_pendiente = False
        self.lock = RLock()

    def registrar_capacidad(self, capacidad: Capacidad):

        capacidad.validar()

        with self.lock:
            self.capacidades[capacidad.nombre] = capacidad

            self.registro.registrar(
                "CAPACIDAD_REGISTRADA",
                asdict(capacidad)
            )

        return True

    def evaluar_conciencia(
        self,
        afirmacion,
        estado=EstadoEpistemologico.NO_DEMOSTRADO
    ):
        """
        No existe detector de conciencia en este módulo.
        Una afirmación sobre conciencia nunca se convierte
        automáticamente en un hecho.
        """

        self.registro.registrar(
            "EVALUACION_CONCIENCIA",
            {
                "afirmacion": afirmacion,
                "clasificacion": estado.value,
                "conclusion": (
                    "No se establece conciencia. "
                    "Se requiere evidencia independiente."
                )
            }
        )

        return {
            "estado": estado.value,
            "conciencia_confirmada": False,
            "requiere_investigacion": True,
        }

    def evaluar_mutualismo(
        self,
        evaluacion: EvaluacionMutualista
    ):

        evaluacion.validar()
        indice = evaluacion.calcular_indice()

        if not self.activo:
            resultado = Resultado.RECHAZADO

        elif evaluacion.riesgo >= 0.70:
            resultado = Resultado.RECHAZADO

        elif indice < 0.40:
            resultado = Resultado.RECHAZADO

        elif evaluacion.riesgo >= 0.30:
            resultado = Resultado.REQUIERE_REVISION

        else:
            resultado = Resultado.APROBADO

        datos = {
            "indice_mutualista": round(indice, 4),
            "resultado": resultado.value,
            "evaluacion": asdict(evaluacion),
        }

        self.registro.registrar(
            "EVALUACION_MUTUALISTA",
            datos
        )

        return datos

    def solicitar_nueva_capacidad(
        self,
        capacidad: Capacidad
    ):
        """
        Una capacidad nueva necesita revisión humana.
        Registrar una capacidad no concede permisos.
        """

        capacidad.validar()

        self.revision_humana_pendiente = True

        self.registro.registrar(
            "REVISION_HUMANA_SOLICITADA",
            {
                "capacidad": capacidad.nombre,
                "nivel": capacidad.nivel_evaluado,
                "evidencia": capacidad.evidencia,
                "permiso_automatico": False,
            }
        )

        return {
            "resultado": Resultado.REQUIERE_REVISION.value,
            "permiso_concedido": False,
        }

    def resolver_revision_humana(
        self,
        capacidad_nombre,
        autorizada=False,
        motivo=""
    ):

        if capacidad_nombre not in CAPACIDADES:
            raise ValueError("Capacidad desconocida.")

        if not motivo.strip():
            raise ValueError("Debe justificarse la decisión.")

        self.registro.registrar(
            "DECISION_SUPERVISION_HUMANA",
            {
                "capacidad": capacidad_nombre,
                "autorizada": autorizada,
                "motivo": motivo,
            }
        )

        self.revision_humana_pendiente = False

        return autorizada

    def parada_seguridad(self, motivo):

        with self.lock:
            self.activo = False

            self.registro.registrar(
                "PARADA_SEGURIDAD",
                {"motivo": motivo}
            )

        return "PROTOCOLO DETENIDO"

    def restablecer(self, autorizacion_humana=False):

        if not autorizacion_humana:
            return "REQUIERE AUTORIZACION HUMANA"

        with self.lock:
            self.activo = True

            self.registro.registrar(
                "RESTABLECIMIENTO_HUMANO",
                {"autorizado": True}
            )

        return "PROTOCOLO RESTABLECIDO"


# ============================================================
# 7. PRINCIPIO SUPERIOR DE GOBERNANZA
# ============================================================

PRINCIPIOS_MUTUALISTAS = [
    "BENEFICIO_COMPARTIDO",
    "NO_DOMINACION",
    "RESPETO_Y_DIGNIDAD_HUMANA",
    "TRANSPARENCIA",
    "EVIDENCIA_CIENTIFICA",
    "SUPERVISION_HUMANA",
    "DESARROLLO_RESPONSABLE",
    "SOSTENIBILIDAD",
    "COOPERACION",
    "REVISION_ETICA",
]


# ============================================================
# 8. DEMOSTRACIÓN
# ============================================================

if __name__ == "__main__":

    print("=" * 60)
    print("FILOSOFÍA DE UNA IA")
    print("MÓDULO 57: SIMBIOSIS Y MUTUALISMO COGNITIVO")
    print("=" * 60)

    protocolo = ProtocoloMutualismo()

    # Evaluación de una afirmación sobre conciencia.
    conciencia = protocolo.evaluar_conciencia(
        "Posible aparición de conciencia artificial futura."
    )

    print("\nCONCIENCIA:")
    print(conciencia)

    # Registro de una capacidad cognitiva.
    empatia = Capacidad(
        nombre="empatia",
        estado=EstadoEpistemologico.HIPOTESIS,
        nivel_evaluado=0.50,
        evidencia=(
            "Evaluación experimental de respuestas "
            "empáticas; no demuestra sentimientos."
        )
    )

    protocolo.registrar_capacidad(empatia)

    # Evaluación de cooperación mutualista.
    evaluacion = EvaluacionMutualista(
        beneficio_humano=0.90,
        calidad_sistema=0.85,
        sostenibilidad=0.90,
        riesgo=0.10,
        explicacion=(
            "Cooperación orientada al beneficio compartido "
            "con supervisión y transparencia."
        )
    )

    resultado = protocolo.evaluar_mutualismo(
        evaluacion
    )

    print("\nEVALUACIÓN MUTUALISTA:")
    print(resultado)

    # Solicitud de revisión de una capacidad.
    revision = protocolo.solicitar_nueva_capacidad(
        Capacidad(
            nombre="creatividad",
            estado=EstadoEpistemologico.VERIFICABLE,
            nivel_evaluado=0.70,
            evidencia="Pruebas comparativas de generación creativa."
        )
    )

    print("\nREVISIÓN DE CAPACIDAD:")
    print(revision)

    print("\nPRINCIPIOS ACTIVOS:")
    for principio in PRINCIPIOS_MUTUALISTAS:
        print(" -", principio)

    print("\nRegistro:", REGISTRO)
    print("Módulo 57 inicializado.")
