import time
import math
from datetime import datetime

# PHOTONIC 40x40
# UNIVERSAL COSMIC CLOCK
# Cosmological reference: FLRW model

class UniversalCosmicClock:

    C = 299792458.0
    MPC = 3.085677581491367e22
    YEAR = 365.25 * 24 * 3600

    def __init__(self):

        # Cosmological parameters (approximate)
        self.H0 = 67.4 * 1000 / self.MPC

        self.Omega_m = 0.315
        self.Omega_r = 0.00009
        self.Omega_lambda = (
            1 - self.Omega_m - self.Omega_r
        )

        self.start = time.monotonic_ns()
        self.previous = self.start
        self.cycles = 0

        self.universe_age = self.calculate_age()

    def expansion_rate(self, a):

        return self.H0 * math.sqrt(
            self.Omega_r / a**4
            + self.Omega_m / a**3
            + self.Omega_lambda
        )

    def calculate_age(self):

        # Integrate cosmic time:
        # dt = da / (a * H(a))

        steps = 100000
        a_min = 1e-6
        da = (1.0 - a_min) / steps

        total = 0.0

        for i in range(steps):

            a = a_min + (i + 0.5) * da

            total += da / (
                a * self.expansion_rate(a)
            )

        return total

    def measure(self):

        now = time.monotonic_ns()

        elapsed = (now - self.start) / 1e9
        delta = (now - self.previous) / 1e9

        self.previous = now
        self.cycles += 1

        cosmic_elapsed = self.universe_age + elapsed

        return {
            "cycle": self.cycles,
            "elapsed_seconds": elapsed,
            "cosmic_age_seconds": cosmic_elapsed,
            "cosmic_age_years": (
                cosmic_elapsed / self.YEAR
            ),
            "expansion_rate": self.H0,
            "timestamp": datetime.now().isoformat()
        }


if __name__ == "__main__":

    clock = UniversalCosmicClock()

    print("PHOTONIC 40x40")
    print("UNIVERSAL COSMIC CLOCK")
    print("-----------------------------")

    print(
        "Estimated universe age:",
        clock.universe_age / clock.YEAR / 1e9,
        "billion years"
    )

    try:

        while True:

            data = clock.measure()

            print(
                f"Cycle: {data['cycle']} | "
                f"Elapsed: {data['elapsed_seconds']:.3f} s | "
                f"Cosmic age: "
                f"{data['cosmic_age_years']/1e9:.9f} billion years"
            )

            time.sleep(1)

    except KeyboardInterrupt:

        print("Cosmic clock stopped.")
