# ============================================================
# PHOTONIC 40x40 - MODULO 57
# ARTICULACION, FONEMAS APROXIMADOS Y RIMAS EN CASTELLANO
# Maximo: 7 grupos consonanticos y 5 grupos vocalicos
# ============================================================

import tkinter as tk
from tkinter import ttk, messagebox
import unicodedata
import re


MAX_CONSONANTES = 7
MAX_VOCALES = 5

VOCALES = "aeiouü"
CONSONANTES = "bcdfghjklmnñpqrstvwxyz"


def quitar_acentos(texto):
    return "".join(
        c for c in unicodedata.normalize("NFD", texto)
        if unicodedata.category(c) != "Mn"
    )


def normalizar(texto):
    texto = texto.lower().strip()
    texto = quitar_acentos(texto)
    return texto


def limpiar_palabra(palabra):
    return re.sub(r"[^a-záéíóúüñ]", "", palabra.lower())


# ------------------------------------------------------------
# ARTICULACION
# ------------------------------------------------------------

def analizar_articulacion(palabra):
    original = limpiar_palabra(palabra)

    if not original:
        return None

    grupos_consonantes = []
    grupos_vocales = []

    palabra_base = normalizar(original)

    i = 0

    while i < len(palabra_base):

        letra = palabra_base[i]

        # Grupo vocal: una vocal o varias vocales juntas.
        if letra in VOCALES:

            grupo = letra
            i += 1

            while i < len(palabra_base) and palabra_base[i] in VOCALES:
                grupo += palabra_base[i]
                i += 1

            grupos_vocales.append(grupo)

        # Grupo consonantico: una consonante o un conjunto
        # de consonantes consecutivas, como TR, GN, PL, BR.
        else:

            grupo = letra
            i += 1

            while i < len(palabra_base) and palabra_base[i] in CONSONANTES:
                grupo += palabra_base[i]
                i += 1

            grupos_consonantes.append(grupo)

    valido = (
        len(grupos_consonantes) <= MAX_CONSONANTES
        and len(grupos_vocales) <= MAX_VOCALES
    )

    return {
        "palabra": original,
        "consonantes": grupos_consonantes,
        "vocales": grupos_vocales,
        "total_consonantes": len(grupos_consonantes),
        "total_vocales": len(grupos_vocales),
        "valida": valido
    }


# ------------------------------------------------------------
# TERMINACION SONORA APROXIMADA
# ------------------------------------------------------------

def terminacion_rima(palabra):
    palabra = normalizar(limpiar_palabra(palabra))

    if not palabra:
        return ""

    posiciones_vocales = [
        i for i, letra in enumerate(palabra)
        if letra in VOCALES
    ]

    if not posiciones_vocales:
        return palabra

    # Se utiliza la ultima vocal como referencia sonora.
    ultima_vocal = posiciones_vocales[-1]

    return palabra[ultima_vocal:]


def comparar_rima(palabra1, palabra2):
    r1 = terminacion_rima(palabra1)
    r2 = terminacion_rima(palabra2)

    if r1 == r2:
        return 100

    if r1.endswith(r2) or r2.endswith(r1):
        return 75

    vocales1 = "".join(c for c in r1 if c in VOCALES)
    vocales2 = "".join(c for c in r2 if c in VOCALES)

    if vocales1 == vocales2 and vocales1:
        return 65

    if vocales1 and vocales2 and vocales1[-1] == vocales2[-1]:
        return 40

    return 0


# ------------------------------------------------------------
# CONTEXTO Y SEMANTICA APROXIMADA
# ------------------------------------------------------------

def palabras_contexto(texto):
    return set(normalizar(limpiar_palabra(p)) for p in texto.split())


def puntuacion_contexto(palabra, contexto):
    palabra_base = normalizar(palabra)
    contexto_base = normalizar(contexto)

    if not contexto_base:
        return 0

    palabras = contexto_base.split()

    if palabra_base in palabras:
        return 30

    # Coincidencia parcial de conceptos escritos.
    coincidencias = sum(
        1 for p in palabras
        if p and (p in palabra_base or palabra_base in p)
    )

    return min(coincidencias * 10, 30)


# ------------------------------------------------------------
# MOTOR DE SELECCION DE RIMAS
# ------------------------------------------------------------

