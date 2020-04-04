/**
 * Astrolabium - Renderizador Gráfico en Canvas y Exportador SVG / Canvas Renderer & SVG Exporter
 *
 * Trazo geométrico en estilo plancha grabada clásica / Classic engraved-plate vector rendering:
 * - Claro / Light: tinta negra sobre blanco (#ffffff) con línea de fe carmín.
 * - Oscuro / Dark: trazo blanco/grafito claro sobre negro (#000000) con línea de fe bermellón.
 * - Anverso / Front: Madre (360° y 24h), Tímpano, Araña y Regla / Mater, Tympan, Rete, and Rule.
 * - Reverso / Back: Cuadrantes de altitud (0°-90°), Cuadrado de Sombras (12 dígitos) y Alhidada / Shadow Square & Alidade.
 * - Exportación SVG a escala nominal de 200 mm / Parametric 200 mm SVG export for laser cutting.
 */

import { eclipticToEquatorial } from './astronomy.js';

const PALETTES = {
  light: {
    canvasBg: '#ffffff',
    limbBg: '#f2f2f2',
    plateBg: '#ffffff',
    ink: '#000000',
    inkStrong: '#000000',
    inkSecondary: '#333333',
    inkMuted: '#666666',
    inkFaint: '#aaaaaa',
    almucantarMinor: '#999999',
    almucantarMajor: '#444444',
    azimuthLine: '#b8b8b8',
    twilightLine: '#888888',
    eclipticFill: 'rgba(255, 255, 255, 0.82)',
    eclipticStroke: '#000000',
    reteArc: '#222222',
    starFill: '#000000',
    labelHalo: '#ffffff',
    ruleFill: 'rgba(245, 245, 245, 0.84)',
    fiducial: '#a61c1c',
    sunColor: '#a61c1c',
    pinFill: '#ffffff'
  },
  dark: {
    canvasBg: '#000000',
    limbBg: '#121212',
    plateBg: '#000000',
    ink: '#ffffff',
    inkStrong: '#ffffff',
    inkSecondary: '#cccccc',
    inkMuted: '#888888',
    inkFaint: '#4a4a4a',
    almucantarMinor: '#444444',
    almucantarMajor: '#888888',
    azimuthLine: '#383838',
    twilightLine: '#666666',
    eclipticFill: 'rgba(0, 0, 0, 0.82)',
    eclipticStroke: '#e6e6e6',
    reteArc: '#d4d4d4',
    starFill: '#ffffff',
    labelHalo: '#000000',
    ruleFill: 'rgba(20, 20, 20, 0.84)',
    fiducial: '#e05555',
    sunColor: '#e05555',
    pinFill: '#000000'
  }
};

function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

export class AstrolabeRenderer {
  constructor(canvasElement, model) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.model = model;
    this.theme = 'light';

    this.state = {
      viewMode: 'front', // 'front' | 'back'
      reteRotationDeg: 0,
      ruleRotationDeg: 90,
      alidadeRotationDeg: 45,
      sunLongitudeDeg: 0,
      showAlmucantars: true,
      showAzimuths: true,
      showStarLabels: true,
      showSun: true
    };

    this.isDragging = false;
    this.dragTarget = null;
    this.dragStartAngle = 0;
    this.startElemAngle = 0;

