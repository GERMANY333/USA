# ============================================================
# PHOTONIC 40x40
# MOTOR ARTICULATORIO 7x5 + MOTOR SEMANTICO-FILOSOFICO
# ============================================================
# 7 grupos vocalicos + 5 grupos consonanticos
# Grupos flexibles de 1, 2 o 3 letras
# Reconocimiento de palabras y agrupacion de significados
# ============================================================

from collections import defaultdict
import re
import unicodedata


class PhotonicArticulacion75:

    def __init__(self):

        self.n_vocales = 7
        self.n_consonantes = 5

        self.consonantes = [
            "B", "C", "D", "F", "G", "M", "N",
            "P", "R", "S", "T", "V", "L", "H",
            "J", "K", "Q", "X", "Z", "Y"
        ]

        self.vocales = ["A", "E", "I", "O", "U"]

        # Diccionario experimental de conceptos.
        # Cada palabra tiene significado y categoria.
        self.lexico = {
            "VIDA": {
                "categoria": "existencia",
                "significado": "Existencia y desarrollo de un ser"
            },
            "SER": {
                "categoria": "existencia",
                "significado": "Identidad y existencia"
            },
            "TIEMPO": {
                "categoria": "tiempo",
                "significado": "Duracion y transformacion"
            },
            "LUZ": {
                "categoria": "energia",
                "significado": "Iluminacion y conocimiento"
            },
            "ENERGIA": {
                "categoria": "energia",
                "significado": "Capacidad de producir transformaciones"
            },
            "MENTE": {
                "categoria": "conocimiento",
                "significado": "Pensamiento y procesamiento"
            },
            "IDEA": {
                "categoria": "conocimiento",
                "significado": "Representacion mental o concepto"
            },
            "AMOR": {
                "categoria": "relacion",
                "significado": "Vinculo afectivo y cuidado"
            },
            "ORDEN": {
                "categoria": "estructura",
                "significado": "Organizacion de elementos"
            },
            "CAOS": {
                "categoria": "estructura",
                "significado": "Estado sin orden aparente"
            },
            "MATERIA": {
                "categoria": "naturaleza",
                "significado": "Realidad fisica"
            },
            "UNIVERSO": {
                "categoria": "naturaleza",
                "significado": "Conjunto de la realidad fisica"
            },
            "CAMBIO": {
                "categoria": "tiempo",
                "significado": "Transformacion de un estado"
            },
            "VERDAD": {
                "categoria": "conocimiento",
                "significado": "Concordancia con los hechos"
            },
            "PAZ": {
                "categoria": "relacion",
                "significado": "Estado de armonia"
            },
            "EQUILIBRIO": {
                "categoria": "estructura",
                "significado": "Estabilidad entre fuerzas"
            }
        }

    # --------------------------------------------------------
    # NORMALIZACION
    # --------------------------------------------------------

    def normalizar(self, texto):

        texto = texto.upper().strip()

        texto = unicodedata.normalize(
            "NFD", texto
        )

        texto = "".join(
            c for c in texto
            if unicodedata.category(c) != "Mn"
        )

        return texto

    # --------------------------------------------------------
    # MOTOR ARTICULATORIO
    # --------------------------------------------------------

    def separar_grupos(self, palabra):

        palabra = self.normalizar(palabra)

        consonantes = []
        vocales = []

        grupo_actual = ""

        for letra in palabra:

            if letra in self.vocales:

                if grupo_actual:
                    consonantes.append(grupo_actual)
                    grupo_actual = ""

                vocales.append(letra)

            else:

                grupo_actual += letra

        if grupo_actual:
            consonantes.append(grupo_actual)

        return {
            "palabra": palabra,
            "grupos_consonanticos": consonantes,
            "grupos_vocalicos": vocales,
            "numero_consonantes": len(consonantes),
            "numero_vocales": len(vocales)
        }

    # --------------------------------------------------------
    # VALIDACION ARTICULATORIA 7x5
    # --------------------------------------------------------

    def validar_estructura(self, palabra):

        estructura = self.separar_grupos(palabra)

        return {
            **estructura,
            "estructura_7x5": (
                estructura["numero_vocales"] <= 7
                and estructura["numero_consonantes"] <= 5
            ),
            "limite_vocales": 7,
            "limite_consonantes": 5
        }

    # --------------------------------------------------------
    # RECONOCIMIENTO LEXICO
    # --------------------------------------------------------

    def reconocer_palabra(self, palabra):

        palabra = self.normalizar(palabra)

        resultado = self.validar_estructura(palabra)

        resultado["reconocida"] = (
            palabra in self.lexico
        )

        if palabra in self.lexico:

            resultado["significado"] = (
                self.lexico[palabra]["significado"]
            )

            resultado["categoria"] = (
                self.lexico[palabra]["categoria"]
            )

        else:

            resultado["significado"] = None
            resultado["categoria"] = None

        return resultado

    # --------------------------------------------------------
    # AGRUPACION SEMANTICA
    # --------------------------------------------------------

    def agrupar_significados(self, palabras):

        grupos = defaultdict(list)

        for palabra in palabras:

            palabra = self.normalizar(palabra)

            if palabra in self.lexico:

                categoria = (
                    self.lexico[palabra]["categoria"]
                )

                grupos[categoria].append({
                    "palabra": palabra,
                    "significado": (
                        self.lexico[palabra]["significado"]
                    )
                })

        return dict(grupos)

    # --------------------------------------------------------
    # MOTOR DE SINTESIS FILOSOFICA
    # --------------------------------------------------------

    def sintetizar_filosofia(self, palabras):

        grupos = self.agrupar_significados(palabras)

        conceptos = set(grupos.keys())

        frases = []

        if "existencia" in conceptos:

            frases.append(
                "La existencia constituye el punto de partida."
            )

        if "tiempo" in conceptos:

            frases.append(
                "El tiempo introduce duracion y transformacion."
            )

        if "conocimiento" in conceptos:

            frases.append(
                "El conocimiento permite interpretar la realidad."
            )

        if "energia" in conceptos:

            frases.append(
                "La energia representa la capacidad de cambio."
            )

        if "relacion" in conceptos:

            frases.append(
                "Las relaciones conectan los elementos del sistema."
            )

        if "estructura" in conceptos:

            frases.append(
                "El orden y el equilibrio permiten organizar la complejidad."
            )

        if "naturaleza" in conceptos:

            frases.append(
                "La naturaleza proporciona el marco de la existencia."
            )

        if not frases:

            frases.append(
                "No se han encontrado suficientes conceptos "
                "reconocidos para construir una sintesis."
            )

        return {
            "palabras_analizadas": palabras,
            "grupos_semanticos": grupos,
            "conceptos_detectados": sorted(conceptos),
            "sintesis": " ".join(frases)
        }

    # --------------------------------------------------------
    # MOTOR COMPLETO
    # --------------------------------------------------------

    def procesar(self, palabras):

        reconocidas = []
        desconocidas = []

        for palabra in palabras:

            resultado = self.reconocer_palabra(palabra)

            if resultado["reconocida"]:
                reconocidas.append(resultado["palabra"])
            else:
                desconocidas.append(resultado["palabra"])

        filosofia = self.sintetizar_filosofia(
            reconocidas
        )

        return {
            "estructura": "PHOTONIC 7x5",
            "vocales_maximas": 7,
            "consonantes_maximas": 5,
            "palabras_reconocidas": reconocidas,
            "palabras_no_reconocidas": desconocidas,
            "analisis": filosofia
        }

    # --------------------------------------------------------
    # INFORME
    # --------------------------------------------------------

    def mostrar_resultado(self, palabras):

        resultado = self.procesar(palabras)

        print("\n" + "=" * 60)
        print("PHOTONIC 40x40")
        print("MOTOR ARTICULATORIO 7x5")
        print("MOTOR SEMANTICO-FILOSOFICO")
        print("=" * 60)

        print("\nPALABRAS RECONOCIDAS:")

        for palabra in resultado["palabras_reconocidas"]:
            print(" -", palabra)

        print("\nPALABRAS NO RECONOCIDAS:")

        for palabra in resultado["palabras_no_reconocidas"]:
            print(" -", palabra)

        print("\nAGRUPACION SEMANTICA:")

        for categoria, elementos in (
            resultado["analisis"]["grupos_semanticos"].items()
        ):

            print(f"\n[{categoria.upper()}]")

            for elemento in elementos:

                print(
                    elemento["palabra"],
                    "->",
                    elemento["significado"]
                )

        print("\nCONCEPTOS DETECTADOS:")

        for concepto in (
            resultado["analisis"]["conceptos_detectados"]
        ):
            print(" -", concepto)

        print("\nSINTESIS FILOSOFICA:")

        print(
            resultado["analisis"]["sintesis"]
        )

        print("\n" + "=" * 60)

        return resultado


# ============================================================
# EJECUCION DE PRUEBA
# ============================================================

if __name__ == "__main__":

    photonic = PhotonicArticulacion75()

    palabras_de_prueba = [
        "VIDA",
        "TIEMPO",
        "LUZ",
        "MENTE",
        "AMOR",
        "ENERGIA",
        "UNIVERSO",
        "ORDEN",
        "CAMBIO",
        "VERDAD",
        "EQUILIBRIO",
        "PAZ"
    ]

    photonic.mostrar_resultado(
        palabras_de_prueba
    )