def buscar_rimas(palabra, biblioteca, contexto=""):

    resultados = []

    articulacion_objetivo = analizar_articulacion(palabra)

    if articulacion_objetivo is None:
        return resultados

    if not articulacion_objetivo["valida"]:
        return resultados

    for candidata in biblioteca:

        if normalizar(candidata) == normalizar(palabra):
            continue

        articulacion = analizar_articulacion(candidata)

        if articulacion is None or not articulacion["valida"]:
            continue

        sonido = comparar_rima(palabra, candidata)

        if sonido == 0:
            continue

        contexto_score = puntuacion_contexto(candidata, contexto)

        total = sonido + contexto_score

        resultados.append({
            "palabra": candidata,
            "rima": sonido,
            "contexto": contexto_score,
            "total": total,
            "articulacion": articulacion
        })

    resultados.sort(
        key=lambda resultado: resultado["total"],
        reverse=True
    )

    return resultados


# ------------------------------------------------------------
# BIBLIOTECA INICIAL DE PALABRAS
# ------------------------------------------------------------

BIBLIOTECA = [
    "universo", "verso", "diverso", "converso",
    "energía", "alegría", "armonía", "melodía",
    "frecuencia", "ciencia", "conciencia", "paciencia",
    "resonancia", "distancia", "esperanza",
    "conocimiento", "movimiento", "pensamiento",
    "sentimiento", "fundamento", "elemento",
    "transformación", "evolución", "revolución",
    "luz", "cruz", "azul", "virtud",
    "vida", "herida", "medida", "salida",
    "materia", "misterio", "criterio",
    "atómico", "sistemático", "magnético",
    "fotónico", "electrónico", "armónico",
    "infinito", "bonito", "rito", "mito",
    "caminando", "imaginando", "creando",
    "despertando", "observando", "pensando"
]


# ------------------------------------------------------------
# INTERFAZ GRAFICA PHOTONIC 57
# ------------------------------------------------------------