    this.initEvents();
    this.resize();
  }

  setTheme(resolvedTheme) {
    this.theme = resolvedTheme === 'dark' ? 'dark' : 'light';
    this.render();
  }

  getPalette() {
    return PALETTES[this.theme] || PALETTES.light;
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    const size = Math.max(280, Math.min(rect.width || 620, rect.height || 620));

    this.canvas.width = Math.round(size * dpr);
    this.canvas.height = Math.round(size * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.size = size;
    this.baseRadius = size * 0.375;
    this.centerX = size / 2;
    this.centerY = size * 0.535; // Deja margen superior suficiente para trono y anilla sin recorte

    // Escala Req para que el trópico exterior coincida con el borde interior del limbo
    this.model.setReq(this.baseRadius * 0.65);

    this.render();
  }

  initEvents() {
    window.addEventListener('resize', () => this.resize());

    const getPointFromEvent = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: clientX - rect.left - this.centerX,
        y: clientY - rect.top - this.centerY
      };
    };

    const handlePointerDown = (e) => {
      const pt = getPointFromEvent(e);
      const dist = Math.hypot(pt.x, pt.y);
      const angle = Math.atan2(pt.y, pt.x) * (180 / Math.PI);

      if (dist <= this.baseRadius * 1.15) {
        this.isDragging = true;
        this.dragStartAngle = angle;

        if (this.state.viewMode === 'front') {
          const rawDiff = normalizeDeg(angle - this.state.ruleRotationDeg + 180) - 180;
          if (Math.abs(rawDiff) < 16) {
            this.dragTarget = 'rule';
            this.startElemAngle = this.state.ruleRotationDeg;
          } else {
            this.dragTarget = 'rete';
            this.startElemAngle = this.state.reteRotationDeg;
          }
        } else {
          this.dragTarget = 'alidade';
          this.startElemAngle = this.state.alidadeRotationDeg;
        }

        this.canvas.style.cursor = 'grabbing';
        e.preventDefault();
      }
    };

    const handlePointerMove = (e) => {
      if (!this.isDragging || !this.dragTarget) return;
      const pt = getPointFromEvent(e);
      const currentAngle = Math.atan2(pt.y, pt.x) * (180 / Math.PI);
      const delta = currentAngle - this.dragStartAngle;

      if (this.dragTarget === 'rete') {
        this.state.reteRotationDeg = normalizeDeg(this.startElemAngle + delta);
      } else if (this.dragTarget === 'rule') {
        this.state.ruleRotationDeg = normalizeDeg(this.startElemAngle + delta);
      } else if (this.dragTarget === 'alidade') {
        this.state.alidadeRotationDeg = normalizeDeg(this.startElemAngle + delta);
      }

      this.render();
      if (this.onAngleChange) {
        this.onAngleChange({
          rete: this.state.reteRotationDeg,
          rule: this.state.ruleRotationDeg,
          alidade: this.state.alidadeRotationDeg
        });
      }
    };

    const handlePointerUp = () => {
      if (this.isDragging) {
        this.isDragging = false;
        this.dragTarget = null;
        this.canvas.style.cursor = 'grab';
      }
    };

    this.canvas.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    this.canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
  }

  render() {
    const { ctx, size, centerX, centerY } = this;
    if (!size) return;

    const p = this.getPalette();
    ctx.fillStyle = p.canvasBg;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(centerX, centerY);

    if (this.state.viewMode === 'front') {
      this.drawFront(p);
    } else {
      this.drawBack(p);
    }

    ctx.restore();
  }

  // =========================================================================
  // FRENTE DEL ASTROLABIO: MADRE, TÍMPANO, ARAÑA Y REGLA
  // =========================================================================

  drawFront(p) {
    this.drawThrone(p);
    this.drawMaterLimb(p);
    this.drawTympan(p);
    this.drawRete(p);
    this.drawRule(p);
    this.drawCentralPin(p);
  }

  drawThrone(p) {
    const { ctx, baseRadius } = this;
    const rLimb = baseRadius * 1.14;
    const crownH = baseRadius * 0.11;
    const ringR = baseRadius * 0.048;
    const ringCenterY = -rLimb - crownH - ringR * 0.65;

    ctx.save();
    ctx.fillStyle = p.limbBg;
    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 1.6;

    // Trono clásico simplificado (silueta arquitectónica sobria)
    ctx.beginPath();
    ctx.moveTo(-rLimb * 0.28, -rLimb * 0.96);
    ctx.quadraticCurveTo(-rLimb * 0.17, -rLimb - crownH * 0.75, -rLimb * 0.06, -rLimb - crownH);
    ctx.lineTo(rLimb * 0.06, -rLimb - crownH);
    ctx.quadraticCurveTo(rLimb * 0.17, -rLimb - crownH * 0.75, rLimb * 0.28, -rLimb * 0.96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Anilla de suspensión (armilla) completamente dentro del encuadre
    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, ringCenterY, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Perno de la anilla
    ctx.fillStyle = p.plateBg;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -rLimb - crownH * 0.68, baseRadius * 0.016, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  drawMaterLimb(p) {
    const { ctx, baseRadius } = this;
    const rOuter = baseRadius * 1.14;
    const rInner = baseRadius;
    const band = rOuter - rInner;

    ctx.save();

    // Corona circular del limbo
    ctx.fillStyle = p.limbBg;
    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.stroke();

    // Filete separador entre escala de grados y horas romanas
    ctx.strokeStyle = p.inkMuted;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(0, 0, rInner + band * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, rInner, 0, Math.PI * 2);
    ctx.stroke();

    const hours = [
      'XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI',
      'XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'
    ];
    const fontPx = Math.max(8, Math.round(band * 0.34));

    for (let deg = 0; deg < 360; deg++) {
      const angle = (deg - 90) * (Math.PI / 180);
      const isHour = deg % 15 === 0;
      const is5Deg = deg % 5 === 0;

      const r1 = rInner;
      const r2 = isHour
        ? rInner + band * 0.46
        : (is5Deg ? rInner + band * 0.38 : rInner + band * 0.22);

      ctx.strokeStyle = isHour ? p.inkStrong : (is5Deg ? p.inkSecondary : p.inkMuted);
      ctx.lineWidth = isHour ? 1.25 : 0.65;

      ctx.beginPath();
      ctx.moveTo(r1 * Math.cos(angle), r1 * Math.sin(angle));
      ctx.lineTo(r2 * Math.cos(angle), r2 * Math.sin(angle));
      ctx.stroke();

      if (isHour) {
        const hourIdx = deg / 15;
        const rText = rInner + band * 0.72;
        ctx.save();
        ctx.translate(rText * Math.cos(angle), rText * Math.sin(angle));
        ctx.rotate(angle + Math.PI / 2);
        ctx.font = `600 ${fontPx}px Georgia, "Times New Roman", serif`;
        ctx.fillStyle = p.inkStrong;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hours[hourIdx], 0, 0);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  drawTympan(p) {
    const { ctx, model } = this;
    const rOuter = model.getOuterTympanRadius();
    const rInnerTropic = model.getInnerTropicRadius();
    const rEquator = model.getEquatorRadius();

    ctx.save();

    // Recorte circular de la placa del tímpano
    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.clip();

    // Fondo de placa (blanco puro en claro, negro puro en oscuro)
    ctx.fillStyle = p.plateBg;
    ctx.fillRect(-rOuter, -rOuter, rOuter * 2, rOuter * 2);

    // 1. Trópico interior (punteado) y Ecuador Celeste (continuo)
    ctx.strokeStyle = p.inkMuted;
    ctx.lineWidth = 0.9;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, rInnerTropic, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.strokeStyle = p.inkSecondary;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(0, 0, rEquator, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Meridiano local y eje Este-Oeste
    ctx.strokeStyle = p.inkMuted;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -rOuter);
    ctx.lineTo(0, rOuter);
    ctx.moveTo(-rOuter, 0);
    ctx.lineTo(rOuter, 0);
    ctx.stroke();

    // Obtener horizonte para recorte correcto de acimutes
    let horizonCircle = null;
    if (Math.abs(model.latitude) >= 0.5) {
      try {
        horizonCircle = model.getHorizon();
      } catch {
        horizonCircle = null;
      }
    }

    // 3. Arcos de Acimut (recortados por encima del horizonte, como en un astrolabio real)
    if (this.state.showAzimuths && horizonCircle && Number.isFinite(horizonCircle.rProj)) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(horizonCircle.xc, -horizonCircle.yc, horizonCircle.rProj, 0, Math.PI * 2);
      ctx.clip();

      const azimuths = model.getAzimuthList(15);
      ctx.strokeStyle = p.azimuthLine;
      ctx.lineWidth = 0.65;
      azimuths.forEach(az => {
        ctx.beginPath();
        ctx.arc(az.xc, -az.yc, az.rProj, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 4. Almucantarates (círculos de altitud igual)
    if (this.state.showAlmucantars) {
      const almucantars = model.getAlmucantarList(5);
      almucantars.forEach(alm => {
        const isHorizon = alm.alt === 0;
        const isMajor = alm.alt % 15 === 0 && !isHorizon;
        ctx.strokeStyle = isHorizon
          ? p.inkStrong
          : (isMajor ? p.almucantarMajor : p.almucantarMinor);
        ctx.lineWidth = isHorizon ? 1.9 : (isMajor ? 0.95 : 0.55);
        ctx.beginPath();
        ctx.arc(alm.xc, -alm.yc, alm.rProj, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Caso especial: Ecuador (lat ≈ 0°), el horizonte proyecta como recta E-O
      if (!horizonCircle) {
        ctx.strokeStyle = p.inkStrong;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-rOuter, 0);
        ctx.lineTo(rOuter, 0);
        ctx.stroke();
      }

      // Línea de crepúsculo astronómico (-18°)
      try {
        const twi = model.getTwilightCircle(-18);
        if (Number.isFinite(twi.rProj)) {
          ctx.strokeStyle = p.twilightLine;
          ctx.setLineDash([2, 4]);
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.arc(twi.xc, -twi.yc, twi.rProj, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } catch {
        // Ignorar si -18° atraviesa el polo de proyección
      }
    }

    // Borde exterior nítido del tímpano
    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  drawRete(p) {
    const { ctx, model } = this;
    const rot = (this.state.reteRotationDeg * Math.PI) / 180;

    ctx.save();
    ctx.rotate(rot);

    // 1. Anillo excéntrico de la Eclíptica
    const ecl = model.getEclipticCircle();
    const eclR = ecl.rProj;
    const ringHalf = Math.max(5.5, this.baseRadius * 0.032);

    ctx.save();
    // Banda semitransparente de la eclíptica
    ctx.strokeStyle = p.eclipticFill;
    ctx.lineWidth = ringHalf * 2;
    ctx.beginPath();
    ctx.arc(ecl.xc, -ecl.yc, eclR, 0, Math.PI * 2);
    ctx.stroke();

    // Filetes interior y exterior de la eclíptica
    ctx.strokeStyle = p.eclipticStroke;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(ecl.xc, -ecl.yc, eclR - ringHalf, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ecl.xc, -ecl.yc, eclR + ringHalf, 0, Math.PI * 2);
    ctx.stroke();

    // Marcas zodiacales y abreviaturas latinas estándar (sin emojis)
    const zodiacs = model.getZodiacMarkings();
    const zFontPx = Math.max(7, Math.round(ringHalf * 1.15));
    zodiacs.forEach(z => {
      const ang = Math.atan2(-z.y - (-ecl.yc), z.x - ecl.xc);
      if (z.isSignBoundary) {
        const x1 = ecl.xc + (eclR - ringHalf) * Math.cos(ang);
        const y1 = -ecl.yc + (eclR - ringHalf) * Math.sin(ang);
        const x2 = ecl.xc + (eclR + ringHalf) * Math.cos(ang);
        const y2 = -ecl.yc + (eclR + ringHalf) * Math.sin(ang);
        ctx.strokeStyle = p.eclipticStroke;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      } else if (z.isSignMidpoint) {
        ctx.save();
        ctx.translate(z.x, -z.y);
        ctx.rotate(ang + Math.PI / 2);
        ctx.font = `700 ${zFontPx}px Georgia, "Times New Roman", serif`;
        ctx.fillStyle = p.inkStrong;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(z.abbr, 0, 0);
        ctx.restore();
      } else {
        const x1 = ecl.xc + (eclR - ringHalf) * Math.cos(ang);
        const y1 = -ecl.yc + (eclR - ringHalf) * Math.sin(ang);
        const x2 = ecl.xc + (eclR - ringHalf * 0.45) * Math.cos(ang);
        const y2 = -ecl.yc + (eclR - ringHalf * 0.45) * Math.sin(ang);
        ctx.strokeStyle = p.inkMuted;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    });

    // 2. Arco estructural ecuatorial de la Araña
    ctx.strokeStyle = p.reteArc;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, model.getEquatorRadius(), 0, Math.PI);
    ctx.stroke();

    // 3. Punteros de las Estrellas
    const stars = model.getProjectedStars();
    const starFontPx = Math.max(8, Math.round(this.baseRadius * 0.044));

    stars.forEach(s => {
      const pLen = 7;
      const angle = Math.atan2(-s.y, s.x);

      // Puntero aguzado apuntando exactamente a la posición (s.x, -s.y)
      ctx.fillStyle = p.starFill;
      ctx.beginPath();
      ctx.moveTo(s.x, -s.y);
      ctx.lineTo(s.x + pLen * Math.cos(angle - 0.28), -s.y + pLen * Math.sin(angle - 0.28));
      ctx.lineTo(s.x + (pLen + 2.5) * Math.cos(angle), -s.y + (pLen + 2.5) * Math.sin(angle));
      ctx.lineTo(s.x + pLen * Math.cos(angle + 0.28), -s.y + pLen * Math.sin(angle + 0.28));
      ctx.closePath();
      ctx.fill();

      // Punto focal en la punta
      ctx.beginPath();
      ctx.arc(s.x, -s.y, 1.8, 0, Math.PI * 2);
      ctx.fill();

      if (this.state.showStarLabels && s.mag < 1.35) {
        ctx.save();
        ctx.translate(s.x, -s.y);
        ctx.rotate(-rot);
        ctx.font = `italic ${starFontPx}px Georgia, "Times New Roman", serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        // Halo limpio del color de fondo para legibilidad sobre almucantarates
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = p.labelHalo;
        ctx.strokeText(s.name, 6, -4);
        ctx.fillStyle = p.inkStrong;
        ctx.fillText(s.name, 6, -4);
        ctx.restore();
      }
    });

    // 4. Indicador clásico del Sol sobre la eclíptica (círculo con punto central ☉, sin glow)
    if (this.state.showSun) {
      const sunEq = eclipticToEquatorial(this.state.sunLongitudeDeg, 0, model.obliquity);
      const sunProj = model.projector.projectEquatorial(sunEq.ra, sunEq.dec);

      ctx.fillStyle = p.plateBg;
      ctx.strokeStyle = p.sunColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sunProj.x, -sunProj.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = p.sunColor;
      ctx.beginPath();
      ctx.arc(sunProj.x, -sunProj.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  }

  drawRule(p) {
    const { ctx, model } = this;
    const rOuter = model.getOuterTympanRadius() * 1.07;
    const rot = (this.state.ruleRotationDeg * Math.PI) / 180;

    ctx.save();
    ctx.rotate(rot);

    // Regla biselada técnica con línea de fe centrada
    ctx.fillStyle = p.ruleFill;
    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 1.1;

    ctx.beginPath();
    ctx.moveTo(0, -3.2);
    ctx.lineTo(rOuter, -3.2);
    ctx.lineTo(rOuter + 7, 0);
    ctx.lineTo(rOuter, 3.2);
    ctx.lineTo(0, 3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Línea de fe (fiducial)
    ctx.strokeStyle = p.fiducial;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(rOuter + 6, 0);
    ctx.stroke();

    ctx.restore();
  }

  drawCentralPin(p) {
    const { ctx } = this;
    ctx.save();

    ctx.fillStyle = p.pinFill;
    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = p.inkStrong;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // =========================================================================
  // DORSO DEL ASTROLABIO: CUADRANTES DE ALTITUD, CUADRADO DE SOMBRAS Y ALHIDADA
  // =========================================================================

  drawBack(p) {
    const { ctx, baseRadius } = this;
    const rOuter = baseRadius * 1.14;
    const rInner = baseRadius;
    const band = rOuter - rInner;

    this.drawThrone(p);

    ctx.save();

    // 1. Limbo graduado en 4 cuadrantes de altitud (0° en horizonte a 90° en cenit)
    ctx.fillStyle = p.limbBg;
    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 2;
    ctx.stroke();

    const fontPx = Math.max(8, Math.round(band * 0.32));

    for (let deg = 0; deg < 360; deg++) {
      const angle = (deg - 90) * (Math.PI / 180);
      const is10 = deg % 10 === 0;
      const is5 = deg % 5 === 0;

      const r1 = rInner;
      const r2 = is10
        ? rInner + band * 0.48
        : (is5 ? rInner + band * 0.36 : rInner + band * 0.22);

      ctx.strokeStyle = is10 ? p.inkStrong : (is5 ? p.inkSecondary : p.inkMuted);
      ctx.lineWidth = is10 ? 1.2 : 0.65;

      ctx.beginPath();
      ctx.moveTo(r1 * Math.cos(angle), r1 * Math.sin(angle));
      ctx.lineTo(r2 * Math.cos(angle), r2 * Math.sin(angle));
      ctx.stroke();

      if (is10) {
        // 0° en la horizontal (deg = 90 y 270), 90° en la vertical (deg = 0 y 180)
        const distFromHoriz = Math.min(
          Math.abs(deg - 90),
          Math.abs(deg - 270)
        );
        const quadAlt = Math.round(distFromHoriz);
        const rText = rInner + band * 0.74;
        ctx.save();
        ctx.translate(rText * Math.cos(angle), rText * Math.sin(angle));
        ctx.rotate(angle + Math.PI / 2);
        ctx.font = `600 ${fontPx}px "DejaVu Sans Mono", Consolas, monospace`;
        ctx.fillStyle = p.inkStrong;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${quadAlt}`, 0, 0);
        ctx.restore();
      }
    }

    // 2. Disco interior del dorso
    ctx.fillStyle = p.plateBg;
    ctx.beginPath();
    ctx.arc(0, 0, rInner, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Anillo interior de referencia zodiacal
    ctx.strokeStyle = p.inkMuted;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(0, 0, rInner * 0.88, 0, Math.PI * 2);
    ctx.stroke();

    // Ejes horizontal y vertical
    ctx.strokeStyle = p.inkMuted;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -rInner); ctx.lineTo(0, rInner);
    ctx.moveTo(-rInner, 0); ctx.lineTo(rInner, 0);
    ctx.stroke();

    // 3. Cuadrado de Sombras (Shadow Square) en los dos cuadrantes inferiores
    const sqHalf = rInner * 0.44;
    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-sqHalf, 0, sqHalf * 2, sqHalf);

    // Sub-rectángulo interior de la banda de escala
    const tickBand = sqHalf * 0.14;
    ctx.strokeStyle = p.inkMuted;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-sqHalf + tickBand, 0, (sqHalf - tickBand) * 2, sqHalf - tickBand);

    // Graduación de 12 dígitos de sombra
    const sqFontPx = Math.max(7, Math.round(sqHalf * 0.1));
    ctx.font = `600 ${sqFontPx}px "DejaVu Sans Mono", Consolas, monospace`;
    ctx.fillStyle = p.inkSecondary;

    for (let d = 1; d <= 12; d++) {
      const frac = d / 12;
      const major = d % 3 === 0;
      const tickLen = major ? tickBand : tickBand * 0.6;

      ctx.strokeStyle = major ? p.inkStrong : p.inkMuted;
      ctx.lineWidth = major ? 1.0 : 0.65;

      // Umbra Recta (borde inferior, desde el centro hacia ambos lados)
      const xPos = sqHalf * frac;
      ctx.beginPath();
      ctx.moveTo(xPos, sqHalf); ctx.lineTo(xPos, sqHalf - tickLen);
      ctx.moveTo(-xPos, sqHalf); ctx.lineTo(-xPos, sqHalf - tickLen);
      ctx.stroke();

      // Umbra Versa (bordes laterales, desde la horizontal hacia abajo)
      const yPos = sqHalf * frac;
      ctx.beginPath();
      ctx.moveTo(-sqHalf, yPos); ctx.lineTo(-sqHalf + tickLen, yPos);
      ctx.moveTo(sqHalf, yPos); ctx.lineTo(sqHalf - tickLen, yPos);
      ctx.stroke();

      if (major && d < 12) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(String(d), xPos, sqHalf - tickBand - 2);
        ctx.fillText(String(d), -xPos, sqHalf - tickBand - 2);
      }
    }

    // Etiquetas tipográficas limpias sin superposición
    const lblPx = Math.max(7, Math.round(sqHalf * 0.11));
    ctx.font = `600 ${lblPx}px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = p.inkSecondary;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UMBRA RECTA', 0, sqHalf + lblPx * 1.45);

    ctx.save();
    ctx.translate(-sqHalf - lblPx * 1.15, sqHalf * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('UMBRA VERSA', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(sqHalf + lblPx * 1.15, sqHalf * 0.5);
    ctx.rotate(Math.PI / 2);
    ctx.fillText('UMBRA VERSA', 0, 0);
    ctx.restore();

    // 4. Alhidada giratoria con pínulas de mira
    this.drawAlidade(p);

    // 5. Perno central
    this.drawCentralPin(p);

    ctx.restore();
  }

  drawAlidade(p) {
    const { ctx, baseRadius } = this;
    const rOuter = baseRadius * 1.11;
    const rot = (this.state.alidadeRotationDeg * Math.PI) / 180;

    ctx.save();
    ctx.rotate(rot);

    ctx.fillStyle = p.ruleFill;
    ctx.strokeStyle = p.inkStrong;
    ctx.lineWidth = 1.3;

    ctx.beginPath();
    ctx.moveTo(-rOuter, -4.5);
    ctx.lineTo(rOuter, -4.5);
    ctx.lineTo(rOuter + 6, 0);
    ctx.lineTo(rOuter, 4.5);
    ctx.lineTo(-rOuter, 4.5);
    ctx.lineTo(-rOuter - 6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Línea de fe
    ctx.strokeStyle = p.fiducial;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-rOuter - 5, 0);
    ctx.lineTo(rOuter + 5, 0);
    ctx.stroke();

    // Pínulas de mira
    const pinulaDist = rOuter * 0.62;
    [-pinulaDist, pinulaDist].forEach(px => {
      ctx.fillStyle = p.inkStrong;
      ctx.fillRect(px - 2.5, -10, 5, 20);
      ctx.fillStyle = p.plateBg;
      ctx.beginPath();
      ctx.arc(px, 0, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  // =========================================================================
  // EXPORTACIÓN A SVG VECTORIAL PARAMÉTRICO (Escala nominal 200 mm)
  // =========================================================================

  generateLayerSVG(layerName) {
    const { model } = this;
    const rOuterModel = model.getOuterTympanRadius();
    const targetOuterMm = 88; // Radio de placa interior (diámetro total con limbo ≈ 200 mm)
    const scale = targetOuterMm / rOuterModel;
    const sizeMm = 200;
    const center = sizeMm / 2;

    const s = (v) => (v * scale).toFixed(3);

    let svg = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    svg += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sizeMm} ${sizeMm}" width="${sizeMm}mm" height="${sizeMm}mm">\n`;
    svg += `  <title>ASTROLABIUM ${layerName} (lat ${model.latitude.toFixed(2)} deg, ${model.hemisphere})</title>\n`;
    svg += `  <defs>\n`;
    svg += `    <clipPath id="tympan-clip"><circle cx="0" cy="0" r="${targetOuterMm.toFixed(3)}"/></clipPath>\n`;
    svg += `  </defs>\n`;
    svg += `  <style>\n`;
    svg += `    .cut { stroke: #ff0000; stroke-width: 0.1; fill: none; }\n`;
    svg += `    .engrave { stroke: #000000; stroke-width: 0.2; fill: none; }\n`;
    svg += `    .engrave-thin { stroke: #000000; stroke-width: 0.12; fill: none; }\n`;
    svg += `    .label { font-family: Georgia, serif; font-size: 2.8px; fill: #000000; }\n`;
    svg += `  </style>\n`;
    svg += `  <g transform="translate(${center}, ${center})">\n`;

    if (layerName === 'tympan') {
      svg += `    <circle cx="0" cy="0" r="${targetOuterMm.toFixed(3)}" class="cut"/>\n`;
      svg += `    <circle cx="0" cy="0" r="2.000" class="cut"/>\n`;

      svg += `    <g clip-path="url(#tympan-clip)">\n`;
      svg += `      <circle cx="0" cy="0" r="${s(model.getEquatorRadius())}" class="engrave"/>\n`;
      svg += `      <circle cx="0" cy="0" r="${s(model.getInnerTropicRadius())}" class="engrave-thin" stroke-dasharray="1.5,1.5"/>\n`;
      svg += `      <line x1="0" y1="${(-targetOuterMm).toFixed(3)}" x2="0" y2="${targetOuterMm.toFixed(3)}" class="engrave"/>\n`;
      svg += `      <line x1="${(-targetOuterMm).toFixed(3)}" y1="0" x2="${targetOuterMm.toFixed(3)}" y2="0" class="engrave"/>\n`;

      model.getAlmucantarList(5).forEach(alm => {
        const cls = alm.alt === 0 ? 'engrave' : 'engrave-thin';
        svg += `      <circle cx="${s(alm.xc)}" cy="${s(-alm.yc)}" r="${s(alm.rProj)}" class="${cls}"/>\n`;
      });
      svg += `    </g>\n`;
    } else if (layerName === 'rete') {
      const ecl = model.getEclipticCircle();
      svg += `    <circle cx="0" cy="0" r="${targetOuterMm.toFixed(3)}" class="engrave-thin" stroke-dasharray="1,2"/>\n`;
      svg += `    <circle cx="${s(ecl.xc)}" cy="${s(-ecl.yc)}" r="${s(ecl.rProj)}" class="cut"/>\n`;
      svg += `    <circle cx="0" cy="0" r="2.000" class="cut"/>\n`;

      model.getProjectedStars().forEach(st => {
        svg += `    <circle cx="${s(st.x)}" cy="${s(-st.y)}" r="0.8" class="cut"/>\n`;
        svg += `    <text x="${(st.x * scale + 2.2).toFixed(3)}" y="${(-st.y * scale).toFixed(3)}" class="label">${st.name}</text>\n`;
      });
    }

    svg += `  </g>\n</svg>\n`;
    return svg;
  }
}
