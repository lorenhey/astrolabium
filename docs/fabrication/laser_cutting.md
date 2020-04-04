# Fabricación: corte láser / Fabrication: Laser Cutting

[Español](#español) · [English](#english)

---

## Español

ASTROLABIUM está diseñado para generar archivos vectoriales utilizables directamente en la fabricación de un astrolabio físico.

### De lo digital a lo físico

El comando CLI `astrolabium build` genera el juego completo de archivos SVG:

1. `mater.svg`
2. `tympan.svg`
3. `rete.svg`
4. `rule.svg`

#### Consideraciones para corte láser

1. **Materiales**:
   - **Latón / cobre**: para un acabado tradicional, se puede cortar acrílico y pintarlo, o bien usar un láser de fibra para grabado y corte directo sobre metal.
   - **Madera (terciada / MDF)**: una opción económica y accesible. Como la araña (*rete*) es delicada, se recomienda madera terciada de buena calidad de 3 mm.
   - **Acrílico**: el acrílico transparente para la araña ofrece una variante práctica que permite ver el tímpano completo sin necesidad de calar grandes zonas vacías.

2. **Colores de trazo (convención estándar)**:
   - Abrí los archivos SVG en software vectorial como Inkscape o Illustrator.
   - Asigná color **rojo** (trazo de 0.01 mm o *hairline*) a todas las trayectorias de corte (círculos exteriores, calados de la araña).
   - Asigná color **negro** para grabado raster o **azul** para grabado vectorial a todas las líneas, textos y escalas.

3. **Perno central**:
   Los archivos SVG generados incluyen un pequeño círculo central. Ajustá el diámetro de ese orificio en tu software vectorial para que coincida exactamente con el perno, tornillo o remache de latón elegido para el eje central.

### Tolerancias

Un astrolabio es una computadora analógica. Su precisión depende de:

- La concentricidad y alineación del orificio central.
- La nitidez del grabado (trazos más finos permiten lecturas más precisas).
- La fricción de la araña y la regla (deben mantener su posición pero girar con suavidad).

---

## English

ASTROLABIUM is designed to generate files that can be directly used for manufacturing a physical astrolabe.

### Digital to Physical

The CLI command `astrolabium build` generates a complete suite of SVG files:

1. `mater.svg`
2. `tympan.svg`
3. `rete.svg`
4. `rule.svg`

#### Laser Cutting Considerations

1. **Materials**:
   - **Brass/Copper**: for a traditional feel, you can laser-cut acrylic and paint it, or use a fiber laser for direct metal engraving and cutting.
   - **Wood (Plywood/MDF)**: a lower-cost and widely accessible material. Because the rete is delicate, high-quality 3 mm plywood is recommended.
   - **Acrylic**: transparent acrylic for the rete provides a practical modern alternative, keeping the entire tympan visible without needing to cut out large open areas.

2. **Line Colors (Standard Convention)**:
   - Load the SVG files in vector software such as Inkscape or Illustrator.
   - Set all cutting paths (outer circles, rete cutouts) to **Red** (0.01 mm or hairline stroke).
   - Set all engraving paths (lines, text, scales) to **Black** for raster engraving or **Blue** for vector engraving.

3. **Center Pin**:
   The generated SVGs include a small central circle. Size this hole in your vector software to match the exact diameter of the brass pin, bolt, or rivet used for the central axis.

### Tolerances

An astrolabe is an analog computer. Its accuracy depends on:

- The alignment of the central hole.
- The sharpness of the engraving (thinner lines yield more precise readings).
- The friction of the rete and rule (they should hold their position while rotating smoothly).
