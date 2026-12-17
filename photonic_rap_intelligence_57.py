# ============================================================
# PHOTONIC 40x40
# MODULE 57 - RAP INTELLIGENCE
# Flexible phonetic groups / Intelligent rhyme search
# ============================================================
# Python 3
# Dependencies: Standard library only (Tkinter)
# ============================================================

import tkinter as tk
from tkinter import ttk, messagebox
import re
import unicodedata
import json
import os

MAX_CONSONANT_GROUPS = 7
MAX_VOWEL_GROUPS = 5

VOWELS = "aeiou"

# ------------------------------------------------------------
# PHONETIC UTILITIES
# ------------------------------------------------------------

def normalize_word(word):
    word = word.lower().strip()
    word = word.replace("ü", "u")
    return "".join(
        c for c in word
        if c.isalpha()
    )

def is_vowel(char):
    base = unicodedata.normalize(
        "NFD", char
    )
    base = "".join(
        c for c in base
        if unicodedata.category(c) != "Mn"
    )
    return base in VOWELS

def split_phonetic_groups(word):
    """
    Groups consecutive consonants and consecutive vowels.

    Example:
        magnetofono -> M / A / GN / E / T / O / F / O / N / O

    Adjacent consonants belong to one group.
    Adjacent vowels belong to one group.

    This is a graphemic approximation, not a phonetic
    dictionary or an IPA transcription.
    """
    word = normalize_word(word)

    groups = []
    current = ""
    current_type = None

    for char in word:
        char_type = "V" if is_vowel(char) else "C"

        if current_type is None:
            current = char
            current_type = char_type

        elif char_type == current_type:
            current += char

        else:
            groups.append({
                "type": current_type,
                "group": current.upper()
            })
            current = char
            current_type = char_type

    if current:
        groups.append({
            "type": current_type,
            "group": current.upper()
        })

    consonants = [
        g["group"] for g in groups
        if g["type"] == "C"
    ]

    vowels = [
        g["group"] for g in groups
        if g["type"] == "V"
    ]

    return {
        "word": word,
        "groups": groups,
        "consonants": consonants,
        "vowels": vowels,
        "consonant_count": len(consonants),
        "vowel_count": len(vowels),
        "valid": (
            len(consonants) <= MAX_CONSONANT_GROUPS
            and len(vowels) <= MAX_VOWEL_GROUPS
        )
    }

# ------------------------------------------------------------
# PHONETIC RHYME SCORING
# ------------------------------------------------------------

def similarity(a, b):
    """
    Similarity between two groups.
    Exact match = 1.0
    Similar characters = partial score.
    """
    if a == b:
        return 1.0

    if not a or not b:
        return 0.0

    common = sum(
        1 for char in a
        if char in b
    )

    return common / max(len(a), len(b))

def ending_similarity(a, b):
    """
    Compare group sequences from the end of each word.
    """
    if not a or not b:
        return 0.0

    a = list(reversed(a))
    b = list(reversed(b))

    count = min(len(a), len(b), 4)

    if count == 0:
        return 0.0

    score = 0.0
    weight_total = 0.0

    for i in range(count):
        weight = 1.0 / (i + 1)
        score += similarity(a[i], b[i]) * weight
        weight_total += weight

    return score / weight_total

def rhyme_score(target, candidate):
    """
    Compare:
    - ending vowel groups
    - ending consonant groups
    - complete articulatory structure

    Returns a score from 0 to 100.
    """
    target_data = split_phonetic_groups(target)
    candidate_data = split_phonetic_groups(candidate)

    vowel_score = ending_similarity(
        target_data["vowels"],
        candidate_data["vowels"]
    )

    consonant_score = ending_similarity(
        target_data["consonants"],
        candidate_data["consonants"]
    )

    full_score = ending_similarity(
        [g["group"] for g in target_data["groups"]],
        [g["group"] for g in candidate_data["groups"]]
    )

    score = (
        vowel_score * 50
        + consonant_score * 30
        + full_score * 20
    )

    return round(score, 2)

# ------------------------------------------------------------
# SYLLABLE ESTIMATION
# Approximate. No phonetic dictionary.
# ------------------------------------------------------------

def estimate_syllables(word):
    word = normalize_word(word)

    if not word:
        return 0

    count = len(
        re.findall(r"[aeiouy]+", word)
    )

    if word.endswith("e") and count > 1:
        count -= 1

    return max(1, count)

# ------------------------------------------------------------
# WORD LIBRARY
# Tags help the contextual selection.
# The user can add more vocabulary.
# ------------------------------------------------------------

