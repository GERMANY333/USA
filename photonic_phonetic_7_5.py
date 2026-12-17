"""
PHOTONIC 40x40
MODULO FONETICO 7+5
7 GRUPOS VOCALICOS
5 GRUPOS CONSONANTICOS

Version 1.0
Motor independiente.
Compatible con el motor universal de integracion.
"""

from dataclasses import dataclass
from typing import Dict


@dataclass
class PhoneticGroup:
    identifier: str
    name: str
    elements: tuple
    category: str


class PhotonicPhoneticEngine:

    def __init__(self):

        self.name = "Photonic Phonetic Engine"
        self.version = "1.0"
        self.vocalic_groups = {}
        self.consonantic_groups = {}

        self.initialize_vowels()
        self.initialize_consonants()

    # =========================================
    # 1. SIETE GRUPOS VOCALICOS
    # =========================================

    def initialize_vowels(self):

        definitions = [
            ("V1", "VOCAL_A", ("a", "á")),
            ("V2", "VOCAL_E", ("e", "é")),
            ("V3", "VOCAL_I", ("i", "í")),
            ("V4", "VOCAL_O", ("o", "ó")),
            ("V5", "VOCAL_U", ("u", "ú", "ü")),
            ("V6", "DIPTONGOS", (
                "ai", "ei", "oi", "au", "eu",
                "ia", "ie", "io", "ua", "ue", "uo"
            )),
            ("V7", "HIATOS", (
                "aí", "aú", "ía", "íe", "ío",
                "úa", "úe", "úo"
            ))
        ]

        for identifier, name, elements in definitions:

            self.vocalic_groups[identifier] = PhoneticGroup(
                identifier,
                name,
                elements,
                "vocalic"
            )

    # =========================================
    # 2. CINCO GRUPOS CONSONANTICOS
    # =========================================

    def initialize_consonants(self):

        definitions = [
            ("C1", "OCLUSIVAS", (
                "p", "b", "t", "d", "k", "g"
            )),
            ("C2", "FRICATIVAS", (
                "f", "s", "j", "z"
            )),
            ("C3", "NASALES", (
                "m", "n", "ñ"
            )),
            ("C4", "LATERALES", (
                "l", "ll"
            )),
            ("C5", "VIBRANTES", (
                "r", "rr"
            ))
        ]

        for identifier, name, elements in definitions:

            self.consonantic_groups[identifier] = PhoneticGroup(
                identifier,
                name,
                elements,
                "consonantic"
            )

    # =========================================
    # 3. CLASIFICACION
    # =========================================

    def classify(self, text):

        text = text.lower().strip()

        vowels = []
        consonants = []

        for group in self.vocalic_groups.values():

            for element in group.elements:

                if element in text:
                    vowels.append({
                        "group": group.identifier,
                        "name": group.name,
                        "element": element
                    })

        for group in self.consonantic_groups.values():

            for element in group.elements:

                if element in text:
                    consonants.append({
                        "group": group.identifier,
                        "name": group.name,
                        "element": element
                    })

        return {
            "input": text,
            "vocalic_matches": vowels,
            "consonantic_matches": consonants
        }

    # =========================================
    # 4. INVENTARIO DE GRUPOS
    # =========================================

    def get_inventory(self):

        return {
            "engine": self.name,
            "version": self.version,
            "total_groups": 12,
            "vocalic_groups": {
                key: group.elements
                for key, group in self.vocalic_groups.items()
            },
            "consonantic_groups": {
                key: group.elements
                for key, group in self.consonantic_groups.items()
            }
        }

    # =========================================
    # 5. ANALISIS DE PALABRAS
    # =========================================

    def analyze_word(self, word):

        result = self.classify(word)

        return {
            "word": word,
            "vocalic_groups_detected": result[
                "vocalic_matches"
            ],
            "consonantic_groups_detected": result[
                "consonantic_matches"
            ],
            "status": "ANALYZED"
        }

    # =========================================
    # 6. INTERFAZ PARA MOTOR CENTRAL
    # =========================================

    def execute(self, payload=None):

        payload = payload or {}

        operation = payload.get("operation", "inventory")

        if operation == "inventory":
            return self.get_inventory()

        if operation == "classify":
            return self.classify(payload.get("text", ""))

        if operation == "analyze":
            return self.analyze_word(payload.get("word", ""))

        raise ValueError(
            f"Operacion desconocida: {operation}"
        )


# =============================================
# ADAPTADORES DE NIVEL DE MODULO PARA MOTOR UNIVERSAL
# =============================================

_default_engine = PhotonicPhoneticEngine()


def get_inventory():
    return _default_engine.get_inventory()


def classify(text: str = ""):
    return _default_engine.classify(text)


def analyze_word(word: str = ""):
    return _default_engine.analyze_word(word)


def execute(payload=None):
    return _default_engine.execute(payload)


# =============================================
# 7. PRUEBA INDEPENDIENTE
# =============================================

if __name__ == "__main__":

    engine = PhotonicPhoneticEngine()

    print("PHOTONIC PHONETIC ENGINE")
    print("=======================")

    print("\nINVENTARIO:")
    print(engine.get_inventory())

    print("\nPRUEBA:")
    print(engine.analyze_word("fotónica"))

    print("\nTOTAL DE GRUPOS:",
          len(engine.vocalic_groups) +
          len(engine.consonantic_groups))

    print("\nMODULO FONETICO OPERATIVO")
