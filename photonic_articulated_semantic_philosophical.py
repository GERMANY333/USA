"""
PHOTONIC 40x40
MOTOR ARTICULADO DEL SISTEMA SEMANTICO-FILOSOFICO
CORRECCION DE ESTRUCTURA ARTICULATORIA

Distribucion correcta:
7 grupos vocalicos
5 grupos consonanticos
12 grupos en total.

Modulo independiente compatible con el motor central.
"""

from dataclasses import dataclass
import unicodedata


@dataclass
class SemanticConcept:
    word: str
    domain: str
    meaning: str


class PhotonicArticulatedSemanticPhilosophical:

    VERSION = "1.1"

    # ==========================================
    # 1. SIETE GRUPOS VOCALICOS
    # ==========================================

    VOCALIC_GROUPS = {

        "V1": {
            "name": "VOCAL_A",
            "elements": ("a", "á")
        },

        "V2": {
            "name": "VOCAL_E",
            "elements": ("e", "é")
        },

        "V3": {
            "name": "VOCAL_I",
            "elements": ("i", "í")
        },

        "V4": {
            "name": "VOCAL_O",
            "elements": ("o", "ó")
        },

        "V5": {
            "name": "VOCAL_U",
            "elements": ("u", "ú", "ü")
        },

        "V6": {
            "name": "DIPTONGOS",
            "elements": (
                "ai", "ei", "oi", "au", "eu",
                "ia", "ie", "io", "ua", "ue", "uo"
            )
        },

        "V7": {
            "name": "HIATOS",
            "elements": (
                "aí", "aú", "ía", "íe",
                "ío", "úa", "úe", "úo"
            )
        }
    }

    # ==========================================
    # 2. CINCO GRUPOS CONSONANTICOS
    # ==========================================

    CONSONANTIC_GROUPS = {

        "C1": {
            "name": "OCLUSIVAS",
            "elements": ("p", "b", "t", "d", "k", "g")
        },

        "C2": {
            "name": "FRICATIVAS",
            "elements": ("f", "s", "z", "j")
        },

        "C3": {
            "name": "AFRICADAS",
            "elements": ("ch",)
        },

        "C4": {
            "name": "NASALES",
            "elements": ("m", "n", "ñ")
        },

        "C5": {
            "name": "LIQUIDAS",
            "elements": ("l", "ll", "r", "rr")
        }
    }

    # ==========================================
    # 3. INICIALIZACION
    # ==========================================

    def __init__(self):

        self.name = (
            "Motor Articulado del Sistema "
            "Semantico-Filosofico"
        )

        self.version = self.VERSION
        self.max_vowels = 7
        self.max_consonants = 5

        self.vocalic_groups = dict(self.VOCALIC_GROUPS)
        self.consonantic_groups = dict(
            self.CONSONANTIC_GROUPS
        )

        self.lexicon = {
            "VIDA": SemanticConcept("VIDA", "existence", "Existencia y desarrollo continuo de un ser"),
            "SER": SemanticConcept("SER", "existence", "Identidad fundamental y presencia"),
            "TIEMPO": SemanticConcept("TIEMPO", "time", "Duracion, secuencia y transformacion"),
            "CAMBIO": SemanticConcept("CAMBIO", "time", "Transicion de un estado a otro"),
            "LUZ": SemanticConcept("LUZ", "energy", "Iluminacion, radiacion y claridad cognitiva"),
            "ENERGIA": SemanticConcept("ENERGIA", "energy", "Capacidad de producir transformaciones"),
            "MENTE": SemanticConcept("MENTE", "knowledge", "Pensamiento, percepcion y procesamiento"),
            "IDEA": SemanticConcept("IDEA", "knowledge", "Representacion conceptual estructurada"),
            "VERDAD": SemanticConcept("VERDAD", "knowledge", "Concordancia verificable con los hechos"),
            "AMOR": SemanticConcept("AMOR", "relation", "Vinculo afectivo, cuidado y reciprocidad"),
            "PAZ": SemanticConcept("PAZ", "relation", "Estado de armonia y ausencia de conflicto"),
            "ORDEN": SemanticConcept("ORDEN", "structure", "Organizacion coherente de elementos"),
            "CAOS": SemanticConcept("CAOS", "structure", "Estado dinamico sin orden aparente"),
            "EQUILIBRIO": SemanticConcept("EQUILIBRIO", "structure", "Estabilidad entre fuerzas opuestas"),
            "MATERIA": SemanticConcept("MATERIA", "nature", "Realidad fisica observable"),
            "UNIVERSO": SemanticConcept("UNIVERSO", "nature", "Totalidad de la realidad fisica"),
            "FOTONICA": SemanticConcept("FOTONICA", "resonance", "Ciencia de la modulacion coherente de la luz"),
            "RESONANCIA": SemanticConcept("RESONANCIA", "resonance", "Acoplamiento armonico entre frecuencias"),
            "ARMONIA": SemanticConcept("ARMONIA", "resonance", "Proporcion equilibrada entre partes"),
            "ETICA": SemanticConcept("ETICA", "ethics", "Criterio de responsabilidad y limite autonomo")
        }

        self.philosophical_principles = {
            "existence": "La existencia constituye el punto de partida ontologico de toda observacion.",
            "time": "El tiempo introduce duracion, memoria y transformacion irreversible.",
            "energy": "La energia articula la capacidad real de cambio en el sistema.",
            "knowledge": "El conocimiento permite interpretar la realidad mediante evidencia y estructura.",
            "relation": "Las relaciones vinculan los elementos aislados en una comunidad coherente.",
            "structure": "El orden y el equilibrio hacen inteligible la complejidad sin anular el dinamismo.",
            "nature": "La naturaleza provee el marco fisico compartido donde emerge la experiencia.",
            "resonance": "La resonancia conecta la articulacion del sonido y la luz con el significado.",
            "ethics": "La etica orienta la accion responsable y fija limites prudentes a la autonomia."
        }

        self.status = "INITIALIZED"

        self.validate_structure()

    # ==========================================
    # 4. VALIDACION ESTRUCTURAL
    # ==========================================

    def validate_structure(self):

        vocalic_count = len(self.vocalic_groups)
        consonantic_count = len(self.consonantic_groups)

        valid = (
            vocalic_count == 7
            and consonantic_count == 5
            and vocalic_count + consonantic_count == 12
        )

        self.status = (
            "STRUCTURE_VALID"
            if valid else "STRUCTURE_ERROR"
        )

        if not valid:
            raise ValueError(
                "Distribucion articulatoria incorrecta"
            )

        return {
            "valid": True,
            "vocalic_groups": vocalic_count,
            "consonantic_groups": consonantic_count,
            "total_groups": vocalic_count + consonantic_count,
            "status": self.status
        }

    # ==========================================
    # 5. INVENTARIO GENERAL
    # ==========================================

    def get_inventory(self):

        return {
            "module": self.name,
            "version": self.version,
            "vocalic_groups": self.vocalic_groups,
            "consonantic_groups": self.consonantic_groups,
            "validation": self.validate_structure()
        }

    # ==========================================
    # 5B. ARTICULACION, SEMANTICA Y FILOSOFIA (7V x 5C)
    # ==========================================

    def normalize_upper(self, text):
        cleaned = str(text or "").upper().strip()
        decomposed = unicodedata.normalize("NFD", cleaned)
        return "".join(c for c in decomposed if unicodedata.category(c) != "Mn")

    def articulate_word(self, word):
        raw_lower = str(word or "").lower().strip()
        norm_upper = self.normalize_upper(word)

        vocal_clusters = []
        consonant_clusters = []
        current_consonant = ""
        vowel_chars = set("AEIOU")

        for ch in norm_upper:
            if not ch.isalpha():
                continue
            if ch in vowel_chars:
                if current_consonant:
                    consonant_clusters.append(current_consonant)
                    current_consonant = ""
                vocal_clusters.append(ch)
            else:
                current_consonant += ch

        if current_consonant:
            consonant_clusters.append(current_consonant)

        vocalic_matches = []
        for group_id, group_data in self.vocalic_groups.items():
            for el in group_data["elements"]:
                if el in raw_lower:
                    vocalic_matches.append({
                        "group": group_id,
                        "name": group_data["name"],
                        "element": el
                    })

        consonantic_matches = []
        for group_id, group_data in self.consonantic_groups.items():
            for el in group_data["elements"]:
                if el in raw_lower:
                    consonantic_matches.append({
                        "group": group_id,
                        "name": group_data["name"],
                        "element": el
                    })

        within_7x5 = (
            len(vocal_clusters) <= self.max_vowels
            and len(consonant_clusters) <= self.max_consonants
        )

        return {
            "word": word,
            "normalized": norm_upper,
            "vowel_nuclei": vocal_clusters,
            "consonant_clusters": consonant_clusters,
            "vowel_count": len(vocal_clusters),
            "consonant_count": len(consonant_clusters),
            "within_7x5_bounds": within_7x5,
            "phonetic_7_5": {
                "vocalic_matches": vocalic_matches,
                "consonantic_matches": consonantic_matches
            }
        }

    def analyze_semantics(self, words):
        recognized = []
        unrecognized = []
        domains = {}

        for word in words:
            norm = self.normalize_upper(word)
            if not norm:
                continue
            if norm in self.lexicon:
                entry = self.lexicon[norm]
                recognized.append({
                    "word": norm,
                    "domain": entry.domain,
                    "meaning": entry.meaning
                })
                if entry.domain not in domains:
                    domains[entry.domain] = []
                domains[entry.domain].append({
                    "word": norm,
                    "meaning": entry.meaning
                })
            else:
                unrecognized.append(norm)

        return {
            "recognized_words": recognized,
            "unrecognized_words": unrecognized,
            "semantic_domains": domains,
            "domains_detected": sorted(domains.keys())
        }

    def synthesize_philosophy(self, words):
        semantics = self.analyze_semantics(words)
        domains_detected = semantics["domains_detected"]

        propositions = [
            self.philosophical_principles[domain]
            for domain in domains_detected
            if domain in self.philosophical_principles
        ]

        if not propositions:
            synthesis_text = (
                "No se detectaron conceptos semanticos reconocidos para articular una sintesis filosofica."
            )
        else:
            synthesis_text = " ".join(propositions)

        return {
            "domains_detected": domains_detected,
            "propositions": propositions,
            "synthesis": synthesis_text
        }

    def process(self, input_data):
        if isinstance(input_data, str):
            words = [w.strip(".,;:!?()[]{}\"'") for w in input_data.split() if w.strip()]
        elif isinstance(input_data, list):
            words = [str(w).strip() for w in input_data if str(w).strip()]
        else:
            words = []

        articulated = [self.articulate_word(w) for w in words]
        semantics = self.analyze_semantics(words)
        philosophy = self.synthesize_philosophy(words)

        return {
            "module": self.name,
            "version": self.version,
            "validation": self.validate_structure(),
            "total_words": len(words),
            "articulated_analysis": articulated,
            "semantic_analysis": semantics,
            "philosophical_synthesis": philosophy,
            "status": "PROCESSED"
        }

    # ==========================================
    # 6. INTERFAZ DEL MOTOR CENTRAL
    # ==========================================

    def execute(self, payload=None):

        payload = payload or {}

        operation = payload.get(
            "operation", "validate"
        )

        if operation == "validate":
            return self.validate_structure()

        if operation == "inventory":
            return self.get_inventory()

        if operation == "status":
            return {
                "module": self.name,
                "version": self.version,
                "status": self.status
            }

        if operation == "articulate":
            return self.articulate_word(str(payload.get("word", "")))

        if operation == "semantics":
            raw_words = payload.get("words", payload.get("text", ""))
            words = [w for w in raw_words.split() if w.strip()] if isinstance(raw_words, str) else list(raw_words)
            return self.analyze_semantics(words)

        if operation == "synthesize":
            raw_words = payload.get("words", payload.get("text", ""))
            words = [w for w in raw_words.split() if w.strip()] if isinstance(raw_words, str) else list(raw_words)
            return self.synthesize_philosophy(words)

        if operation == "process":
            return self.process(payload.get("words", payload.get("text", "")))

        raise ValueError(
            f"Operacion no reconocida: {operation}"
        )


