import time
import math

# PHOTONIC 40x40
# MODULE 3
# HYBRID TEMPORAL EXPERIENCE

class HybridTemporalExperience:

    def __init__(self, sampling_hz=10):

        self.sampling_hz = sampling_hz

        self.start_time = time.monotonic()
        self.previous_time = self.start_time

        self.physical_time = 0.0
        self.computational_cycles = 0

        self.experience_model = 1.0

        self.history = []

    def measure_physical_time(self):

        now = time.monotonic()

        delta = now - self.previous_time

        self.previous_time = now
        self.physical_time += delta

        return delta

    def measure_computational_time(self):

        self.computational_cycles += 1

        return self.computational_cycles

    def model_perceived_time(
        self,
        physical_interval,
        attention=1.0,
        emotional_intensity=1.0
    ):

        if physical_interval < 0:
            raise ValueError("Interval cannot be negative")

        if attention < 0 or emotional_intensity < 0:
            raise ValueError("Factors cannot be negative")

        # Experimental mathematical model.
        # Not a measurement of actual subjective experience.

        perception_factor = (
            1.0
            + 0.3 * attention
            + 0.7 * emotional_intensity
        )

        perceived_interval = (
            physical_interval * perception_factor
        )

        return {
            "physical_seconds": physical_interval,
            "perception_factor": perception_factor,
            "modeled_perceived_seconds": perceived_interval
        }

    def update(self, attention=1.0,
               emotional_intensity=1.0):

        delta = self.measure_physical_time()

        cycles = self.measure_computational_time()

        perception = self.model_perceived_time(
            delta,
            attention,
            emotional_intensity
        )

        result = {
            "physical_time": self.physical_time,
            "computational_cycles": cycles,
            "physical_interval": delta,
            "modeled_perceived_interval":
                perception["modeled_perceived_seconds"]
        }

        self.history.append(result)

        return result


if __name__ == "__main__":

    engine = HybridTemporalExperience(
        sampling_hz=10
    )

    print("PHOTONIC 40x40")
    print("HYBRID TEMPORAL EXPERIENCE")
    print("--------------------------------")

    try:

        while True:

            result = engine.update(
                attention=1.0,
                emotional_intensity=1.0
            )

            print(
                f"Physical: "
                f"{result['physical_time']:.3f} s | "
                f"Cycles: "
                f"{result['computational_cycles']} | "
                f"Modeled perception: "
                f"{result['modeled_perceived_interval']:.4f} s"
            )

            time.sleep(
                1 / engine.sampling_hz
            )

    except KeyboardInterrupt:

        print("\nTemporal engine stopped.")