DEFAULT_WORDS = {
    "night": ["darkness", "time", "dream"],
    "light": ["hope", "vision", "clarity"],
    "mind": ["thought", "reason", "consciousness"],
    "time": ["clock", "life", "change"],
    "life": ["existence", "growth", "human"],
    "dream": ["future", "hope", "vision"],
    "fire": ["energy", "passion", "power"],
    "heart": ["emotion", "love", "human"],
    "sound": ["voice", "music", "wave"],
    "flow": ["music", "movement", "rhythm"],
    "brain": ["thought", "science", "mind"],
    "space": ["universe", "cosmos", "distance"],
    "star": ["space", "light", "universe"],
    "motion": ["movement", "physics", "energy"],
    "vision": ["future", "dream", "light"],
    "reason": ["logic", "mind", "science"],
    "science": ["knowledge", "physics", "truth"],
    "truth": ["reality", "knowledge", "reason"],
    "wave": ["sound", "energy", "physics"],
    "magnet": ["physics", "energy", "force"],
    "energy": ["power", "physics", "motion"],
    "human": ["life", "mind", "emotion"],
    "future": ["time", "technology", "dream"],
    "knowledge": ["science", "truth", "learning"],
    "freedom": ["life", "human", "choice"],
    "peace": ["calm", "human", "balance"],
    "change": ["time", "life", "movement"],
    "power": ["energy", "force", "strength"],
    "memory": ["mind", "time", "experience"],
    "voice": ["sound", "music", "expression"],
    "rhythm": ["music", "movement", "time"],
    "universe": ["space", "cosmos", "science"],
    "cosmos": ["space", "universe", "physics"],
    "reality": ["truth", "science", "existence"],
    "existence": ["life", "reality", "philosophy"]
}

# ------------------------------------------------------------
# MAIN APPLICATION
# ------------------------------------------------------------

