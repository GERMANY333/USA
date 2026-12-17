# ============================================================
# PHOTONIC 40x40 - MODULE 57
# AMERICAN RAP TIME FLOW ENGINE
# Temporal language / Beat / Flow
# ============================================================

import re
import json


class RapTimeFlow57:

    def __init__(self, bpm=90, beats_per_bar=4, subdivisions=16):
        self.bpm = float(bpm)
        self.beats_per_bar = int(beats_per_bar)
        self.subdivisions = int(subdivisions)

        if self.bpm <= 0:
            raise ValueError("BPM must be greater than zero")

        self.beat_seconds = 60.0 / self.bpm
        self.bar_seconds = self.beat_seconds * self.beats_per_bar
        self.subdivision_seconds = (
            self.beat_seconds / self.subdivisions
        )

    # --------------------------------------------------------
    # MUSICAL CLOCK
    # --------------------------------------------------------

    def clock(self):
        return {
            "module": 57,
            "name": "American Rap TimeFlow",
            "bpm": self.bpm,
            "beat_seconds": round(self.beat_seconds, 6),
            "bar_seconds": round(self.bar_seconds, 6),
            "subdivision_seconds": round(
                self.subdivision_seconds, 6
            ),
            "beats_per_bar": self.beats_per_bar,
            "subdivisions": self.subdivisions
        }

    # --------------------------------------------------------
    # ENGLISH SYLLABLE ESTIMATION
    # Approximation, not phonetic transcription
    # --------------------------------------------------------

    def syllables(self, word):

        word = word.lower().strip()
        word = re.sub(r"[^a-z]", "", word)

        if not word:
            return 0

        groups = re.findall(r"[aeiouy]+", word)
        count = len(groups)

        if word.endswith("e") and count > 1:
            if not word.endswith(("le", "ye")):
                count -= 1

        if word.endswith("le") and len(word) > 2:
            if word[-3] not in "aeiouy":
                count += 1

        return max(1, count)

    # --------------------------------------------------------
    # TEXT ANALYSIS
    # --------------------------------------------------------

    def analyze_text(self, text):

        tokens = re.findall(
            r"[A-Za-z']+|[.,!?;:]", text
        )

        result = []
        total_syllables = 0

        for token in tokens:

            if re.fullmatch(r"[.,!?;:]", token):
                result.append({
                    "token": token,
                    "type": "pause",
                    "syllables": 0
                })
                continue

            count = self.syllables(token)
            total_syllables += count

            result.append({
                "token": token,
                "type": "word",
                "syllables": count
            })

        return {
            "text": text,
            "tokens": result,
            "total_syllables": total_syllables
        }

    # --------------------------------------------------------
    # TIME DISTRIBUTION
    # --------------------------------------------------------

    def distribute(
        self,
        text,
        duration_beats=8,
        start_beat=0.0
    ):

        analysis = self.analyze_text(text)
        total = analysis["total_syllables"]

        if total == 0:
            return {
                "analysis": analysis,
                "events": []
            }

        total_seconds = duration_beats * self.beat_seconds
        syllable_time = total_seconds / total
        start_seconds = start_beat * self.beat_seconds

        events = []
        syllable_index = 0

        for token in analysis["tokens"]:

            if token["type"] == "pause":
                events.append({
                    "token": token["token"],
                    "type": "pause",
                    "time_seconds": round(
                        start_seconds
                        + syllable_index * syllable_time,
                        4
                    )
                })
                continue

            word = token["token"]
            count = token["syllables"]

            word_start = (
                start_seconds
                + syllable_index * syllable_time
            )

            word_duration = count * syllable_time

            syllable_events = []

            for i in range(count):

                onset = word_start + i * syllable_time

                syllable_events.append({
                    "syllable_position": i + 1,
                    "onset_seconds": round(onset, 4),
                    "duration_seconds": round(
                        syllable_time, 4
                    ),
                    "beat_position": round(
                        onset / self.beat_seconds, 4
                    )
                })

            events.append({
                "word": word,
                "syllables": count,
                "start_seconds": round(word_start, 4),
                "end_seconds": round(
                    word_start + word_duration, 4
                ),
                "duration_seconds": round(
                    word_duration, 4
                ),
                "start_beat": round(
                    word_start / self.beat_seconds, 4
                ),
                "end_beat": round(
                    (word_start + word_duration)
                    / self.beat_seconds, 4
                ),
                "syllable_timing": syllable_events
            })

            syllable_index += count

        return {
            "module": "Photonic Rap TimeFlow 57",
            "bpm": self.bpm,
            "duration_beats": duration_beats,
            "duration_seconds": round(total_seconds, 4),
            "analysis": analysis,
            "events": events
        }

    # --------------------------------------------------------
    # FLOW DENSITY
    # --------------------------------------------------------

    def density(self, text, duration_beats):

        analysis = self.analyze_text(text)

        words = sum(
            1 for t in analysis["tokens"]
            if t["type"] == "word"
        )

        syllables = analysis["total_syllables"]

        return {
            "words": words,
            "syllables": syllables,
            "beats": duration_beats,
            "words_per_beat": round(
                words / duration_beats, 3
            ),
            "syllables_per_beat": round(
                syllables / duration_beats, 3
            )
        }

    # --------------------------------------------------------
    # JSON EXPORT
    # --------------------------------------------------------

    def export_json(self, result, filename):

        with open(filename, "w", encoding="utf-8") as file:
            json.dump(
                result,
                file,
                indent=4,
                ensure_ascii=False
            )


# ============================================================
# EXECUTION TEST
# ============================================================

if __name__ == "__main__":

    engine = RapTimeFlow57(
        bpm=90,
        beats_per_bar=4,
        subdivisions=16
    )

    phrase = "I keep moving through the night and never lose my mind"

    print("MUSICAL CLOCK")
    print(engine.clock())

    print("\nTEXT ANALYSIS")
    print(engine.analyze_text(phrase))

    result = engine.distribute(
        phrase,
        duration_beats=8
    )

    print("\nRAP TIME DISTRIBUTION")
    print(json.dumps(result, indent=4))

    print("\nFLOW DENSITY")
    print(engine.density(phrase, 8))

    engine.export_json(
        result,
        "photonic_rap_timeflow_57.json"
    )

    print("\nMODULE 57 COMPLETED")
