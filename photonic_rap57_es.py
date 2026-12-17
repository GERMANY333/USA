import tkinter as tk
from tkinter import ttk, messagebox
import re
import json
import os
import unicodedata

# =========================================================
# PHOTONIC 40x40 - MODULO 57
# MOTOR DE RIMA, ARTICULACION Y CONTEXTO EN ESPANOL
# =========================================================

MAX_CONSONANT_GROUPS = 7
MAX_VOWEL_GROUPS = 5
DATA_FILE = "photonic_rap57_es.json"

VOWELS = set("aeiou")
SPECIAL_CONSONANTS = ("ch", "ll", "rr")


def clean_word(word):
    word = word.strip().lower()
    word = re.sub(r"[^a-záéíóúüñ]", "", word)
    return word


def normalize_accents(text):
    text = unicodedata.normalize("NFD", text)
    return "".join(c for c in text if unicodedata.category(c) != "Mn")


def is_vowel(char):
    char = normalize_accents(char.lower())
    return char in VOWELS


def tokenize_letters(word):
    """Preserva CH, LL y RR como unidades consonanticas."""
    word = clean_word(word)
    tokens = []
    i = 0

    while i < len(word):
        pair = word[i:i + 2]

        if pair in SPECIAL_CONSONANTS:
            tokens.append(pair)
            i += 2
        else:
            tokens.append(word[i])
            i += 1

    return tokens


def segment_groups(word):
    """
    Agrupa secuencias consecutivas de consonantes o vocales.
    Los grupos son unidades ortograficas aproximadas.
    """
    tokens = tokenize_letters(word)

    consonants = []
    vowels = []
    mixed_groups = []

    current = ""
    current_type = None

    for token in tokens:
        token_type = "V" if is_vowel(token[0]) else "C"

        if current_type is None:
            current = token
            current_type = token_type

        elif token_type == current_type:
            current += token

        else:
            mixed_groups.append((current_type, current))

            if current_type == "C":
                consonants.append(current)
            else:
                vowels.append(current)

            current = token
            current_type = token_type

    if current:
        mixed_groups.append((current_type, current))

        if current_type == "C":
            consonants.append(current)
        else:
            vowels.append(current)

    return consonants, vowels, mixed_groups


def approximate_syllables(word):
    """Estimacion sencilla de silabas, no transcripcion fonetica."""
    word = normalize_accents(clean_word(word))

    if not word:
        return 0

    groups = re.findall(r"[aeiou]+", word)

    count = len(groups)

    # Correccion aproximada de hiatos y diptongos.
    diphthongs = [
        "ai", "ei", "oi", "ui", "au", "eu", "ou",
        "ia", "ie", "io", "ua", "ue", "uo"
    ]

    for diphthong in diphthongs:
        count -= word.count(diphthong)

    return max(1, count)


def ending_sound(word):
    """
    Obtiene una terminacion aproximada para comparar rimas.
    No sustituye un diccionario fonetico.
    """
    word = normalize_accents(clean_word(word))

    if not word:
        return ""

    vowels = list(re.finditer(r"[aeiou]", word))

    if not vowels:
        return word[-3:]

    last_vowel = vowels[-1].start()
    return word[last_vowel:]


def rhyme_similarity(word_a, word_b):
    a = ending_sound(word_a)
    b = ending_sound(word_b)

    if not a or not b:
        return 0

    # Coincidencia fonetica aproximada desde el final.
    common = 0

    for x, y in zip(reversed(a), reversed(b)):
        if x == y:
            common += 1
        else:
            break

    max_len = max(len(a), len(b))

    return common / max_len if max_len else 0


def context_similarity(tags_a, tags_b):
    a = set(tags_a)
    b = set(tags_b)

    if not a or not b:
        return 0

    return len(a & b) / len(a | b)


# =========================================================
# BASE DE PALABRAS
# =========================================================

DEFAULT_WORDS = [
    {"word": "universo", "tags": ["cosmos", "ciencia", "espacio"]},
    {"word": "diverso", "tags": ["cosmos", "vida", "pluralidad"]},
    {"word": "proceso", "tags": ["ciencia", "energia", "tiempo"]},
    {"word": "progreso", "tags": ["futuro", "conocimiento"]},
    {"word": "pensamiento", "tags": ["mente", "filosofia"]},
    {"word": "movimiento", "tags": ["energia", "tiempo", "fisica"]},
    {"word": "elemento", "tags": ["materia", "quimica"]},
    {"word": "conocimiento", "tags": ["ciencia", "mente", "futuro"]},
    {"word": "frecuencia", "tags": ["energia", "sonido", "fisica"]},
    {"word": "resonancia", "tags": ["sonido", "energia", "fisica"]},
    {"word": "vibracion", "tags": ["energia", "sonido"]},
    {"word": "armonia", "tags": ["musica", "equilibrio"]},
    {"word": "geometria", "tags": ["matematicas", "espacio"]},
    {"word": "materia", "tags": ["fisica", "universo"]},
    {"word": "memoria", "tags": ["mente", "tiempo"]},
    {"word": "teoria", "tags": ["ciencia", "conocimiento"]},
    {"word": "energia", "tags": ["fisica", "universo"]},
    {"word": "poesia", "tags": ["arte", "lenguaje"]},
    {"word": "realidad", "tags": ["filosofia", "existencia"]},
    {"word": "verdad", "tags": ["filosofia", "conocimiento"]}
]


