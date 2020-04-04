"""Interfaz de línea de comandos de ASTROLABIUM. / Command-line interface for ASTROLABIUM."""

import typer
import os
from astrolabium.projection import StereographicProjector
from astrolabium.instrument import Tympan, Rete
from astrolabium.generators import SVGGenerator

app = typer.Typer(
    help="Generador de planos SVG y cálculos para astrolabios planisféricos. / SVG plate generator and calculations for planispheric astrolabes."
)

@app.command(name="plate")
def plate(
    latitude: float = typer.Option(..., help="Latitud del observador en grados. / Latitude of the observer (degrees)."),
    output: str = typer.Option("tympan.svg", help="Archivo SVG de salida. / Output SVG filename."),
    radius: float = typer.Option(100.0, help="Radio ecuatorial en unidades arbitrarias. / Equatorial radius in arbitrary units."),
):
    """Genera el plano SVG de un tímpano para una latitud dada. / Generate an SVG tympan plate for a given latitude."""
    hemisphere = 'north' if latitude >= 0 else 'south'
    projector = StereographicProjector(R_eq=radius, hemisphere=hemisphere)
    tympan = Tympan(latitude=latitude, projector=projector)
    generator = SVGGenerator(filename=output, R_eq=radius)
    generator.draw_tympan(tympan)
    typer.echo(f"Tímpano generado para latitud {latitude} en {output} / Generated plate for latitude {latitude} at {output}")

@app.command(name="rete")
def rete(
    output: str = typer.Option("rete.svg", help="Archivo SVG de salida. / Output SVG filename."),
    radius: float = typer.Option(100.0, help="Radio ecuatorial en unidades arbitrarias. / Equatorial radius in arbitrary units."),
    hemisphere: str = typer.Option("north", help="Hemisferio: north o south. / Hemisphere: north or south."),
):
    """Genera el plano SVG de la araña (rete) para un hemisferio. / Generate an SVG rete for a hemisphere."""
    projector = StereographicProjector(R_eq=radius, hemisphere=hemisphere)
    rete_obj = Rete(projector=projector)
    stars = [("Sirius", 101.287, -16.716, -1.46), ("Betelgeuse", 88.793, 7.407, 0.5), ("Rigel", 78.634, -8.201, 0.12), ("Aldebaran", 68.98, 16.509, 0.85), ("Vega", 279.233, 38.783, 0.03), ("Arcturus", 213.915, 19.182, -0.04)]
    for name, ra, dec, mag in stars: rete_obj.add_star(name, ra, dec, mag)
    generator = SVGGenerator(filename=output, R_eq=radius)
    generator.draw_rete(rete_obj)
    typer.echo(f"Araña generada para hemisferio {hemisphere} en {output} / Generated rete for {hemisphere} hemisphere at {output}")

@app.command(name="build")
def build(
    latitude: float = typer.Option(..., help="Latitud del observador en grados. / Latitude of the observer (degrees)."),
    output_dir: str = typer.Option("build", help="Directorio de salida. / Output directory."),
    radius: float = typer.Option(100.0, help="Radio ecuatorial en unidades arbitrarias. / Equatorial radius in arbitrary units."),
):
    """Genera el juego completo de planos SVG (mater, tympan, rete, rule). / Build the complete set of SVG plates (mater, tympan, rete, rule)."""
    if not os.path.exists(output_dir): os.makedirs(output_dir)
    hemisphere = 'north' if latitude >= 0 else 'south'
    projector = StereographicProjector(R_eq=radius, hemisphere=hemisphere)
    
    tympan = Tympan(latitude=latitude, projector=projector)
    gen_t = SVGGenerator(filename=os.path.join(output_dir, "tympan.svg"), R_eq=radius)
    gen_t.draw_tympan(tympan)
    
    rete_obj = Rete(projector=projector)
    stars = [("Sirius", 101.287, -16.716, -1.46), ("Betelgeuse", 88.793, 7.407, 0.5), ("Rigel", 78.634, -8.201, 0.12), ("Aldebaran", 68.98, 16.509, 0.85), ("Vega", 279.233, 38.783, 0.03), ("Arcturus", 213.915, 19.182, -0.04)]
    for name, ra, dec, mag in stars: rete_obj.add_star(name, ra, dec, mag)
    gen_r = SVGGenerator(filename=os.path.join(output_dir, "rete.svg"), R_eq=radius)
    gen_r.draw_rete(rete_obj)
    
    gen_m = SVGGenerator(filename=os.path.join(output_dir, "mater.svg"), R_eq=radius)
    gen_m.draw_mater(tympan)
    
    gen_ru = SVGGenerator(filename=os.path.join(output_dir, "rule.svg"), R_eq=radius)
    gen_ru.draw_rule(radius, projector)
    
    typer.echo(f"Astrolabio completo generado para latitud {latitude} en {output_dir}/ / Built complete astrolabe for latitude {latitude} in {output_dir}/")

@app.command(name="simulate")
def simulate():
    """Simulación por CLI (pendiente de implementación). / CLI simulation (not yet implemented)."""
    typer.echo("Simulación por CLI aún no implementada. / CLI simulation not yet implemented.")

if __name__ == "__main__":
    app()
