# ASTROLABIUM

[Español](#español) · [English](#english)

---

## Español

Biblioteca y CLI en Python para cálculos de astronomía de posición, proyección estereográfica polar (hemisferio norte y sur) y generación de planos SVG de astrolabios planisféricos (`mater`, `tympan`, `rete` y `rule`). El repositorio incluye además un simulador web estático (`index.html`) completamente offline.

### Módulos

- `astrolabium.astronomy`: fecha juliana (JD), tiempo sidéreo medio de Greenwich (GMST) y local (LST), transformaciones entre coordenadas eclípticas, ecuatoriales y horizontales, y longitud eclíptica solar simplificada.
- `astrolabium.projection`: proyección estereográfica directa e inversa desde el polo sur celeste (latitudes norte) o polo norte celeste (latitudes sur), incluyendo proyección exacta de círculos.
- `astrolabium.instrument`: geometría de `Tympan` (trópicos, ecuador, horizonte, almucantarates, arcos de acimut) y `Rete` (eclíptica y estrellas).
- `astrolabium.generators`: exportación vectorial en SVG mediante `svgwrite`.
- `astrolabium.cli`: interfaz de línea de comandos (`plate`, `rete`, `build`).

### Instalación

Requiere Python >= 3.9.

```bash
git clone https://github.com/lorenhey/astrolabium.git
cd astrolabium
python -m venv venv
source venv/bin/activate  # Windows PowerShell: .\venv\Scripts\Activate.ps1
pip install -e ".[dev]"
```

### Uso

#### CLI

```bash
# Generar tímpano para una latitud (ejemplo: La Plata)
astrolabium plate --latitude -34.92 --output tympan_laplata.svg

# Generar araña para hemisferio sur o norte
astrolabium rete --hemisphere south --output rete_south.svg

# Generar todas las piezas (mater, tympan, rete, rule)
astrolabium build --latitude -34.92 --output-dir build/laplata
```

#### Python

```python
from astrolabium.projection import StereographicProjector
from astrolabium.instrument import Tympan
from astrolabium.generators import SVGGenerator

proj = StereographicProjector(R_eq=100.0, hemisphere="south")
tympan = Tympan(latitude=-34.92, projector=proj)
SVGGenerator("tympan.svg", R_eq=100.0).draw_tympan(tympan)
```

### Pruebas y validación

```bash
pytest tests/
python scripts/validate.py
```

`scripts/validate.py` compara el cálculo de GMST contra `astropy.time.Time.sidereal_time('mean', 'greenwich')` sobre 1 000 fechas aleatorias del siglo XXI (error medio ~0.0012°, máximo < 0.003°).

### Documentación

- [docs/mathematics/stereographic_projection.md](docs/mathematics/stereographic_projection.md)
- [docs/astrolabe/anatomy.md](docs/astrolabe/anatomy.md)
- [docs/fabrication/laser_cutting.md](docs/fabrication/laser_cutting.md)
- [examples/precision_experiment.md](examples/precision_experiment.md)

### Licencia

El código y la documentación originales de este repositorio están dedicados al dominio público bajo [CC0 1.0 Universal](LICENSE). Las dependencias de terceros (`numpy`, `scipy`, `astropy`, `svgwrite`, `typer`, `pydantic` y herramientas de desarrollo) conservan sus respectivas licencias.

---

## English

Python library and CLI for positional astronomy calculations, polar stereographic projection (Northern and Southern Hemispheres), and SVG plate generation for planispheric astrolabes (`mater`, `tympan`, `rete`, and `rule`). The repository also includes a fully offline static web simulator (`index.html`).

### Modules

- `astrolabium.astronomy`: Julian Date (JD), Greenwich Mean Sidereal Time (GMST) and Local Sidereal Time (LST), coordinate transformations between ecliptic, equatorial, and horizontal systems, and simplified solar ecliptic longitude.
- `astrolabium.projection`: forward and inverse stereographic projection from the South Celestial Pole (northern latitudes) or North Celestial Pole (southern latitudes), including exact circle projection.
- `astrolabium.instrument`: geometry for `Tympan` (tropics, equator, horizon, almucantars, azimuth arcs) and `Rete` (ecliptic and stars).
- `astrolabium.generators`: vector SVG export via `svgwrite`.
- `astrolabium.cli`: command-line interface (`plate`, `rete`, `build`).

### Installation

Requires Python >= 3.9.

```bash
git clone https://github.com/lorenhey/astrolabium.git
cd astrolabium
python -m venv venv
source venv/bin/activate  # Windows PowerShell: .\venv\Scripts\Activate.ps1
pip install -e ".[dev]"
```

### Usage

#### CLI

```bash
# Generate a tympan plate for a given latitude (example: La Plata)
astrolabium plate --latitude -34.92 --output tympan_laplata.svg

# Generate a rete for the southern or northern hemisphere
astrolabium rete --hemisphere south --output rete_south.svg

# Generate all parts (mater, tympan, rete, rule)
astrolabium build --latitude -34.92 --output-dir build/laplata
```

#### Python

```python
from astrolabium.projection import StereographicProjector
from astrolabium.instrument import Tympan
from astrolabium.generators import SVGGenerator

proj = StereographicProjector(R_eq=100.0, hemisphere="south")
tympan = Tympan(latitude=-34.92, projector=proj)
SVGGenerator("tympan.svg", R_eq=100.0).draw_tympan(tympan)
```

### Testing and Validation

```bash
pytest tests/
python scripts/validate.py
```

`scripts/validate.py` compares the GMST computation against `astropy.time.Time.sidereal_time('mean', 'greenwich')` over 1,000 random dates in the 21st century (mean error ~0.0012°, maximum < 0.003°).

### Documentation

- [docs/mathematics/stereographic_projection.md](docs/mathematics/stereographic_projection.md)
- [docs/astrolabe/anatomy.md](docs/astrolabe/anatomy.md)
- [docs/fabrication/laser_cutting.md](docs/fabrication/laser_cutting.md)
- [examples/precision_experiment.md](examples/precision_experiment.md)

### License

The original code and documentation in this repository are dedicated to the public domain under [CC0 1.0 Universal](LICENSE). Third-party dependencies (`numpy`, `scipy`, `astropy`, `svgwrite`, `typer`, `pydantic`, and development tools) retain their respective licenses.
