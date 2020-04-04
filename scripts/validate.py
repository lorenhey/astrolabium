"""Validación cruzada de GMST contra Astropy sobre 1 000 casos aleatorios.

Cross-validation of GMST against Astropy across 1,000 random cases.
"""

import math
import random
from datetime import datetime, timezone, timedelta
from astropy.time import Time
from astropy.coordinates import EarthLocation, AltAz, SkyCoord
from astropy import units as u
from astrolabium.astronomy import get_julian_date, get_local_sidereal_time, equatorial_to_horizontal

def validate():
    print("Ejecutando validación cruzada sobre 1 000 casos aleatorios... / Running cross-validation of 1000 random cases...")
    max_error = 0.0
    sum_error = 0.0
    
    for _ in range(1000):
        lat = random.uniform(-90, 90)
        lon = random.uniform(-180, 180)
        ra = random.uniform(0, 360)
        dec = random.uniform(-90, 90)
        
        # Fecha aleatoria del siglo XXI / Random date in the 21st century
        dt = datetime(2000, 1, 1, tzinfo=timezone.utc) + timedelta(days=random.uniform(0, 36500))
        
        jd = get_julian_date(dt)
        lst = get_local_sidereal_time(jd, lon)
        alt, az = equatorial_to_horizontal(ra, dec, lst, lat)
        
        t = Time(jd, format='jd')
        astro_gmst = t.sidereal_time('mean', 'greenwich').degree
        our_gmst = get_local_sidereal_time(jd, 0)
        
        err = abs((astro_gmst - our_gmst + 180) % 360 - 180)
        max_error = max(max_error, err)
        sum_error += err

    print(f"Error medio en GMST (grados) / Mean error in GMST (degrees): {sum_error / 1000:.6f}")
    print(f"Error máximo en GMST (grados) / Max error in GMST (degrees): {max_error:.6f}")
    
    print("Validación cruzada completada. / Cross-validation complete.")

if __name__ == '__main__':
    validate()
