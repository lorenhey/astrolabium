# ASTROLABIUM

> An astrolabe compresses a surprising amount of astronomy into two rotating pieces of metal.

Reconstrucción geométrica y astronómica del astrolabio planisférico en software. Combina una biblioteca y CLI en Python con un simulador web estático (sin backend ni CDNs externos) que deriva el tímpano, la araña y las efemérides desde proyección estereográfica y astronomía de posición.

- **Sitio web (GitHub Pages):** [https://lorenhey.github.io/astrolabium/](https://lorenhey.github.io/astrolabium/)
- **Licencia de la obra original:** [CC0 1.0 Universal (Dominio Público)](https://creativecommons.org/publicdomain/zero/1.0/) — ver [`LICENSE`](LICENSE)

---

## Simulador web estático

El sitio en la raíz del repositorio (`index.html`, `css/style.css`, `js/`) corre íntegramente en el navegador sin dependencias externas:

- **Anverso y reverso interactivos:** arrastrá la Araña (*Rete*), la Regla delantera (*Rule*) o la Alhidada trasera directamente sobre el lienzo o ajustalas desde los controles numéricos.
- **Hemisferio Norte y Hemisferio Sur:** conmutación automática entre proyección desde el Polo Sur Celeste (latitudes positivas) y desde el Polo Norte Celeste (latitudes negativas, incluyendo presets para La Plata, Buenos Aires, Córdoba y Ushuaia).
- **Efemérides del instante:** Día Juliano (JD), Tiempo Sideral Local (LST), posición solar eclíptica/ecuatorial/horizontal, lectura de altitud y Cuadrado de Sombras (*Umbra Recta* y *Umbra Versa*), y tabla de estrellas visibles del catálogo de 24 estrellas de la Araña.
- **Exportación vectorial y de datos:** descarga directa de SVG del Tímpano y de la Araña a escala nominal de 200 mm para corte/grabado láser, además de exportación JSON de la sesión.
- **Temas visuales:** selector `Sistema / Oscuro / Claro` (por defecto `Sistema`, respetando `prefers-color-scheme`) en paletas clásicas blanco/negro sincronizadas entre interfaz y canvas.

---

## Fundamento matemático

La geometría del instrumento surge de la **proyección estereográfica polar** de la esfera celeste sobre el plano ecuatorial:

$$R(\delta) = R_{\text{eq}} \tan\left(\frac{90^\circ \mp \delta}{2}\right)$$

1. **Conformalidad:** los ángulos sobre la esfera se preservan en el plano (los arcos de acimut cortan ortogonalmente al horizonte).
2. **Preservación de círculos:** todo círculo en la esfera celeste proyecta como un círculo exacto en el plano (salvo los que pasan por el polo de proyección, que proyectan como rectas).

---

## Biblioteca y CLI de Python (`astrolabium`)

### Instalación

```bash
git clone https://github.com/lorenhey/astrolabium.git
cd astrolabium
python -m venv venv
source venv/bin/activate  # En Windows (PowerShell): .\venv\Scripts\Activate.ps1
pip install -e ".[dev]"
```

### Uso por línea de comandos

```bash
# Generar tímpano para La Plata (-34.92°)
astrolabium plate --latitude -34.92 --output tympan_laplata.svg

# Generar araña austral con catálogo estelar
astrolabium rete --hemisphere south --output rete_austral.svg

# Construir todas las piezas (mater, tympan, rete y rule)
astrolabium build --latitude -34.92 --output-dir ./build/laplata/
```

### Validación numérica contra Astropy

```bash
pytest tests/
python scripts/validate.py
```

En 1 000 fechas aleatorias del siglo XXI contrastadas contra `astropy.time.Time.sidereal_time('mean', 'greenwich')`, el cálculo de GMST presenta un error medio de ~0.0012° y un error máximo menor a 0.003° (frente a la resolución geométrica aproximada de ±0.28° de un astrolabio físico de 200 mm leído a ±0.5 mm).

---

## Documentación técnica

- [`docs/mathematics/stereographic_projection.md`](docs/mathematics/stereographic_projection.md): derivación de la proyección estereográfica.
- [`docs/astrolabe/anatomy.md`](docs/astrolabe/anatomy.md): componentes clásicos del instrumento.
- [`docs/fabrication/laser_cutting.md`](docs/fabrication/laser_cutting.md): consideraciones de corte y grabado láser.
- [`examples/precision_experiment.md`](examples/precision_experiment.md): comparación entre error geométrico digital y resolución física.

---

## Licencia y dominio público

Todo el contenido original de este repositorio (código Python, aplicación web estática HTML/CSS/JS, pruebas, scripts y documentación propia) se dedica al dominio público bajo **[CC0 1.0 Universal (CC0-1.0)](https://creativecommons.org/publicdomain/zero/1.0/)**. El texto legal íntegro figura en [`LICENSE`](LICENSE).

Las bibliotecas externas instaladas mediante gestores de paquetes (`numpy`, `scipy`, `astropy`, `svgwrite`, `typer`, `pydantic` y herramientas de desarrollo) **no** forman parte de esta dedicación y conservan sus respectivas licencias originales. La interfaz web no carga scripts, fuentes ni hojas de estilo de terceros por CDN.
