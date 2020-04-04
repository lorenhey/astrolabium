# Experimento: precisión geométrica vs. tamaño del astrolabio / Experiment: Geometric Precision vs. Astrolabe Size

[Español](#español) · [English](#english)

---

## Español

Un astrolabio físico es una computadora analógica. A diferencia de ASTROLABIUM ejecutándose en Python con aritmética de punto flotante de 64 bits, un astrolabio físico de latón o madera está limitado por su diámetro y por la nitidez de sus líneas grabadas.

### El experimento

¿Cuál es la precisión angular esperada de un astrolabio estándar de 20 cm (200 mm) de diámetro al medir la altura de una estrella, suponiendo que el observador puede leer una división con una precisión de $\pm 0.5\text{ mm}$?

#### Análisis

1. El limbo (borde exterior) de la madre tiene un radio aproximado de $100\text{ mm}$.
2. La circunferencia del limbo es $2 \pi R \approx 628\text{ mm}$.
3. Los $360^\circ$ se distribuyen sobre $628\text{ mm}$, es decir, $1^\circ \approx 1.74\text{ mm}$.
4. Si un usuario alinea la alhidada con una incertidumbre de $\pm 0.5\text{ mm}$, el error angular de lectura resulta $\pm \frac{0.5}{1.74} \approx \pm 0.28^\circ$.

En consecuencia, un astrolabio de 20 cm permite leer mediciones como máximo con una resolución del orden de un cuarto o un tercio de grado.

#### Conclusión

Las pruebas digitales contra `astropy` muestran un error matemático interno de $\sim 0.002^\circ$ para GMST y $< 0.0001^\circ$ para las proyecciones geométricas. El software es aproximadamente **100 veces más preciso** que el instrumento físico que modela; por lo tanto, cualquier discrepancia práctica responde a tolerancias de fabricación y error de lectura, y no a la geometría subyacente.

---

## English

A physical astrolabe is an analog computer. Unlike ASTROLABIUM running in Python with 64-bit floating-point precision, a physical brass or wood astrolabe is limited by its physical diameter and the sharpness of its engraved lines.

### The Experiment

What is the expected angular precision of a standard 20 cm (200 mm) diameter astrolabe when measuring the altitude of a star, assuming the user can read a line to a precision of $\pm 0.5\text{ mm}$?

#### Analysis

1. The limb (outer edge) of the mater has a radius of roughly $100\text{ mm}$.
2. The circumference of the limb is $2 \pi R \approx 628\text{ mm}$.
3. $360^\circ$ are mapped onto $628\text{ mm}$, meaning $1^\circ \approx 1.74\text{ mm}$.
4. If a user can align the alidade to the nearest $0.5\text{ mm}$, the angular reading error is $\pm \frac{0.5}{1.74} \approx \pm 0.28^\circ$.

Thus, a 20 cm astrolabe can at best give measurements to the nearest quarter or third of a degree.

#### Conclusion

Digital cross-checks against `astropy` show an internal mathematical error of $\sim 0.002^\circ$ for GMST and $< 0.0001^\circ$ for geometric projections. The software is therefore roughly **100 times more precise** than the physical instrument it models, meaning practical discrepancies stem from fabrication and reading tolerances rather than the underlying geometry.
