/**
 * Astrolabium - Modelado Geométrico e Instrumental del Astrolabio / Astrolabe Geometric & Instrument Model
 *
 * Modela las cuatro capas físicas del instrumento / Models the four physical layers of the instrument:
 * 1. Mater (Madre): Limbo graduado en 360° y 24 h / Graduated 360° & 24h limb, throne, and suspension ring.
 * 2. Tympan (Tímpano): Placa de latitud con trópicos, ecuador, horizonte, crepúsculo, almucantarates y acimutes /
 *    Latitude plate with tropics, equator, horizon, twilight, almucantars, and azimuth arcs.
 * 3. Rete (Araña): Red celeste con eclíptica zodiacal y punteros estelares / Rotating ecliptic ring and star pointers.
 * 4. Rule y Alidade (Regla delantera y Alhidada trasera con pínulas y cuadrado de sombras) / Front Rule and back Alidade.
 */

import { StereographicProjector } from './projection.js';
import {
  OBLIQUITY_J2000,
  ASTROLABE_STARS,
  ZODIAC_SIGNS,
  eclipticToEquatorial
} from './astronomy.js';

export class AstrolabeModel {
  constructor(latitude = -34.92, Req = 140) {
    this.Req = Req;
    this.latitude = latitude;
    this.hemisphere = latitude >= 0 ? 'north' : 'south';
    this.projector = new StereographicProjector(Req, this.hemisphere);
    this.obliquity = OBLIQUITY_J2000;
  }

  setLatitude(lat) {
    this.latitude = Math.max(-89.5, Math.min(89.5, lat));
    this.hemisphere = this.latitude >= 0 ? 'north' : 'south';
    this.projector.setHemisphere(this.hemisphere);
  }

  setReq(Req) {
    this.Req = Req;
    this.projector.setReq(Req);
  }

  // --- 1. LÍMITES Y CÍRCULOS FUNDAMENTALES ---

  getEquatorRadius() {
    return this.projector.decToRadius(0.0);
  }

  getTropicOfCancerRadius() {
    return this.projector.decToRadius(this.obliquity);
  }

  getTropicOfCapricornRadius() {
    return this.projector.decToRadius(-this.obliquity);
  }

  /**
   * Radio exterior de la placa del tímpano (el trópico más exterior).
   * En el hemisferio norte: Trópico de Capricornio (-23.44°).
   * En el hemisferio sur: Trópico de Cáncer (+23.44°).
   */
  getOuterTympanRadius() {
    return this.hemisphere === 'north'
      ? this.getTropicOfCapricornRadius()
      : this.getTropicOfCancerRadius();
  }

  /**
   * Radio del trópico interior (el más cercano al polo central).
   */
  getInnerTropicRadius() {
    return this.hemisphere === 'north'
      ? this.getTropicOfCancerRadius()
      : this.getTropicOfCapricornRadius();
  }

  // --- 2. TÍMPANO (CLIMA O PLACA DE LATITUD) ---

  getHorizon() {
    return this.getAlmucantar(0.0);
  }

  getTwilightCircle(altitude = -18.0) {
    return this.getAlmucantar(altitude);
  }

  /**
   * Círculo de altitud igual (Almucantarate).
   * Centro celeste en el Cenit (dec = latitud, RA = 90°).
   * Radio angular = 90° - altitud.
   */
  getAlmucantar(altitudeDeg) {
    const zenithDec = this.latitude;
    const zenithRa = 90.0;
    const angularRadius = 90.0 - altitudeDeg;
    return this.projector.projectCircle(zenithRa, zenithDec, angularRadius);
  }

  getAlmucantarList(stepDeg = 5) {
    const list = [];
    for (let alt = 0; alt <= 85; alt += stepDeg) {
      try {
        const circle = this.getAlmucantar(alt);
        if (Number.isFinite(circle.rProj) && Number.isFinite(circle.xc) && Number.isFinite(circle.yc)) {
          list.push({ alt, ...circle });
        }
      } catch {
        // Ignorar si el círculo pasa por el polo de proyección (ej. horizonte en el ecuador)
      }
    }
    return list;
  }

  /**
   * Arcos de acimut (círculos ortogonales al horizonte que van del Cenit al Nadir).
   */
  getAzimuthCircle(azimuthDeg) {
    const zenithDec = this.latitude;
    const nadirDec = -this.latitude;
    const zenithRa = 90.0;
    const nadirRa = 270.0;

    const z = this.projector.projectEquatorial(zenithRa, zenithDec);
    const n = this.projector.projectEquatorial(nadirRa, nadirDec);

    const midY = (z.y + n.y) / 2.0;
    const halfDist = (z.y - n.y) / 2.0;

    const azRad = azimuthDeg * (Math.PI / 180.0);
    const xc = halfDist * Math.tan(azRad);
    const yc = midY;
    const r = Math.hypot(xc, z.y - yc);

    return { az: azimuthDeg, xc, yc, rProj: r };
  }

  getAzimuthList(stepDeg = 15) {
    const list = [];
    if (Math.abs(this.latitude) < 1.0) return list;
    for (let az = stepDeg; az < 180; az += stepDeg) {
      if (az === 90) continue;
      try {
        const circ = this.getAzimuthCircle(az);
        if (Number.isFinite(circ.rProj) && circ.rProj < this.Req * 250) {
          list.push(circ);
        }
      } catch {
        // Singularidad cercana a polos o ecuador
      }
    }
    return list;
  }

  // --- 3. ARAÑA (RETE) ---

  getEclipticCircle() {
    const centerRa = this.hemisphere === 'north' ? 270.0 : 90.0;
    const centerDec = this.hemisphere === 'north'
      ? (90.0 - this.obliquity)
      : (this.obliquity - 90.0);

    return this.projector.projectCircle(centerRa, centerDec, 90.0);
  }

  /**
   * Posiciones proyectadas de los 12 signos del zodíaco a lo largo del anillo de la eclíptica.
   */
  getZodiacMarkings() {
    const markings = [];
    for (let lon = 0; lon < 360; lon += 5) {
      const eq = eclipticToEquatorial(lon, 0, this.obliquity);
      const proj = this.projector.projectEquatorial(eq.ra, eq.dec);
      const isSignBoundary = lon % 30 === 0;
      const isSignMidpoint = lon % 30 === 15;
      const signIndex = Math.floor(lon / 30);
      const sign = ZODIAC_SIGNS[signIndex];

      markings.push({
        lon,
        x: proj.x,
        y: proj.y,
        isSignBoundary,
        isSignMidpoint,
        sign: sign.name,
        abbr: sign.abbr
      });
    }
    return markings;
  }

  getProjectedStars() {
    const rLimit = this.getOuterTympanRadius() * 1.03;
    const projected = [];

    ASTROLABE_STARS.forEach(s => {
      const proj = this.projector.projectEquatorial(s.ra, s.dec);
      if (proj.r <= rLimit && proj.r > 2) {
        projected.push({
          ...s,
          x: proj.x,
          y: proj.y,
          dist: proj.r
        });
      }
    });

    return projected;
  }

  // --- 4. DORSO DEL ASTROLABIO (CUADRADO DE SOMBRAS) ---

  getShadowSquareGeometry(size = 80) {
    return {
      size,
      half: size / 2,
      points: 12,
      step: size / 24
    };
  }
}