# ==============================================
# ADAPTADORES DE NIVEL DE MODULO PARA MOTOR UNIVERSAL
# ==============================================

_default_engine = PhotonicArticulatedSemanticPhilosophical()


def validate_structure():
    return _default_engine.validate_structure()


def get_inventory():
    return _default_engine.get_inventory()


def get_status():
    return _default_engine.execute({"operation": "status"})


def articulate_word(word: str = ""):
    return _default_engine.articulate_word(word)


def analyze_semantics(words=None):
    if isinstance(words, str):
        words = [w for w in words.split() if w.strip()]
    return _default_engine.analyze_semantics(words or [])


def synthesize_philosophy(words=None):
    if isinstance(words, str):
        words = [w for w in words.split() if w.strip()]
    return _default_engine.synthesize_philosophy(words or [])


def process(text_or_words=""):
    return _default_engine.process(text_or_words)


def execute(payload=None):
    return _default_engine.execute(payload)


# ==============================================
# 7. PRUEBA DEL MODULO
# ==============================================

if __name__ == "__main__":

    engine = PhotonicArticulatedSemanticPhilosophical()

    print("PHOTONIC 40x40")
    print("MOTOR ARTICULADO SEMANTICO-FILOSOFICO")

    print("\nVALIDACION:")
    print(engine.validate_structure())

    print("\nINVENTARIO:")
    print(engine.get_inventory())

    print("\nRESULTADO FINAL:")
    print("7 GRUPOS VOCALICOS")
    print("5 GRUPOS CONSONANTICOS")
    print("12 GRUPOS TOTALES")
    print("MODULO VALIDADO")
