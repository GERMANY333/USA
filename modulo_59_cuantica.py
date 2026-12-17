import json
from datetime import datetime, timezone
from pathlib import Path


class Modulo59Cuantica:
    def __init__(self, archivo_db: str = "modulo_59_cuantica.json"):
        self.archivo_db = Path(archivo_db)
        self.datos = self._cargar_o_inicializar()

    def _base_inicial(self) -> dict:
        return {
            "modulo": 59,
            "actualizado_en": datetime.now(timezone.utc).isoformat(),
            "dominios_vinculados": [
                "fisica_nuclear",
                "estructuras_moleculares",
                "rae_nomenclatura",
                "biologia_celular",
                "linguistica",
            ],
            "conceptos": {
                "espines": {
                    "estado": "confirmado",
                    "descripcion": "Momento angular intrínseco de partículas (fermiones semienteros, bosones enteros).",
                    "vinculos": ["fisica_nuclear", "estructuras_moleculares"],
                },
                "entrelazamiento_cuantico": {
                    "estado": "confirmado",
                    "descripcion": "Correlación no clásica entre estados cuánticos de dos o más partículas.",
                    "vinculos": ["biologia_celular", "linguistica"],
                },
                "supersimetria": {
                    "estado": "hipotesis",
                    "descripcion": "Simetría propuesta entre bosones y fermiones mediante supercompañeros.",
                    "vinculos": ["fisica_nuclear"],
                },
                "ondas_gravitacionales": {
                    "estado": "confirmado",
                    "descripcion": "Ondulaciones en la curvatura del espacio-tiempo propagadas a velocidad de la luz.",
                    "vinculos": ["fisica_nuclear", "linguistica"],
                },
            },
            "historial_cambios": [],
        }

    def _cargar_o_inicializar(self) -> dict:
        if self.archivo_db.exists():
            with self.archivo_db.open("r", encoding="utf-8") as f:
                return json.load(f)
        self.datos = self._base_inicial()
        self.guardar()
        return self.datos

    def guardar(self) -> None:
        self.datos["actualizado_en"] = datetime.now(timezone.utc).isoformat()
        with self.archivo_db.open("w", encoding="utf-8") as f:
            json.dump(self.datos, f, ensure_ascii=False, indent=2)

    def registrar_o_actualizar(
        self,
        clave: str,
        estado: str,
        descripcion: str,
        vinculos: list[str] | None = None,
    ) -> dict:
        ahora = datetime.now(timezone.utc).isoformat()
        actual = self.datos["conceptos"].get(clave)

        nuevo_registro = {
            "estado": estado,  # p. ej. "hipotesis", "confirmado", "en_revision"
            "descripcion": descripcion,
            "vinculos": vinculos if vinculos is not None else self.datos["dominios_vinculados"],
            "actualizado_en": ahora,
        }

        self.datos["conceptos"][clave] = nuevo_registro
        self.datos["historial_cambios"].append({
            "fecha": ahora,
            "clave": clave,
            "accion": "actualizado" if actual else "creado",
            "estado_anterior": actual["estado"] if actual else None,
            "estado_nuevo": estado,
        })
        self.guardar()
        return self.propagar_a_dominios(clave)

    def propagar_a_dominios(self, clave: str) -> dict:
        concepto = self.datos["conceptos"][clave]
        return {
            "concepto": clave,
            "estado": concepto["estado"],
            "propagado_a": concepto["vinculos"],
            "timestamp": concepto.get("actualizado_en") or self.datos.get("actualizado_en"),
        }


if __name__ == "__main__":
    mod59 = Modulo59Cuantica()

    # Ejemplo: añadir o actualizar una hipótesis cuántica y propagarla
    evento = mod59.registrar_o_actualizar(
        clave="gravedad_cuantica_de_bucles",
        estado="hipotesis",
        descripcion="Cuantización del espacio-tiempo en redes de espín discretas.",
        vinculos=["fisica_nuclear", "estructuras_moleculares", "linguistica"],
    )
    print("Propagación completada:", json.dumps(evento, ensure_ascii=False, indent=2))