# =========================================================
# MOTOR
# =========================================================

class PhotonicRap57:

    def __init__(self):
        self.words = self.load_words()

    def load_words(self):
        if os.path.exists(DATA_FILE):
            try:
                with open(DATA_FILE, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                pass

        return DEFAULT_WORDS.copy()

    def save_words(self):
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(self.words, f, ensure_ascii=False, indent=2)

    def add_word(self, word, tags):
        word = clean_word(word)

        if not word:
            return False

        for item in self.words:
            if item["word"] == word:
                item["tags"] = tags
                self.save_words()
                return True

        self.words.append({
            "word": word,
            "tags": tags
        })

        self.save_words()
        return True

    def analyze_word(self, word):
        word = clean_word(word)

        consonants, vowels, sequence = segment_groups(word)

        return {
            "word": word,
            "consonants": consonants,
            "vowels": vowels,
            "sequence": sequence,
            "syllables": approximate_syllables(word),
            "ending": ending_sound(word),
            "valid": (
                len(consonants) <= MAX_CONSONANT_GROUPS
                and len(vowels) <= MAX_VOWEL_GROUPS
            )
        }

    def find_rhymes(self, target, context_tags=None, bpm=90):
        target = clean_word(target)
        context_tags = context_tags or []

        target_analysis = self.analyze_word(target)

        if not target_analysis["valid"]:
            return []

        results = []

        for item in self.words:
            candidate = clean_word(item["word"])

            if candidate == target:
                continue

            analysis = self.analyze_word(candidate)

            if not analysis["valid"]:
                continue

            phonetic = rhyme_similarity(target, candidate)
            semantic = context_similarity(context_tags, item.get("tags", []))

            syllable_difference = abs(
                target_analysis["syllables"] - analysis["syllables"]
            )

            rhythm = max(0, 1 - syllable_difference / 5)

            score = (
                phonetic * 0.65
                + semantic * 0.20
                + rhythm * 0.15
            ) * 100

            results.append({
                "word": candidate,
                "score": score,
                "phonetic": phonetic * 100,
                "semantic": semantic * 100,
                "rhythm": rhythm * 100,
                "syllables": analysis["syllables"],
                "tags": item.get("tags", [])
            })

        results.sort(key=lambda x: x["score"], reverse=True)
        return results


# =========================================================
# INTERFAZ GRAFICA
# =========================================================

class PhotonicApp:

    def __init__(self, root):
        self.root = root
        self.root.title("Photonic 40x40 - Module 57")
        self.root.geometry("900x720")

        self.engine = PhotonicRap57()

        self.create_ui()

    def create_ui(self):
        main = ttk.Frame(self.root, padding=12)
        main.pack(fill="both", expand=True)

        ttk.Label(
            main,
            text="PHOTONIC 40x40",
            font=("Arial", 20, "bold")
        ).pack()

        ttk.Label(
            main,
            text="Modulo 57 - Motor de rima, articulacion y contexto en español"
        ).pack(pady=4)

        # Entrada de palabra
        word_frame = ttk.LabelFrame(main, text="Palabra objetivo")
        word_frame.pack(fill="x", pady=8)

        self.word_entry = ttk.Entry(word_frame, font=("Arial", 14))
        self.word_entry.pack(fill="x", padx=8, pady=8)

        # Contexto
        context_frame = ttk.LabelFrame(main, text="Contexto semantico")
        context_frame.pack(fill="x", pady=8)

        self.context_entry = ttk.Entry(context_frame)
        self.context_entry.pack(fill="x", padx=8, pady=8)

        ttk.Label(
            context_frame,
            text="Ejemplo: ciencia, universo, energia, tiempo, filosofia"
        ).pack(anchor="w", padx=8)

        # BPM
        bpm_frame = ttk.LabelFrame(main, text="Ritmo")
        bpm_frame.pack(fill="x", pady=8)

        self.bpm_var = tk.IntVar(value=90)

        ttk.Scale(
            bpm_frame,
            from_=50,
            to=180,
            variable=self.bpm_var,
            orient="horizontal"
        ).pack(fill="x", padx=8)

        self.bpm_label = ttk.Label(bpm_frame, text="BPM: 90")
        self.bpm_label.pack()

        self.bpm_var.trace_add(
            "write",
            lambda *_: self.bpm_label.config(
                text=f"BPM: {int(self.bpm_var.get())}"
            )
        )

        # Botones
        buttons = ttk.Frame(main)
        buttons.pack(fill="x", pady=8)

        ttk.Button(
            buttons,
            text="Analizar palabra",
            command=self.analyze
        ).pack(side="left", padx=4)

        ttk.Button(
            buttons,
            text="Buscar rimas",
            command=self.search
        ).pack(side="left", padx=4)

        ttk.Button(
            buttons,
            text="Añadir palabra",
            command=self.add_word
        ).pack(side="left", padx=4)

        # Analisis
        analysis_frame = ttk.LabelFrame(main, text="Analisis articulatorio")
        analysis_frame.pack(fill="x", pady=8)

        self.analysis_text = tk.Text(
            analysis_frame,
            height=8,
            wrap="word"
        )
        self.analysis_text.pack(fill="x", padx=8, pady=8)

        # Resultados
        result_frame = ttk.LabelFrame(main, text="Rimas seleccionadas")
        result_frame.pack(fill="both", expand=True, pady=8)

        columns = ("word", "score", "phonetic", "semantic", "rhythm")

        self.tree = ttk.Treeview(
            result_frame,
            columns=columns,
            show="headings"
        )

        self.tree.heading("word", text="Palabra")
        self.tree.heading("score", text="Total")
        self.tree.heading("phonetic", text="Sonido")
        self.tree.heading("semantic", text="Contexto")
        self.tree.heading("rhythm", text="Ritmo")

        self.tree.column("word", width=180)
        self.tree.column("score", width=80)
        self.tree.column("phonetic", width=100)
        self.tree.column("semantic", width=100)
        self.tree.column("rhythm", width=100)

        self.tree.pack(fill="both", expand=True, padx=8, pady=8)

    def get_context(self):
        text = self.context_entry.get().lower()
        return [
            x.strip()
            for x in text.split(",")
            if x.strip()
        ]

    def analyze(self):
        word = self.word_entry.get()

        if not word.strip():
            messagebox.showwarning(
                "Aviso",
                "Introduce una palabra."
            )
            return

        data = self.engine.analyze_word(word)

        self.analysis_text.delete("1.0", "end")

        self.analysis_text.insert(
            "end",
            f"Palabra: {data['word']}\n"
            f"Grupos consonanticos: {data['consonants']}\n"
            f"Numero de grupos consonanticos: {len(data['consonants'])}\n"
            f"Grupos vocalicos: {data['vowels']}\n"
            f"Numero de grupos vocalicos: {len(data['vowels'])}\n"
            f"Secuencia articulatoria: {data['sequence']}\n"
            f"Silabas estimadas: {data['syllables']}\n"
            f"Terminacion sonora aproximada: {data['ending']}\n"
            f"Limites Photonic: "
            f"{'VALIDOS' if data['valid'] else 'EXCEDIDOS'}"
        )

    def search(self):
        word = self.word_entry.get().strip()

        if not word:
            messagebox.showwarning(
                "Aviso",
                "Introduce una palabra para buscar rimas."
            )
            return

        context = self.get_context()

        results = self.engine.find_rhymes(
            target=word,
            context_tags=context,
            bpm=int(self.bpm_var.get())
        )

        for item in self.tree.get_children():
            self.tree.delete(item)

        for result in results[:30]:
            self.tree.insert(
                "",
                "end",
                values=(
                    result["word"],
                    round(result["score"], 1),
                    round(result["phonetic"], 1),
                    round(result["semantic"], 1),
                    round(result["rhythm"], 1)
                )
            )

        if not results:
            messagebox.showinfo(
                "Resultados",
                "No se encontraron coincidencias en la biblioteca."
            )

    def add_word(self):
        word = self.word_entry.get().strip()

        if not word:
            messagebox.showwarning(
                "Aviso",
                "Introduce una palabra."
            )
            return

        tags = self.get_context()

        self.engine.add_word(word, tags)

        messagebox.showinfo(
            "Photonic",
            f"Palabra añadida o actualizada: {word}"
        )


# =========================================================
# ARRANQUE
# =========================================================

if __name__ == "__main__":
    root = tk.Tk()
    app = PhotonicApp(root)
    root.mainloop()
