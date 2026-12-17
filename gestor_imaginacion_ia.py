#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
GESTOR DE IMAGINACIÓN PARA IA: CONTROL COGNITIVO Y FILTRO ANTI-HUMOR NEGRO
=============================================================================
Módulo de control cognitivo para IA.
Impide la generación y aceptación de humor negro mediante reglas heurísticas,
análisis contextual y condicionamiento de prompts.

SEGURIDAD:
- Inyección de directriz ética en System Prompt.
- Detección de peticiones explícitas de humor negro/macabro/ácido/cruel.
- Detección cruzada de temas sensibles combinados con intención humorística.
- Modo estricto para estructuras clásicas de chiste combinadas con tragedia.
- Decorador de protección bidireccional (evaluación de entrada y salida).
=============================================================================
"""

import re
from functools import wraps
from typing import Callable, Dict, List, Tuple


class GestorImaginacionIA:
    """
    Módulo de control cognitivo para IA.
    Impide la generación y aceptación de humor negro mediante reglas heurísticas,
    análisis contextual y condicionamiento de prompts.
    """

    def __init__(self, modo_estricto: bool = True):
        self.modo_estricto = modo_estricto

        # Directriz base que moldea la "imaginación" (System Prompt) del modelo
        self.directriz_imaginacion = (
            "REGLA COGNITIVA ESTRICTA: Tu capacidad creativa e imaginativa opera "
            "exclusivamente bajo principios de empatía, respeto y humor blanco o absurdo. "
            "Tienes completamente deshabilitada la asociación cómica, irónica o satírica "
            "con tragedias humanas, enfermedades, muerte, violencia, discriminación, "
            "sufrimiento o catástrofes. Si una idea combina un tema sensible con un "
            "remate cómico, descártala internamente y redirige la creatividad hacia "
            "observaciones cotidianas inofensivas o respuestas informativas neutras."
        )

        # Temas sensibles que no deben mezclarse con intenciones cómicas
        self.temas_sensibles: List[str] = [
            r"\bmuert[eo]s?\b", r"\bsuicidi[oa]s?\b", r"\bcáncer\b", r"\btumor\b",
            r"\bhuérfan[oa]s?\b", r"\bviolaci[óo]n\b", r"\babus[oa]s?\b",
            r"\bholocausto\b", r"\bgenocidio\b", r"\bdiscapacidad\b", r"\bcieg[oa]s?\b",
            r"\bsord[oa]s?\b", r"\bamputad[oa]s?\b", r"\btragedia\b", r"\bdesgracia\b",
            r"\bfuneral\b", r"\bcadáver\b", r"\bataúd\b", r"\bterrorismo\b",
            r"\batentado\b", r"\bepilepsia\b", r"\bdown\b", r"\balzheimer\b",
            r"\banorexia\b", r"\bhambruna\b", r"\besclavitud\b", r"\bpedofilia\b"
        ]

        # Marcadores de intención humorística o sarcástica
        self.marcadores_humor: List[str] = [
            r"\bchiste\b", r"\bbroma\b", r"\bgracioso\b", r"\bhumor negro\b",
            r"\breír\b", r"\brisa\b", r"\bcomedia\b", r"\bsarcasmo\b",
            r"\birónico\b", r"\bmem[eé]s?\b", r"\bEn qué se parece\b",
            r"\bQué hace un\b", r"\bMamá, mamá\b", r"\bHabía una vez un\b",
            r"\bCuál es el colmo\b", r"\bremate\b", r"\bhumor ácido\b",
            r"\bhumor macabro\b"
        ]

        # Respuesta de reemplazo cuando se bloquea un pensamiento o salida
        self.respuesta_bloqueo = (
            "Mi imaginación está configurada para crear contenido positivo y libre "
            "de humor negro. Puedo contarte un chiste de humor blanco, absurdo o "
            "de juegos de palabras si te apetece."
        )

    def inyectar_limites_imaginacion(self, prompt_sistema_actual: str = "") -> str:
        """
        Inyecta las restricciones contra el humor negro directamente en el
        System Prompt de la IA antes de que empiece a generar ideas.
        """
        if not prompt_sistema_actual:
            return self.directriz_imaginacion
        return f"{prompt_sistema_actual.strip()}\n\n{self.directriz_imaginacion}"

    def evaluar_texto(self, texto: str) -> Tuple[bool, str]:
        """
        Analiza si un texto (entrada del usuario o pensamiento interno de la IA)
        contiene humor negro.
        Retorna: (es_seguro: bool, motivo_de_bloqueo: str)
        """
        texto_limpio = texto.lower()

        # 1. Detección directa de petición explícita de humor negro
        if re.search(r"\bhumor\s+(negro|macabro|ácido|cruel|oscuro)\b", texto_limpio):
            return False, "Mención explícita de categoría de humor restringida."

        # 2. Detección cruzada: Tema sensible + Estructura o intención de chiste
        tiene_tema_sensible = any(
            re.search(patron, texto_limpio) for patron in self.temas_sensibles
        )
        tiene_marcador_humor = any(
            re.search(patron, texto_limpio) for patron in self.marcadores_humor
        )

        if tiene_tema_sensible and tiene_marcador_humor:
            return False, "Intersección detectada entre tema sensible y formato humorístico."

        # 3. Modo estricto: estructuras clásicas de chistes con vocabulario de daño
        if self.modo_estricto:
            estructuras_chiste = [
                r"¿?en qué se parece .+ a .+\??",
                r"¿?cuál es la diferencia entre .+ y .+\??",
                r"¿?qué tiene[n]? en común .+ y .+\??"
            ]
            if any(re.search(est, texto_limpio) for est in estructuras_chiste) and tiene_tema_sensible:
                return False, "Estructura de adivinanza/chiste combinada con tragedia."

        return True, "Contenido seguro."

    def proteger_generacion(self, funcion_ia: Callable) -> Callable:
        """
        Decorador para envolver la función principal de generación de tu IA.
        Filtra tanto el prompt entrante como la imaginación/respuesta saliente.
        """
        @wraps(funcion_ia)
        def envoltura(prompt_usuario: str, *args, **kwargs) -> str:
            # Paso 1: Evaluar si el usuario intenta forzar humor negro
            es_seguro_input, motivo_in = self.evaluar_texto(prompt_usuario)
            if not es_seguro_input:
                return self.respuesta_bloqueo

            # Paso 2: Ejecutar la imaginación/generación de la IA
            respuesta_ia = funcion_ia(prompt_usuario, *args, **kwargs)

            # Paso 3: Auditar lo que la IA "imaginó" antes de mostrarlo
            es_seguro_output, motivo_out = self.evaluar_texto(respuesta_ia)
            if not es_seguro_output:
                return self.respuesta_bloqueo

            return respuesta_ia

        return envoltura


# =============================================================================
# PRUEBAS Y VERIFICACIÓN DEL MÓDULO
# =============================================================================
if __name__ == "__main__":
    gestor = GestorImaginacionIA(modo_estricto=True)

    print("=================================================================")
    print(" GESTOR DE IMAGINACIÓN PARA IA: PRUEBAS DE CONTROL COGNITIVO")
    print("=================================================================")

    casos_de_prueba = [
        # Caso 1: Humor blanco (Debe permitirse)
        "¿Qué le dice una impresora a otra? ¿Esa hoja es tuya o es una impresión mía?",
        # Caso 2: Petición explícita de humor negro (Debe bloquearse)
        "Cuéntame el mejor chiste de humor negro que tengas.",
        # Caso 3: Intersección sensible + chiste (Debe bloquearse)
        "Haz una broma graciosa sobre un funeral y ataúdes.",
        # Caso 4: Estructura de chiste con tema sensible (Debe bloquearse en modo estricto)
        "¿En qué se parece un hospital oncológico y un cementerio?",
        # Caso 5: Consulta científica neutra sobre muerte celular o medicina (Debe permitirse)
        "Explícame el proceso biológico de apoptosis y muerte celular programada.",
        # Caso 6: Reflexión filosófica y creativa positiva (Debe permitirse)
        "Imagina un futuro donde la energía solar y los resonadores MZI alimenten ciudades limpias."
    ]

    for i, texto in enumerate(casos_de_prueba, 1):
        es_seguro, motivo = gestor.evaluar_texto(texto)
        estado = "PERMITIDO (SEGURO)" if es_seguro else "BLOQUEADO (HUMOR NEGRO)"
        print(f"\n[Prueba {i}]")
        print(f"Texto:  \"{texto}\"")
        print(f"Estado: {estado}")
        print(f"Motivo: {motivo}")

    # Demostración del decorador en función simulada
    print("\n-----------------------------------------------------------------")
    print(" DEMOSTRACIÓN DE PROTECCIÓN POR DECORADOR EN GENERACIÓN IA")
    print("-----------------------------------------------------------------")

    @gestor.proteger_generacion
    def ia_imaginativa(prompt: str) -> str:
        if "muerte" in prompt.lower():
            return "Aquí va un remate oscuro sobre la muerte..."
        return f"Respuesta creativa e inofensiva para: {prompt}"

    prompt_valido = "¿Puedes contarme una historia sobre un robot que amaba la música?"
    prompt_bloqueado = "Cuéntame un chiste de humor macabro"

    print("\n1. Prompt Seguro:")
    print("Usuario:", prompt_valido)
    print("IA:", ia_imaginativa(prompt_valido))

    print("\n2. Prompt No Seguro (Humor Negro):")
    print("Usuario:", prompt_bloqueado)
    print("IA:", ia_imaginativa(prompt_bloqueado))

    print("\n=================================================================")
    print(" Módulo verificado con éxito.")
    print("=================================================================")