class PhotonicRap57:

    def __init__(self, root):

        self.root = root
        self.root.title("Photonic 40x40 - Module 57 Spanish")
        self.root.geometry("850x700")

        self.biblioteca = list(BIBLIOTECA)

        self.crear_interfaz()

    def crear_interfaz(self):

        titulo = ttk.Label(
            self.root,
            text="PHOTONIC 40x40 - MODULO 57",
            font=("Arial", 18, "bold")
        )
        titulo.pack(pady=12)

        subtitulo = ttk.Label(
            self.root,
            text="Articulacion, sonido, rima y contexto en castellano"
        )
        subtitulo.pack(pady=3)

        # PALABRA PRINCIPAL
        ttk.Label(self.root, text="Palabra de entrada:").pack()

        self.entrada_palabra = ttk.Entry(
            self.root,
            font=("Arial", 14),
            width=35
        )
        self.entrada_palabra.pack(pady=5)

        # CONTEXTO
        ttk.Label(
            self.root,
            text="Contexto / significado / tema:"
        ).pack()

        self.entrada_contexto = ttk.Entry(
            self.root,
            font=("Arial", 12),
            width=65
        )
        self.entrada_contexto.pack(pady=5)

        # BPM
        ttk.Label(
            self.root,
            text="Tempo BPM (referencia musical):"
        ).pack()

        self.entrada_bpm = ttk.Entry(
            self.root,
            font=("Arial", 12),
            width=12
        )
        self.entrada_bpm.insert(0, "90")
        self.entrada_bpm.pack(pady=5)

        # BOTONES
        botones = ttk.Frame(self.root)
        botones.pack(pady=10)

        ttk.Button(
            botones,
            text="Analizar palabra",
            command=self.analizar
        ).grid(row=0, column=0, padx=5)

        ttk.Button(
            botones,
            text="Buscar rimas",
            command=self.buscar
        ).grid(row=0, column=1, padx=5)

        ttk.Button(
            botones,
            text="Añadir a biblioteca",
            command=self.anadir
        ).grid(row=0, column=2, padx=5)

        # RESULTADOS
        ttk.Label(
            self.root,
            text="Resultados del motor:",
            font=("Arial", 12, "bold")
        ).pack(pady=5)

        self.resultado = tk.Text(
            self.root,
            width=95,
            height=25,
            font=("Consolas", 10),
            wrap="word"
        )
        self.resultado.pack(
            padx=10,
            pady=10,
            fill="both",
            expand=True
        )

    # --------------------------------------------------------
    # ANALIZAR PALABRA
    # --------------------------------------------------------

    def analizar(self):

        palabra = self.entrada_palabra.get().strip()

        if not palabra:
            messagebox.showwarning(
                "Photonic 57",
                "Introduce una palabra."
            )
            return

        datos = analizar_articulacion(palabra)

        self.resultado.delete("1.0", tk.END)

        if datos is None:
            self.resultado.insert(
                tk.END,
                "No se ha podido analizar la palabra."
            )
            return

        self.resultado.insert(
            tk.END,
            f"PALABRA: {datos['palabra'].upper()}\n\n"
        )

        self.resultado.insert(
            tk.END,
            "GRUPOS CONSONANTICOS:\n"
        )

        self.resultado.insert(
            tk.END,
            " | ".join(datos["consonantes"]) + "\n"
        )

        self.resultado.insert(
            tk.END,
            f"Total: {datos['total_consonantes']} / "
            f"{MAX_CONSONANTES}\n\n"
        )

        self.resultado.insert(
            tk.END,
            "GRUPOS VOCALICOS:\n"
        )

        self.resultado.insert(
            tk.END,
            " | ".join(datos["vocales"]) + "\n"
        )

        self.resultado.insert(
            tk.END,
            f"Total: {datos['total_vocales']} / "
            f"{MAX_VOCALES}\n\n"
        )

        self.resultado.insert(
            tk.END,
            f"TERMINACION SONORA: "
            f"{terminacion_rima(palabra)}\n\n"
        )

        if datos["valida"]:

            self.resultado.insert(
                tk.END,
                "ESTADO: DENTRO DE LOS LIMITES PHOTONIC 7/5\n"
            )

        else:

            self.resultado.insert(
                tk.END,
                "ESTADO: EXCEDE LOS LIMITES 7/5\n"
            )

    # --------------------------------------------------------
    # BUSCAR RIMAS
    # --------------------------------------------------------

    def buscar(self):

        palabra = self.entrada_palabra.get().strip()
        contexto = self.entrada_contexto.get().strip()

        if not palabra:
            messagebox.showwarning(
                "Photonic 57",
                "Introduce una palabra para buscar rimas."
            )
            return

        datos = analizar_articulacion(palabra)

        if not datos["valida"]:

            messagebox.showwarning(
                "Limites articulatorios",
                "La palabra supera los maximos de grupos 7/5."
            )
            return

        resultados = buscar_rimas(
            palabra,
            self.biblioteca,
            contexto
        )

        self.resultado.delete("1.0", tk.END)

        self.resultado.insert(
            tk.END,
            f"BUSQUEDA DE RIMAS PARA: {palabra.upper()}\n"
        )

        self.resultado.insert(
            tk.END,
            f"CONTEXTO: {contexto or 'Sin contexto'}\n\n"
        )

        if not resultados:

            self.resultado.insert(
                tk.END,
                "No se han encontrado coincidencias.\n"
            )

            return

        self.resultado.insert(
            tk.END,
            "ORDEN DE COMPATIBILIDAD:\n\n"
        )

        for numero, resultado in enumerate(resultados, start=1):

            self.resultado.insert(
                tk.END,
                f"{numero}. {resultado['palabra'].upper()}\n"
            )

            self.resultado.insert(
                tk.END,
                f"   Sonido: {resultado['rima']}/100\n"
            )

            self.resultado.insert(
                tk.END,
                f"   Contexto: {resultado['contexto']}/30\n"
            )

            self.resultado.insert(
                tk.END,
                f"   Puntuacion: {resultado['total']}\n"
            )

            articulacion = resultado["articulacion"]

            self.resultado.insert(
                tk.END,
                "   C: "
                + " | ".join(articulacion["consonantes"])
                + "\n"
            )

            self.resultado.insert(
                tk.END,
                "   V: "
                + " | ".join(articulacion["vocales"])
                + "\n\n"
            )

    # --------------------------------------------------------
    # AÑADIR PALABRAS
    # --------------------------------------------------------

    def anadir(self):

        palabra = self.entrada_palabra.get().strip()

        if not palabra:
            messagebox.showwarning(
                "Photonic 57",
                "Introduce una palabra."
            )
            return

        datos = analizar_articulacion(palabra)

        if datos is None:
            return

        if not datos["valida"]:

            messagebox.showwarning(
                "Photonic 57",
                "La palabra excede los limites articulatorios 7/5."
            )
            return

        if palabra.lower() not in [
            p.lower() for p in self.biblioteca
        ]:

            self.biblioteca.append(palabra)

            self.resultado.insert(
                tk.END,
                f"\nPALABRA AÑADIDA: {palabra}\n"
            )

        else:

            self.resultado.insert(
                tk.END,
                f"\nLa palabra {palabra} ya existe.\n"
            )


# ------------------------------------------------------------
# ARRANQUE DEL PROGRAMA
# ------------------------------------------------------------

if __name__ == "__main__":

    ventana = tk.Tk()

    aplicacion = PhotonicRap57(ventana)

    ventana.mainloop()