class RapIntelligence57:

    def __init__(self, root):
        self.root = root
        self.root.title(
            "Photonic 40x40 - Rap Intelligence 57"
        )
        self.root.geometry("1000x720")

        self.word_database = dict(DEFAULT_WORDS)

        self.build_ui()

    # --------------------------------------------------------
    # INTERFACE
    # --------------------------------------------------------

    def build_ui(self):

        main = ttk.Frame(self.root, padding=12)
        main.pack(fill="both", expand=True)

        ttk.Label(
            main,
            text="PHOTONIC 40x40 | RAP INTELLIGENCE 57",
            font=("Arial", 17, "bold")
        ).pack(anchor="w", pady=(0, 8))

        ttk.Label(
            main,
            text=(
                "Flexible consonant/vowel groups | "
                "Phonetic rhyme | Meaning | BPM"
            )
        ).pack(anchor="w", pady=(0, 12))

        input_frame = ttk.LabelFrame(
            main,
            text="Input"
        )
        input_frame.pack(fill="x", pady=5)

        ttk.Label(
            input_frame,
            text="Target word:"
        ).grid(row=0, column=0, padx=5, pady=5)

        self.word_entry = ttk.Entry(
            input_frame,
            width=28
        )
        self.word_entry.grid(
            row=0, column=1, padx=5, pady=5
        )

        ttk.Label(
            input_frame,
            text="Meaning / context:"
        ).grid(row=1, column=0, padx=5, pady=5)

        self.context_entry = ttk.Entry(
            input_frame,
            width=55
        )
        self.context_entry.grid(
            row=1, column=1, padx=5, pady=5
        )

        ttk.Label(
            input_frame,
            text="BPM:"
        ).grid(row=0, column=2, padx=5)

        self.bpm_entry = ttk.Entry(
            input_frame,
            width=8
        )
        self.bpm_entry.insert(0, "90")
        self.bpm_entry.grid(
            row=0, column=3, padx=5
        )

        ttk.Button(
            input_frame,
            text="Analyze / Find Rhymes",
            command=self.analyze
        ).grid(
            row=1, column=3, padx=8, pady=5
        )

        # Word analysis
        self.analysis_box = ttk.LabelFrame(
            main,
            text="Articulatory analysis (7C / 5V maximum)"
        )
        self.analysis_box.pack(
            fill="x", pady=8
        )

        self.analysis_text = tk.Text(
            self.analysis_box,
            height=5,
            wrap="word"
        )
        self.analysis_text.pack(
            fill="x", padx=5, pady=5
        )

        # Results
        results_frame = ttk.LabelFrame(
            main,
            text="Rhyme candidates"
        )
        results_frame.pack(
            fill="both", expand=True, pady=8
        )

        columns = (
            "word",
            "score",
            "consonants",
            "vowels",
            "syllables",
            "tags"
        )

        self.tree = ttk.Treeview(
            results_frame,
            columns=columns,
            show="headings"
        )

        headings = {
            "word": "Word",
            "score": "Rhyme %",
            "consonants": "C Groups",
            "vowels": "V Groups",
            "syllables": "Syllables",
            "tags": "Context"
        }

        widths = {
            "word": 120,
            "score": 80,
            "consonants": 160,
            "vowels": 120,
            "syllables": 80,
            "tags": 300
        }

        for col in columns:
            self.tree.heading(
                col, text=headings[col]
            )
            self.tree.column(
                col,
                width=widths[col],
                anchor="center"
            )

        self.tree.pack(
            fill="both", expand=True
        )

        # Add vocabulary
        add_frame = ttk.LabelFrame(
            main,
            text="Add vocabulary"
        )
        add_frame.pack(fill="x", pady=5)

        ttk.Label(
            add_frame,
            text="Word:"
        ).grid(row=0, column=0, padx=4)

        self.new_word = ttk.Entry(
            add_frame, width=18
        )
        self.new_word.grid(
            row=0, column=1, padx=4
        )

        ttk.Label(
            add_frame,
            text="Context tags (comma-separated):"
        ).grid(row=0, column=2, padx=4)

        self.new_tags = ttk.Entry(
            add_frame, width=40
        )
        self.new_tags.grid(
            row=0, column=3, padx=4
        )

        ttk.Button(
            add_frame,
            text="Add word",
            command=self.add_word
        ).grid(row=0, column=4, padx=5)

        ttk.Button(
            add_frame,
            text="Save vocabulary",
            command=self.save_database
        ).grid(row=0, column=5, padx=5)

    # --------------------------------------------------------
    # WORD ANALYSIS
    # --------------------------------------------------------

    def analyze(self):

        word = self.word_entry.get().strip()

        if not word:
            messagebox.showwarning(
                "Input",
                "Enter a word first."
            )
            return

        data = split_phonetic_groups(word)

        c_groups = data["consonants"]
        v_groups = data["vowels"]

        status = (
            "VALID"
            if data["valid"]
            else "EXCEEDS 7/5 LIMIT"
        )

        self.analysis_text.delete(
            "1.0", tk.END
        )

        self.analysis_text.insert(
            tk.END,
            f"WORD: {word.upper()}\n"
            f"Consonant groups: {c_groups} "
            f"({len(c_groups)}/7)\n"
            f"Vowel groups: {v_groups} "
            f"({len(v_groups)}/5)\n"
            f"Articulatory status: {status}\n"
            f"Grouped sequence: "
            + " - ".join(
                g["group"]
                for g in data["groups"]
            )
        )

        # Clear previous results
        for item in self.tree.get_children():
            self.tree.delete(item)

        context = self.context_entry.get().lower()

        candidates = []

        for candidate, tags in self.word_database.items():

            if candidate.lower() == word.lower():
                continue

            candidate_data = split_phonetic_groups(
                candidate
            )

            if not candidate_data["valid"]:
                continue

            score = rhyme_score(
                word, candidate
            )

            # Semantic/context score
            tag_text = " ".join(tags).lower()

            context_words = set(
                re.findall(r"[a-z]+", context)
            )

            candidate_tags = set(
                re.findall(r"[a-z]+", tag_text)
            )

            overlap = len(
                context_words & candidate_tags
            )

            semantic_score = min(
                overlap * 12, 30
            )

            final_score = min(
                100,
                score * 0.75 + semantic_score
            )

            candidates.append({
                "word": candidate,
                "score": final_score,
                "data": candidate_data,
                "syllables": estimate_syllables(
                    candidate
                ),
                "tags": ", ".join(tags)
            })

        candidates.sort(
            key=lambda x: x["score"],
            reverse=True
        )

        for item in candidates[:50]:

            data = item["data"]

            self.tree.insert(
                "",
                "end",
                values=(
                    item["word"],
                    round(item["score"], 1),
                    " - ".join(
                        data["consonants"]
                    ),
                    " - ".join(
                        data["vowels"]
                    ),
                    item["syllables"],
                    item["tags"]
                )
            )

        # Timing information
        try:
            bpm = float(
                self.bpm_entry.get()
            )

            if bpm <= 0:
                raise ValueError

            beat = 60.0 / bpm
            bar = beat * 4

            self.analysis_text.insert(
                tk.END,
                f"\n\nBPM: {bpm}"
                f"\nBeat duration: {beat:.4f} s"
                f"\n4/4 bar duration: {bar:.4f} s"
            )

        except ValueError:
            messagebox.showwarning(
                "BPM",
                "Invalid BPM. Use a number greater than zero."
            )

    # --------------------------------------------------------
    # ADD WORDS
    # --------------------------------------------------------

    def add_word(self):

        word = self.new_word.get().strip().lower()

        if not word:
            return

        tags = [
            tag.strip().lower()
            for tag in self.new_tags.get().split(",")
            if tag.strip()
        ]

        self.word_database[word] = tags

        messagebox.showinfo(
            "Vocabulary",
            f"Added: {word}"
        )

        self.new_word.delete(0, tk.END)
        self.new_tags.delete(0, tk.END)

    # --------------------------------------------------------
    # SAVE DATABASE
    # --------------------------------------------------------

    def save_database(self):

        filename = "photonic_rap57_vocabulary.json"

        try:
            with open(
                filename,
                "w",
                encoding="utf-8"
            ) as file:
                json.dump(
                    self.word_database,
                    file,
                    indent=4,
                    ensure_ascii=False
                )

            messagebox.showinfo(
                "Saved",
                f"Vocabulary saved to:\n{os.path.abspath(filename)}"
            )

        except Exception as error:
            messagebox.showerror(
                "Save error",
                str(error)
            )

# ------------------------------------------------------------
# START APPLICATION
# ------------------------------------------------------------

if __name__ == "__main__":

    root = tk.Tk()

    app = RapIntelligence57(root)

    root.mainloop()
