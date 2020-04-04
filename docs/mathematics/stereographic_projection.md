# Proyección estereográfica / Stereographic Projection

[Español](#español) · [English](#english)

---

## Español

El fundamento geométrico del astrolabio planisférico es la proyección estereográfica polar.

### Concepto de la proyección

La proyección estereográfica mapea una esfera sobre un plano. Para un **astrolabio septentrional** estándar, el punto de proyección es el Polo Sur Celeste (SCP, $\delta = -90^\circ$), y el plano de proyección es paralelo al ecuador celeste.

Dada una estrella con ascensión recta $\alpha$ y declinación $\delta$, su distancia radial $r = R(\delta)$ desde el centro del astrolabio (el Polo Norte Celeste proyectado) está dada por:

$$R(\delta) = R_{eq} \tan\left(\frac{90^\circ - \delta}{2}\right)$$

donde $R_{eq}$ es el radio arbitrario del ecuador celeste en el instrumento.

Para un **astrolabio austral** (por ejemplo, para La Plata, latitud $-34.92^\circ$), el punto de proyección es el Polo Norte Celeste (NCP) y el centro del instrumento pasa a ser el SCP. La función radial se convierte en:

$$R(\delta) = R_{eq} \tan\left(\frac{90^\circ + \delta}{2}\right)$$

### Propiedad conforme (preservación de ángulos)

La proyección estereográfica es conforme: el ángulo entre dos curvas que se intersectan sobre la esfera celeste se conserva en el plano proyectado. Esto permite leer ángulos de acimut y ángulos horarios directamente sobre el limbo del astrolabio sin distorsión angular.

### Preservación de círculos

Una propiedad central para la construcción física de un astrolabio es que **los círculos sobre la esfera proyectan como círculos en el plano** (salvo que atraviesen el polo de proyección, en cuyo caso proyectan como rectas).

Gracias a esta propiedad, no hace falta trazar punto por punto el Trópico de Cáncer, la eclíptica o el horizonte local: basta calcular el centro y el radio proyectados para dibujarlos con un compás o mediante un elemento SVG `<circle>`.

#### Almucantarates (círculos de altura constante)

Un almucantarate de altura $h$ es un círculo menor sobre la esfera celeste centrado en el cenit, con radio angular $90^\circ - h$. En ASTROLABIUM se calculan las intersecciones de este círculo con el meridiano local, se obtienen las coordenadas proyectadas $y$ de ambas intersecciones y, a partir de ellas, se determinan directamente el centro y el radio del círculo proyectado.

#### Círculos de acimut

Las líneas de acimut son círculos máximos que pasan por el cenit y el nadir. Como solo atraviesan el polo de proyección cuando el observador se encuentra en el ecuador, en el caso general proyectan como arcos de circunferencia. Los centros de todos los círculos de acimut se alinean sobre una única recta: la mediatriz del segmento que une el cenit y el nadir proyectados.

---

## English

The geometric foundation of the planispheric astrolabe lies in polar stereographic projection.

### The Projection Concept

Stereographic projection maps a sphere onto a plane. For a standard **Northern Astrolabe**, the projection point is the South Celestial Pole (SCP, $\delta = -90^\circ$), and the projection plane is parallel to the celestial equator.

Given a star with Right Ascension $\alpha$ and Declination $\delta$, its radial distance $r = R(\delta)$ from the center of the astrolabe (the projected North Celestial Pole) is given by:

$$R(\delta) = R_{eq} \tan\left(\frac{90^\circ - \delta}{2}\right)$$

where $R_{eq}$ is the arbitrary radius of the celestial equator on the instrument.

For a **Southern Astrolabe** (e.g., for La Plata, latitude $-34.92^\circ$), the projection point is the North Celestial Pole (NCP), and the center of the instrument becomes the SCP. The radius function becomes:

$$R(\delta) = R_{eq} \tan\left(\frac{90^\circ + \delta}{2}\right)$$

### Conformal Property (Angle Preservation)

Stereographic projection is conformal: the angle between two intersecting curves on the celestial sphere is preserved in the projection. This means azimuth angles and hour angles can be read directly off the rim of the astrolabe without angular distortion.

### Circle Preservation

A key property for the physical construction of an astrolabe is that **circles on the sphere project to circles on the plane** (unless they pass through the projection pole, in which case they project to straight lines).

Because of this property, there is no need to plot points continuously to draw the Tropic of Cancer, the Ecliptic, or the local horizon. Only their projected centers and radii are needed, allowing them to be drawn with a compass or an SVG `<circle>` element.

#### Almucantars (Circles of Constant Altitude)

An almucantar for altitude $h$ is a small circle on the celestial sphere centered at the zenith, with an angular radius of $90^\circ - h$. In ASTROLABIUM, the intersections of this circle with the local meridian are computed, the projected $y$-coordinates of those intersections are obtained, and the center and radius of the resulting projected circle follow directly.

#### Azimuth Circles

Azimuth lines are great circles passing through the zenith and nadir. Because they pass through the projection pole only when the observer is at the equator, they generally project as circular arcs. The centers of all azimuth circles lie on a single straight line: the perpendicular bisector of the line segment connecting the projected zenith and nadir.
