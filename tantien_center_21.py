#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
PHOTONIC 40x40
MODULO 56 - CENTRO DE GRAVEDAD 21 (TANTIEN)

- Convergencia de 10 fuerzas superiores + 10 inferiores.
- Cinco solidos platonicos.
- Dodecaedro aureo de 20 vertices.
- Triangulacion geodesica esferica real.
- Normalizacion en esfera unidad.
- Validacion geometrica y pruebas automaticas.

Dependencia: numpy
"""

import itertools

try:
    import numpy as np
except ImportError:
    np = None


class TantienCenter21:

    @staticmethod
    def _require_numpy():
        if np is None:
            raise RuntimeError(
                "NumPy no esta disponible en el entorno actual."
            )

    def __init__(self, phi_ratio=1.618033988749895):

        self._require_numpy()

        if not np.isfinite(phi_ratio) or phi_ratio <= 0:
            raise ValueError(
                "La razon phi debe ser positiva y finita."
            )

        self.node_id = 21
        self.phi = float(phi_ratio)

    # --------------------------------------------------
    # VALIDACION DE VECTORES
    # --------------------------------------------------

    @staticmethod
    def _validate_force_vector(values, name):

        TantienCenter21._require_numpy()

        vector = np.asarray(values, dtype=np.float64)

        if vector.shape != (10,):
            raise ValueError(
                f"{name} debe contener exactamente 10 valores."
            )

        if not np.all(np.isfinite(vector)):
            raise ValueError(
                f"{name} contiene valores no finitos."
            )

        return vector

    # --------------------------------------------------
    # ICOSAEDRO BASE
    # --------------------------------------------------

    def _icosahedron_vertices(self):

        p = self.phi

        vertices = np.array([
            [-1, p, 0],
            [1, p, 0],
            [-1, -p, 0],
            [1, -p, 0],

            [0, -1, p],
            [0, 1, p],
            [0, -1, -p],
            [0, 1, -p],

            [p, 0, -1],
            [p, 0, 1],
            [-p, 0, -1],
            [-p, 0, 1]
        ], dtype=np.float64)

        norms = np.linalg.norm(
            vertices,
            axis=1,
            keepdims=True
        )

        return vertices / norms

    # --------------------------------------------------
    # CARAS DEL ICOSAEDRO
    # --------------------------------------------------

    def _icosahedron_faces(self, vertices):

        """
        Obtiene las 20 caras triangulares del icosaedro
        identificando sus aristas de longitud minima.
        """

        distances = []

        for i, j in itertools.combinations(range(12), 2):

            distance = np.linalg.norm(
                vertices[i] - vertices[j]
            )

            distances.append((distance, i, j))

        edge_length = min(
            item[0] for item in distances
        )

        tolerance = edge_length * 1e-7

        edges = set()

        for distance, i, j in distances:

            if abs(distance - edge_length) <= tolerance:

                edges.add((i, j))
                edges.add((j, i))

        faces = []

        for i, j, k in itertools.combinations(range(12), 3):

            if (
                (i, j) in edges and
                (j, k) in edges and
                (i, k) in edges
            ):
                faces.append((i, j, k))

        if len(faces) != 20:
            raise ValueError(
                f"Se esperaban 20 caras icosaedricas, obtenidas: {len(faces)}"
            )

        return faces

    # --------------------------------------------------
    # CINCO SOLIDOS PLATONICOS NORMALIZADOS
    # --------------------------------------------------

    def get_platonic_solids_vertices(self):

        """
        Genera los vertices de los 5 solidos platonicos
        normalizados sobre la esfera unidad del Tantien.
        """

        tetrahedron = np.array([
            [1, 1, 1],
            [1, -1, -1],
            [-1, 1, -1],
            [-1, -1, 1]
        ], dtype=np.float64)
        tetrahedron /= np.linalg.norm(
            tetrahedron,
            axis=1,
            keepdims=True
        )

        cube = np.array([
            [x, y, z]
            for x in (-1, 1)
            for y in (-1, 1)
            for z in (-1, 1)
        ], dtype=np.float64)
        cube /= np.linalg.norm(
            cube,
            axis=1,
            keepdims=True
        )

        octahedron = np.array([
            [1, 0, 0],
            [-1, 0, 0],
            [0, 1, 0],
            [0, -1, 0],
            [0, 0, 1],
            [0, 0, -1]
        ], dtype=np.float64)

        icosahedron = self._icosahedron_vertices()
        dodecahedron = self.generate_auric_dodecahedron()

        return {
            "tetrahedron": tetrahedron,
            "cube": cube,
            "octahedron": octahedron,
            "icosahedron": icosahedron,
            "dodecahedron": dodecahedron
        }

    # --------------------------------------------------
    # DODECAEDRO AUREO DE 20 VERTICES
    # --------------------------------------------------

    def generate_auric_dodecahedron(self):

        """
        Genera el dodecaedro aureo de 20 vertices basado
        en la razon phi y normalizado en la esfera unidad.
        """

        p = self.phi
        inv_p = 1.0 / p

        cube_v = np.array([
            [x, y, z]
            for x in (-1, 1)
            for y in (-1, 1)
            for z in (-1, 1)
        ], dtype=np.float64)

        rect_x = np.array([
            [0, y * p, z * inv_p]
            for y in (-1, 1)
            for z in (-1, 1)
        ], dtype=np.float64)

        rect_y = np.array([
            [x * inv_p, 0, z * p]
            for x in (-1, 1)
            for z in (-1, 1)
        ], dtype=np.float64)

        rect_z = np.array([
            [x * p, y * inv_p, 0]
            for x in (-1, 1)
            for y in (-1, 1)
        ], dtype=np.float64)

        dodecahedron = np.vstack([
            cube_v,
            rect_x,
            rect_y,
            rect_z
        ])

        norms = np.linalg.norm(
            dodecahedron,
            axis=1,
            keepdims=True
        )

        return dodecahedron / norms

    # --------------------------------------------------
    # TRIANGULACION GEODESICA ESFERICA REAL
    # --------------------------------------------------

    def generate_infinite_triangulation(self, recursion_depth=3):

        """
        Subdivide recursivamente las 20 caras del icosaedro
        y proyecta cada punto medio sobre la esfera unidad.
        Vertices esperados: 10 * 4^d + 2
        Caras esperadas:    20 * 4^d
        """

        if (
            not isinstance(recursion_depth, int) or
            isinstance(recursion_depth, bool) or
            recursion_depth < 0 or
            recursion_depth > 6
        ):
            raise ValueError(
                "recursion_depth debe ser un entero entre 0 y 6."
            )

        base_vertices = self._icosahedron_vertices()
        faces = self._icosahedron_faces(base_vertices)
        vertices_list = [v.copy() for v in base_vertices]

        def get_midpoint_index(idx_a, idx_b, cache):
            edge_key = (
                (idx_a, idx_b) if idx_a < idx_b else (idx_b, idx_a)
            )
            if edge_key in cache:
                return cache[edge_key]

            midpoint = 0.5 * (
                vertices_list[idx_a] + vertices_list[idx_b]
            )
            norm = np.linalg.norm(midpoint)
            if norm <= 1e-12:
                raise ValueError(
                    "Norma nula al proyectar punto medio geodesico."
                )

            unit_midpoint = midpoint / norm
            vertices_list.append(unit_midpoint)
            new_idx = len(vertices_list) - 1
            cache[edge_key] = new_idx
            return new_idx

        for _ in range(recursion_depth):
            midpoint_cache = {}
            next_faces = []

            for v1, v2, v3 in faces:
                a = get_midpoint_index(v1, v2, midpoint_cache)
                b = get_midpoint_index(v2, v3, midpoint_cache)
                c = get_midpoint_index(v1, v3, midpoint_cache)

                next_faces.extend([
                    (v1, a, c),
                    (v2, b, a),
                    (v3, c, b),
                    (a, b, c)
                ])

            faces = next_faces

        vertices_arr = np.asarray(vertices_list, dtype=np.float64)
        faces_arr = np.asarray(faces, dtype=np.int64)

        expected_nodes = 10 * (4 ** recursion_depth) + 2
        expected_faces = 20 * (4 ** recursion_depth)

        norms = np.linalg.norm(vertices_arr, axis=1)
        unit_sphere_ok = bool(
            np.allclose(norms, 1.0, atol=1e-9)
        )

        return {
            "recursion_level": recursion_depth,
            "projected_nodes": int(vertices_arr.shape[0]),
            "faces_count": int(faces_arr.shape[0]),
            "expected_nodes": int(expected_nodes),
            "expected_faces": int(expected_faces),
            "unit_sphere_verified": unit_sphere_ok,
            "vertices": vertices_arr,
            "faces": faces_arr,
            "topology": "Geodesic Spherical Triangulation Mesh"
        }

    # --------------------------------------------------
    # CONVERGENCIA 10 + 10 -> 21
    # --------------------------------------------------

    def process_tantien_convergence(
        self,
        top_10_forces,
        bottom_10_forces,
        recursion_depth=4
    ):

        """
        Convergencia de 10 fuerzas superiores + 10 inferiores
        hacia el Centro de Gravedad 21 (Tantien).
        """

        top_vec = self._validate_force_vector(
            top_10_forces,
            "top_10_forces"
        )
        bottom_vec = self._validate_force_vector(
            bottom_10_forces,
            "bottom_10_forces"
        )

        convergence_vector = (top_vec + bottom_vec) / 2.0
        imbalance = float(np.linalg.norm(top_vec - bottom_vec))

        convergence_state = (
            "BALANCED (10+10 -> 21)"
            if imbalance < 1e-6
            else "ASYMMETRIC DYNAMICS (10+10 -> 21)"
        )

        solids = self.get_platonic_solids_vertices()
        auric_dodeca = solids["dodecahedron"]
        triangulation = self.generate_infinite_triangulation(
            recursion_depth=recursion_depth
        )

        return {
            "center_id": self.node_id,
            "convergence_state": convergence_state,
            "platonic_solids_count": len(solids),
            "platonic_solids_vertices": {
                name: int(verts.shape[0])
                for name, verts in solids.items()
            },
            "auric_dodecahedron_nodes": int(auric_dodeca.shape[0]),
            "triangulation_mesh": {
                "recursion_level": triangulation["recursion_level"],
                "projected_nodes": triangulation["projected_nodes"],
                "faces_count": triangulation["faces_count"],
                "unit_sphere_verified": triangulation["unit_sphere_verified"],
                "topology": triangulation["topology"]
            },
            "vector_energy_status": float(
                np.linalg.norm(convergence_vector)
            ),
            "force_imbalance": imbalance
        }


# ======================================================
# PRUEBAS AUTOMATICAS DEL MODULO 56
# ======================================================

def run_module_tests():

    TantienCenter21._require_numpy()

    # 1. Validacion de phi_ratio
    for bad_phi in (0.0, -1.618, np.nan, np.inf):
        try:
            TantienCenter21(phi_ratio=bad_phi)
            raise AssertionError("Debio fallar phi_ratio invalido.")
        except ValueError:
            pass

    tantien = TantienCenter21()
    assert tantien.node_id == 21

    # 2. Validacion de vectores de fuerza
    for bad_vec in ([1.0] * 9, [1.0] * 11, [1.0] * 9 + [np.nan]):
        try:
            tantien.process_tantien_convergence(
                bad_vec,
                [1.0] * 10
            )
            raise AssertionError("Debio fallar vector invalido.")
        except ValueError:
            pass

    # 3. Cinco solidos platonicos normalizados en esfera unidad
    solids = tantien.get_platonic_solids_vertices()
    expected_counts = {
        "tetrahedron": 4,
        "cube": 8,
        "octahedron": 6,
        "icosahedron": 12,
        "dodecahedron": 20
    }
    assert set(solids.keys()) == set(expected_counts.keys())

    for name, count in expected_counts.items():
        verts = solids[name]
        assert verts.shape == (count, 3)
        norms = np.linalg.norm(verts, axis=1)
        assert np.allclose(norms, 1.0, atol=1e-9)

    # 4. Triangulacion geodesica esferica real
    for depth in range(0, 4):
        mesh = tantien.generate_infinite_triangulation(
            recursion_depth=depth
        )
        assert mesh["projected_nodes"] == 10 * (4 ** depth) + 2
        assert mesh["faces_count"] == 20 * (4 ** depth)
        assert mesh["unit_sphere_verified"] is True

    # 5. Convergencia simetrica y asimetrica
    balanced = tantien.process_tantien_convergence(
        [1.0] * 10,
        [1.0] * 10,
        recursion_depth=2
    )
    assert balanced["center_id"] == 21
    assert balanced["convergence_state"] == "BALANCED (10+10 -> 21)"
    assert balanced["platonic_solids_count"] == 5
    assert balanced["auric_dodecahedron_nodes"] == 20
    assert balanced["triangulation_mesh"]["projected_nodes"] == 162
    assert balanced["triangulation_mesh"]["faces_count"] == 320

    asymmetric = tantien.process_tantien_convergence(
        [1.5] * 10,
        [0.5] * 10,
        recursion_depth=1
    )
    assert asymmetric["convergence_state"] == "ASYMMETRIC DYNAMICS (10+10 -> 21)"
    assert asymmetric["force_imbalance"] > 0.0

    return {
        "module": "MODULO 56 - TANTIEN CENTER 21",
        "status": "PASSED",
        "checks_passed": 5,
        "platonic_solids": len(expected_counts),
        "geodesic_depths_verified": [0, 1, 2, 3],
        "center_id": tantien.node_id
    }


# ============================================================
# PHOTONIC 40x40
# MODULO 56 - AUDITORIA AUTOMATICA TANTIEN
# ============================================================

def auditoria_modulo_56():
    print("\n" + "=" * 55)
    print("INICIANDO AUDITORIA DEL MODULO 56")
    print("=" * 55)

    try:
        if not callable(globals().get("run_module_tests")):
            print("ERROR: No se encuentra run_module_tests().")
            return

        print("\nEjecutando pruebas internas...\n")

        resultado = run_module_tests()

        print("\n" + "-" * 55)
        print("RESULTADO DEVUELTO POR LAS PRUEBAS:")
        print(resultado)
        print("-" * 55)

        print("\nAUDITORIA EJECUTADA CORRECTAMENTE.")

    except Exception as error:
        print("\nAUDITORIA INTERRUMPIDA.")
        print("TIPO DE ERROR:", type(error).__name__)
        print("DETALLE:", str(error))

    print("\nFIN DE LA AUDITORIA DEL MODULO 56.")


# ============================================================
# PHOTONIC 40x40
# MODULO 56 - VERIFICACION NUMPY Y SANDBOX
# ============================================================

def verificar_sandbox_modulo_56():

    print("\n==========================================")
    print("PHOTONIC 40x40 - MODULO 56")
    print("VERIFICACION DEL ENTORNO SANDBOX")
    print("==========================================")

    # 1. Comprobar NumPy
    try:
        import numpy as np
        print("[OK] NumPy disponible:", np.__version__)

    except ImportError as error:
        print("[ERROR] NumPy no esta disponible.")
        print("Detalle:", error)
        print("Se necesita instalar numpy en el entorno.")
        return {
            "status": "DEPENDENCIA_FALTANTE",
            "dependency": "numpy"
        }

    # 2. Comprobar las pruebas internas
    test_function = globals().get("run_module_tests")

    if not callable(test_function):
        print("[ERROR] No existe run_module_tests().")
        return {
            "status": "TESTS_NO_DISPONIBLES"
        }

    # 3. Ejecutar pruebas
    try:
        resultado = test_function()

        print("\n[OK] Funcion de pruebas ejecutada.")
        print("RESULTADO:", resultado)

        return {
            "status": "TESTS_EJECUTADOS",
            "numpy_version": np.__version__,
            "test_result": resultado
        }

    except Exception as error:
        print("\n[ERROR] Fallo durante las pruebas.")
        print("Tipo:", type(error).__name__)
        print("Detalle:", str(error))

        return {
            "status": "TESTS_FALLIDOS",
            "error": type(error).__name__,
            "detail": str(error)
        }


if __name__ == "__main__":

    print("\n" + "=" * 65)
    print("PHOTONIC 40x40 - MODULO 56: CENTRO DE GRAVEDAD 21 (TANTIEN)")
    print("=" * 65)

    informe_56 = verificar_sandbox_modulo_56()
    print("\nINFORME FINAL:")
    print(informe_56)

    if informe_56.get("status") == "TESTS_EJECUTADOS":
        auditoria_modulo_56()

        tantien = TantienCenter21()
        result = tantien.process_tantien_convergence(
            [1.0] * 10,
            [1.0] * 10,
            recursion_depth=4
        )

        print("\nGeometria del Centro 21 (Tantien) Generada:")
        for key, value in result.items():
            print(f"  - {key}: {value}")

    print("\n" + "=" * 65)
    print("VERIFICACIONES DEL MODULO 56 COMPLETADAS")
    print("=" * 65)
