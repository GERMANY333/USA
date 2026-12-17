import math
import time

# PHOTONIC 40x40
# MODULE 2
# UNIVERSAL GRAVITATIONAL DYNAMICS

class UniversalGravitationalDynamics:

    G = 6.67430e-11
    C = 299792458.0

    def __init__(self):

        self.regions = {}
        self.reference_potential = 0.0
        self.last_update = time.monotonic()

    def add_region(self, name, masses):

        """
        masses:
        List of dictionaries containing:
        mass_kg and distance_m
        """

        validated = []

        for source in masses:

            mass = float(source["mass_kg"])
            distance = float(source["distance_m"])

            if mass <= 0 or distance <= 0:
                raise ValueError(
                    "Mass and distance must be positive"
                )

            validated.append({
                "mass_kg": mass,
                "distance_m": distance
            })

        self.regions[name] = validated

    def calculate_potential(self, name):

        if name not in self.regions:
            raise KeyError("Unknown region: " + name)

        potential = 0.0

        for source in self.regions[name]:

            potential -= (
                self.G * source["mass_kg"]
                / source["distance_m"]
            )

        return potential

    def calculate_time_factor(self, name):

        potential = self.calculate_potential(name)

        # Weak-field approximation
        factor = 1.0 + potential / (self.C ** 2)

        return factor

    def compare_regions(self, region_a, region_b):

        factor_a = self.calculate_time_factor(region_a)
        factor_b = self.calculate_time_factor(region_b)

        difference = factor_a - factor_b

        return {
            "region_a": region_a,
            "region_b": region_b,
            "factor_a": factor_a,
            "factor_b": factor_b,
            "relative_difference": difference
        }

    def update(self):

        now = time.monotonic()
        delta = now - self.last_update

        self.last_update = now

        results = {}

        for name in self.regions:

            potential = self.calculate_potential(name)
            factor = 1.0 + potential / (self.C ** 2)

            results[name] = {
                "potential_m2_s2": potential,
                "time_factor": factor,
                "elapsed_reference_s": delta,
                "estimated_local_time_s": delta * factor
            }

        return results


if __name__ == "__main__":

    engine = UniversalGravitationalDynamics()

    # Example: Earth surface
    engine.add_region(
        "Earth_Surface",
        [{
            "mass_kg": 5.9722e24,
            "distance_m": 6.371e6
        }]
    )

    # Example: approximate solar potential at Earth's orbit
    engine.add_region(
        "Earth_Orbit",
        [{
            "mass_kg": 1.98847e30,
            "distance_m": 1.496e11
        }]
    )

    print("PHOTONIC 40x40")
    print("UNIVERSAL GRAVITATIONAL DYNAMICS")
    print("--------------------------------")

    try:

        while True:

            data = engine.update()

            for region, values in data.items():

                print(
                    f"{region} | "
                    f"Potential: "
                    f"{values['potential_m2_s2']:.4e} | "
                    f"Time factor: "
                    f"{values['time_factor']:.15f}"
                )

            print("--------------------------------")

            time.sleep(1)

    except KeyboardInterrupt:

        print("Gravitational engine stopped.")
