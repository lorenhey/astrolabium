/**
 * Astrolabium - Controlador Principal de la Aplicación Web / Web App Main Controller (js/app.js)
 *
 * Coordina / Coordinates:
 * - Idioma de interfaz (ES por defecto / EN) sin dependencias externas / Offline ES / EN switcher
 * - Tema visual (Sistema / Oscuro / Claro) sincronizado con CSS y Canvas
 * - Parámetros geográficos, reloj astronómico (JD, LST, posición solar) y estrellas visibles
 * - Rotación interactiva de Araña (Rete), Regla y Alhidada, y animación diurna
 * - Operaciones históricas guiadas y exportación vectorial SVG / JSON
 */

import {
  getJulianDate,
  getLST,
  getSolarEclipticLongitude,
  eclipticToEquatorial,
  equatorialToHorizontal,
  getZodiacFromLongitude,
  ASTROLABE_STARS
} from './astronomy.js';

import { AstrolabeModel } from './astrolabe-model.js';
import { AstrolabeRenderer } from './renderer.js';

const THEME_STORAGE_KEY = 'astrolabium-theme';
const LANG_STORAGE_KEY = 'astrolabium-lang';

const I18N = {
  es: {
    pageTitle: 'ASTROLABIUM — Astrolabio Planisférico y Efemérides',
    tagline: 'Astrolabio planisférico, proyección estereográfica y efemérides de posición',
    observatoryLabel: 'Observatorio:',
    cityLaPlata: 'La Plata, Arg (-34.92°, -57.95°)',
    cityBuenosAires: 'Buenos Aires, Arg (-34.60°, -58.38°)',
    cityCordoba: 'Córdoba, Arg — Obs. Histórico (-31.42°, -64.19°)',
    cityUshuaia: 'Ushuaia, Arg (-54.80°, -68.30°)',
    cityToledo: 'Toledo — Tablas Alfonsíes (+39.86°, -4.02°)',
    cityGreenwich: 'Greenwich — Meridiano Cero (+51.48°, 0.00°)',
    cityBaghdad: 'Bagdad — Casa de la Sabiduría (+33.31°, +44.36°)',
    cityAlexandria: 'Alejandría — Ptolomeo (+31.20°, +29.92°)',
    cityParis: 'París — Observatorio (+48.86°, +2.35°)',
    themeGroupAria: 'Tema visual',
    themeSystem: 'Sistema',
    themeDark: 'Oscuro',
    themeLight: 'Claro',
    langGroupAria: 'Idioma',
    navAria: 'Secciones',
    tabSimulator: 'Simulador',
    tabMissions: 'Operaciones clásicas',
    tabTheory: 'Proyección estereográfica',
    tabFabrication: 'Corte láser (SVG)',
    tabPython: 'Biblioteca Python',
    faceGroupAria: 'Cara del astrolabio',
    viewFront: 'Anverso (Araña / Tímpano)',
    viewBack: 'Reverso (Alhidada / Sombras)',
    canvasAria: 'Astrolabio planisférico interactivo: arrastrá para rotar la Araña, la Regla o la Alhidada',
    legendHorizon: 'Horizonte y eclíptica',
    legendInnerTropic: 'Trópico interior',
    legendAlmucantars: 'Almucantarates (5°) y acimutes (15°)',
    legendFiducial: 'Línea de fe y Sol (☉)',
    exportLabel: 'Exportar placa actual:',
    exportTympan: 'SVG Tímpano',
    exportRete: 'SVG Araña',
    exportJson: 'Sesión JSON',
    legendLocationTime: 'Ubicación y tiempo de observación',
    labelLat: 'Latitud geográfica (φ, grados)',
    latRange: '-89.5° a +89.5°',
    latSliderAria: 'Control deslizante de latitud',
    labelLon: 'Longitud geográfica (λ, Este positivo)',
    labelDate: 'Fecha civil',
    labelTime: 'Hora local',
    btnNow: 'Ahora',
    animSpeedAria: 'Velocidad de rotación diurna',
    speedMin: '1 s = 1 min (60×)',
    speedHour: '1 s = 1 hora (3600×)',
    speedDay: '1 s = 1 día (86400×)',
    playStart: 'Iniciar rotación diurna',
    playPause: 'Pausar rotación',
    legendManualLayers: 'Rotación manual y capas',
    labelRete: 'Araña (Rete)',
    labelRule: 'Regla delantera (Rule)',
    labelAlidade: 'Alhidada trasera',
    btnSyncLst: 'Sincronizar Araña con LST',
    layerAlmucantars: 'Almucantarates',
    layerAzimuths: 'Arcos de acimut',
    layerStarLabels: 'Nombres de estrellas',
    layerSun: 'Posición del Sol (☉)',
    ephemSectionAria: 'Efemérides solares y lecturas',
    ephemHeading: 'Efemérides del instante',
    ephemMeta: 'Modelo geométrico (J2000)',
    starsSectionAria: 'Estrellas visibles sobre el horizonte',
    starsHeading: 'Estrellas visibles (Altitud > 0°)',
    colStar: 'Estrella',
    colConst: 'Const.',
    colAlt: 'Alt.',
    colAz: 'Acimut',
    colMag: 'Mag.',
    missionPickerLabel: 'Caso práctico guiado:',
    missionNightTime: '1. Determinar la hora nocturna midiendo la altura de Vega',
    missionSolarNoon: '2. Determinar el mediodía solar verdadero y la altura máxima',
    missionTowerHeight: '3. Estimar la altura de una torre mediante el Cuadrado de Sombras',
    downloadTympan: 'Descargar SVG del Tímpano actual',
    downloadRete: 'Descargar SVG de la Araña actual',
    hemiNorth: 'Hemisferio Norte (proy. SCP)',
    hemiSouth: 'Hemisferio Sur (proy. NCP)',
    aboveHorizon: 'Sobre el horizonte',
    belowHorizon: 'Bajo el horizonte',
    rowJd: 'Día Juliano (JD)',
    rowLst: 'Tiempo Sideral Local',
    rowSunLon: 'Sol — Long. eclíptica (λ)',
    rowSunRa: 'Sol — Ascensión recta (α)',
    rowSunDec: 'Sol — Declinación (δ)',
    rowSunHoriz: 'Sol — Altitud / Acimut',
    rowAlidade: 'Alhidada — Altitud leída',
    zenithWord: 'cenit',
    noVisibleStars: 'Ninguna estrella del catálogo de la Araña está sobre el horizonte en este instante.',
    applyMissionBtn: 'Cargar este caso en el simulador'
  },
  en: {
    pageTitle: 'ASTROLABIUM — Planispheric Astrolabe & Ephemerides',
    tagline: 'Planispheric astrolabe, stereographic projection, and positional ephemerides',
    observatoryLabel: 'Observatory:',
    cityLaPlata: 'La Plata, Arg (-34.92°, -57.95°)',
    cityBuenosAires: 'Buenos Aires, Arg (-34.60°, -58.38°)',
    cityCordoba: 'Córdoba, Arg — Historic Obs. (-31.42°, -64.19°)',
    cityUshuaia: 'Ushuaia, Arg (-54.80°, -68.30°)',
    cityToledo: 'Toledo — Alfonsine Tables (+39.86°, -4.02°)',
    cityGreenwich: 'Greenwich — Prime Meridian (+51.48°, 0.00°)',
    cityBaghdad: 'Baghdad — House of Wisdom (+33.31°, +44.36°)',
    cityAlexandria: 'Alexandria — Ptolemy (+31.20°, +29.92°)',
    cityParis: 'Paris — Observatory (+48.86°, +2.35°)',
    themeGroupAria: 'Visual theme',
    themeSystem: 'System',
    themeDark: 'Dark',
    themeLight: 'Light',
    langGroupAria: 'Language',
    navAria: 'Sections',
    tabSimulator: 'Simulator',
    tabMissions: 'Classical Operations',
    tabTheory: 'Stereographic Projection',
    tabFabrication: 'Laser Cutting (SVG)',
    tabPython: 'Python Library',
    faceGroupAria: 'Astrolabe face',
    viewFront: 'Front (Rete / Tympan)',
    viewBack: 'Back (Alidade / Shadows)',
    canvasAria: 'Interactive planispheric astrolabe: drag to rotate the Rete, Rule, or Alidade',
    legendHorizon: 'Horizon and ecliptic',
    legendInnerTropic: 'Inner tropic',
    legendAlmucantars: 'Almucantars (5°) and azimuths (15°)',
    legendFiducial: 'Fiducial line and Sun (☉)',
    exportLabel: 'Export current plate:',
    exportTympan: 'Tympan SVG',
    exportRete: 'Rete SVG',
    exportJson: 'Session JSON',
    legendLocationTime: 'Observation Location & Time',
    labelLat: 'Geographic latitude (φ, degrees)',
    latRange: '-89.5° to +89.5°',
    latSliderAria: 'Latitude slider',
    labelLon: 'Geographic longitude (λ, East positive)',
    labelDate: 'Civil date',
    labelTime: 'Local time',
    btnNow: 'Now',
    animSpeedAria: 'Diurnal rotation speed',
    speedMin: '1 s = 1 min (60×)',
    speedHour: '1 s = 1 hour (3600×)',
    speedDay: '1 s = 1 day (86400×)',
    playStart: 'Start diurnal rotation',
    playPause: 'Pause rotation',
    legendManualLayers: 'Manual Rotation & Layers',
    labelRete: 'Rete',
    labelRule: 'Front Rule',
    labelAlidade: 'Back Alidade',
    btnSyncLst: 'Sync Rete to LST',
    layerAlmucantars: 'Almucantars',
    layerAzimuths: 'Azimuth arcs',
    layerStarLabels: 'Star names',
    layerSun: 'Sun position (☉)',
    ephemSectionAria: 'Solar ephemerides and readouts',
    ephemHeading: 'Instant Ephemerides',
    ephemMeta: 'Geometric model (J2000)',
    starsSectionAria: 'Visible stars above the horizon',
    starsHeading: 'Visible Stars (Altitude > 0°)',
    colStar: 'Star',
    colConst: 'Const.',
    colAlt: 'Alt.',
    colAz: 'Azimuth',
    colMag: 'Mag.',
    missionPickerLabel: 'Guided practical case:',
    missionNightTime: "1. Determine night time by measuring Vega's altitude",
    missionSolarNoon: '2. Determine true solar noon and maximum altitude',
    missionTowerHeight: "3. Estimate a tower's height using the Shadow Square",
    downloadTympan: 'Download current Tympan SVG',
    downloadRete: 'Download current Rete SVG',
    hemiNorth: 'Northern Hemisphere (SCP proj.)',
    hemiSouth: 'Southern Hemisphere (NCP proj.)',
    aboveHorizon: 'Above horizon',
    belowHorizon: 'Below horizon',
    rowJd: 'Julian Date (JD)',
    rowLst: 'Local Sidereal Time',
    rowSunLon: 'Sun — Ecliptic long. (λ)',
    rowSunRa: 'Sun — Right ascension (α)',
    rowSunDec: 'Sun — Declination (δ)',
    rowSunHoriz: 'Sun — Altitude / Azimuth',
    rowAlidade: 'Alidade — Altitude reading',
    zenithWord: 'zenith',
    noVisibleStars: 'No star in the Rete catalog is above the horizon at this instant.',
    applyMissionBtn: 'Load this case in the simulator'
  }
};

const CITY_PRESETS = {
  'la-plata': { lat: -34.92, lon: -57.95, name: 'La Plata, Argentina' },
  'buenos-aires': { lat: -34.60, lon: -58.38, name: 'Buenos Aires, Argentina' },
  'cordoba': { lat: -31.42, lon: -64.19, name: 'Córdoba, Observatorio Histórico' },
  'ushuaia': { lat: -54.80, lon: -68.30, name: 'Ushuaia, Tierra del Fuego' },
  'toledo': { lat: 39.86, lon: -4.02, name: 'Toledo, Tablas Alfonsíes' },
  'greenwich': { lat: 51.48, lon: 0.00, name: 'Greenwich, Meridiano Cero' },
  'baghdad': { lat: 33.31, lon: 44.36, name: 'Bagdad, Casa de la Sabiduría' },
  'alexandria': { lat: 31.20, lon: 29.92, name: 'Alejandría, Ptolomeo' },
  'paris': { lat: 48.86, lon: 2.35, name: 'París, Observatorio' }
};

const MISSIONS = {
  'night-time': {
    es: {
      title: 'Determinar la hora nocturna midiendo la altura de Vega',
      summary:
        'En una noche despejada del hemisferio norte, se apunta con la alhidada a Vega (α Lyrae) y se mide una altura de 35° sobre el horizonte.',
      steps: [
        'Localizá el puntero de Vega en la Araña (Rete).',
        'Girás la Araña hasta que la punta de Vega repose exactamente sobre el almucantarate de 35° en el Tímpano (lado oriental si asciende, occidental si desciende).',
        'Alineás la línea de fe de la Regla (Rule) con el grado zodiacal ocupado por el Sol en la fecha de observación.',
        'Leés la hora solar local directamente sobre las divisiones del limbo exterior de la Madre.'
      ]
    },
    en: {
      title: "Determine night time by measuring Vega's altitude",
      summary:
        'On a clear Northern Hemisphere night, sight Vega (α Lyrae) with the alidade and measure an altitude of 35° above the horizon.',
      steps: [
        'Locate the pointer for Vega on the Rete.',
        'Rotate the Rete until the tip of Vega rests precisely on the 35° almucantar of the Tympan (eastern side if rising, western side if setting).',
        "Align the fiducial edge of the Rule with the Sun's zodiacal degree for the observation date.",
        'Read local solar time directly along the outer limb divisions of the Mater.'
      ]
    },
    preset: { city: 'toledo', view: 'front', hour: 23, minute: 0, month: 6, day: 21 }
  },
  'solar-noon': {
    es: {
      title: 'Determinar el mediodía solar verdadero y la altura máxima',
      summary:
        'El mediodía solar verdadero ocurre en el instante de culminación superior, cuando el Sol cruza el meridiano local (eje vertical del tímpano).',
      steps: [
        'Identificá sobre el anillo de la eclíptica el grado zodiacal del Sol para la fecha elegida.',
        'Girás la Araña hasta que ese punto de la eclíptica corte la línea vertical del meridiano superior.',
        'Apoyás la Regla sobre ese punto y verificás que la línea de fe señala las XII horas en el limbo.',
        'La altura máxima diaria del Sol se lee en el almucantarate que pasa por ese punto de intersección.'
      ]
    },
    en: {
      title: 'Determine true solar noon and maximum altitude',
      summary:
        'True solar noon occurs at upper culmination, when the Sun crosses the local meridian (vertical axis of the tympan).',
      steps: [
        "Locate the Sun's zodiacal degree on the ecliptic ring for the chosen date.",
        'Rotate the Rete until that ecliptic point intersects the upper vertical meridian line.',
        'Place the Rule across that point and verify that the fiducial line points to XII on the limb.',
        "Read the Sun's daily maximum altitude from the almucantar passing through that intersection."
      ]
    },
    preset: { city: 'la-plata', view: 'front', hour: 12, minute: 0, month: 12, day: 21 }
  },
  'tower-height': {
    es: {
      title: 'Estimar la altura de una torre mediante el Cuadrado de Sombras',
      summary:
        'El dorso del astrolabio funciona como clinómetro e instrumento de agrimensura usando un gnomon virtual de 12 dígitos.',
      steps: [
        'Situate a una distancia horizontal conocida D (por ejemplo, 24 m) de la base de la torre y suspendé el instrumento por su anilla.',
        'Girás la Alhidada hasta apuntar a la cima de la torre a través de ambas pínulas de mira.',
        'Leés en el Cuadrado de Sombras el punto de corte: para ángulos menores a 45° se lee en Umbra Versa (por ejemplo, 6 dígitos).',
        'Aplicás semejanza de triángulos: Altura = D × (Umbra Versa / 12) = 24 m × (6 / 12) = 12 m, más la altura del ojo del observador.'
      ]
    },
    en: {
      title: "Estimate a tower's height using the Shadow Square",
      summary:
        'The back of the astrolabe acts as a clinometer and surveying instrument based on a virtual 12-digit gnomon.',
      steps: [
        'Stand at a known horizontal distance D (for example, 24 m) from the base of the tower and suspend the astrolabe by its ring.',
        'Rotate the Alidade until the top of the tower is sighted through both pinholes.',
        'Read the intersection on the Shadow Square: for angles below 45°, read on Umbra Versa (for example, 6 digits).',
        "Apply similar triangles: Height = D × (Umbra Versa / 12) = 24 m × (6 / 12) = 12 m, plus the observer's eye height."
      ]
    },
    preset: { city: 'la-plata', view: 'back', alidadeDeg: 26.6 }
  }
};

function normalizeDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatDateInput(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function formatTimeInput(date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function formatHoursHM(hours) {
  const norm = ((hours % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.floor((norm - hh) * 60);
  return `${pad2(hh)}:${pad2(mm)}`;
}

class AstrolabiumApp {
  constructor() {
    this.currentDate = new Date();
    this.model = new AstrolabeModel(-34.92, 140);
    this.isAnimating = false;
    this.lastAnimFrame = 0;
    this.lang = 'es';
    this.currentMissionKey = 'night-time';

    this.initDOM();
    this.initRenderer();
    this.initTheme();
    this.initLanguage();
    this.bindEvents();
    this.applyCityPreset('la-plata');
    this.loadMission(this.currentMissionKey);
  }

  t(key) {
    const dict = I18N[this.lang] || I18N.es;
    return dict[key] ?? I18N.es[key] ?? key;
  }

  initDOM() {
    this.dom = {
      canvas: document.getElementById('astrolabe-canvas'),

      // Tema e idioma
      themeButtons: document.querySelectorAll('[data-theme-choice]'),
      langButtons: document.querySelectorAll('[data-lang-choice]'),

      // Ubicación
      selectCity: document.getElementById('select-city'),
      inputLat: document.getElementById('input-lat'),
      inputLon: document.getElementById('input-lon'),
      sliderLat: document.getElementById('slider-lat'),

      // Tiempo
      inputDate: document.getElementById('input-date'),
      inputTime: document.getElementById('input-time'),
      btnNow: document.getElementById('btn-now'),
      btnStepHour: document.getElementById('btn-step-hour'),
      btnPlayPause: document.getElementById('btn-play-pause'),
      selectAnimSpeed: document.getElementById('select-anim-speed'),

      // Rotación manual
      sliderRete: document.getElementById('slider-rete'),
      valRete: document.getElementById('val-rete'),
      sliderRule: document.getElementById('slider-rule'),
      valRule: document.getElementById('val-rule'),
      sliderAlidade: document.getElementById('slider-alidade'),
      valAlidade: document.getElementById('val-alidade'),
      btnSyncLst: document.getElementById('btn-sync-lst'),

      // Vistas y capas
      btnViewFront: document.getElementById('btn-view-front'),
      btnViewBack: document.getElementById('btn-view-back'),
      toggleAlmucantars: document.getElementById('toggle-almucantars'),
      toggleAzimuths: document.getElementById('toggle-azimuths'),
      toggleStarLabels: document.getElementById('toggle-star-labels'),
      toggleSun: document.getElementById('toggle-sun'),

      // Lecturas de la barra del instrumento y tablas de efemérides
      readoutPlate: document.getElementById('readout-plate'),
      readoutJd: document.getElementById('readout-jd'),
      readoutLst: document.getElementById('readout-lst'),
      ephemTableBody: document.getElementById('ephem-table-body'),
      alidadeRowGroup: document.getElementById('alidade-readout-row'),
      starsCountLabel: document.getElementById('stars-count-label'),
      visibleStarsTable: document.getElementById('visible-stars-table'),

      // Misiones
      missionSelect: document.getElementById('mission-select'),
      missionCard: document.getElementById('mission-card'),

      // Exportaciones
      exportTympanButtons: document.querySelectorAll('[data-export="tympan"]'),
      exportReteButtons: document.querySelectorAll('[data-export="rete"]'),
      exportJsonButtons: document.querySelectorAll('[data-export="json"]')
    };

    if (this.dom.inputDate) this.dom.inputDate.value = formatDateInput(this.currentDate);
    if (this.dom.inputTime) this.dom.inputTime.value = formatTimeInput(this.currentDate);
  }

  initRenderer() {
    this.renderer = new AstrolabeRenderer(this.dom.canvas, this.model);
    this.renderer.onAngleChange = (angles) => {
      const reteDeg = Math.round(normalizeDeg(angles.rete));
      const ruleDeg = Math.round(normalizeDeg(angles.rule));
      const alidadeDeg = Math.round(normalizeDeg(angles.alidade));

      if (this.dom.valRete) this.dom.valRete.textContent = `${reteDeg}°`;
      if (this.dom.sliderRete) this.dom.sliderRete.value = reteDeg;

      if (this.dom.valRule) this.dom.valRule.textContent = `${ruleDeg}°`;
      if (this.dom.sliderRule) this.dom.sliderRule.value = ruleDeg;

      if (this.dom.valAlidade) this.dom.valAlidade.textContent = `${alidadeDeg}°`;
      if (this.dom.sliderAlidade) this.dom.sliderAlidade.value = alidadeDeg;

      this.updateAlidadeReadout();
    };
  }

  initLanguage() {
    let savedLang = 'es';
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'es' || stored === 'en') {
        savedLang = stored;
      }
    } catch {
      savedLang = 'es';
    }
    this.applyLanguage(savedLang, false, false);
  }

  applyLanguage(lang, persist = true, refreshDynamic = true) {
    const validLang = lang === 'en' ? 'en' : 'es';
    this.lang = validLang;

    document.documentElement.lang = validLang;
    document.documentElement.dataset.lang = validLang;
    document.title = this.t('pageTitle');

    if (persist) {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, validLang);
      } catch {
        // Almacenamiento local no disponible / Local storage unavailable
      }
    }

    this.dom.langButtons.forEach((btn) => {
      const isCurrent = btn.getAttribute('data-lang-choice') === validLang;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = this.t(key);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', this.t(key));
    });

    if (this.dom.btnPlayPause) {
      this.dom.btnPlayPause.textContent = this.isAnimating
        ? this.t('playPause')
        : this.t('playStart');
    }

    if (refreshDynamic) {
      this.loadMission(this.currentMissionKey);
      this.updateAstronomicalClock(false);
    }
  }

  initTheme() {
    this.colorSchemeQuery = window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

    let savedPref = 'system';
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'system' || stored === 'dark' || stored === 'light') {
        savedPref = stored;
      }
    } catch {
      savedPref = 'system';
    }

    this.applyThemePreference(savedPref, false);

    if (this.colorSchemeQuery && this.colorSchemeQuery.addEventListener) {
      this.colorSchemeQuery.addEventListener('change', () => {
        if (this.themePreference === 'system') {
          this.applyThemePreference('system', false);
        }
      });
    }
  }

  resolveTheme(pref) {
    if (pref === 'dark' || pref === 'light') return pref;
    return this.colorSchemeQuery && this.colorSchemeQuery.matches ? 'dark' : 'light';
  }

  applyThemePreference(pref, persist = true) {
    const validPref = (pref === 'dark' || pref === 'light' || pref === 'system') ? pref : 'system';
    this.themePreference = validPref;
    const resolved = this.resolveTheme(validPref);

    document.documentElement.dataset.themePref = validPref;
    document.documentElement.dataset.theme = resolved;

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, validPref);
      } catch {
        // Almacenamiento local no disponible
      }
    }

    this.dom.themeButtons.forEach((btn) => {
      const isCurrent = btn.getAttribute('data-theme-choice') === validPref;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });

    if (this.renderer) {
      this.renderer.setTheme(resolved);
    }
  }

  bindEvents() {
    // 0. Selector de tema e idioma (ES / EN)
    this.dom.themeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const pref = btn.getAttribute('data-theme-choice');
        this.applyThemePreference(pref, true);
      });
    });

    this.dom.langButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang-choice');
        this.applyLanguage(lang, true, true);
      });
    });

    // 1. Ciudad / Coordenadas
    if (this.dom.selectCity) {
      this.dom.selectCity.addEventListener('change', (e) => {
        this.applyCityPreset(e.target.value);
      });
    }

    const onLatChange = (lat) => {
      const clamped = Math.max(-89.5, Math.min(89.5, lat));
      this.model.setLatitude(clamped);
      this.renderer.resize();
      this.updateAstronomicalClock();
    };

    if (this.dom.inputLat) {
      this.dom.inputLat.addEventListener('input', () => {
        const parsed = parseFloat(this.dom.inputLat.value);
        if (Number.isNaN(parsed)) return;
        if (this.dom.sliderLat) {
          this.dom.sliderLat.value = Math.max(-75, Math.min(75, parsed));
        }
        onLatChange(parsed);
      });
    }

    if (this.dom.sliderLat) {
      this.dom.sliderLat.addEventListener('input', () => {
        const parsed = parseFloat(this.dom.sliderLat.value);
        if (Number.isNaN(parsed)) return;
        if (this.dom.inputLat) this.dom.inputLat.value = parsed.toFixed(2);
        onLatChange(parsed);
      });
    }

    if (this.dom.inputLon) {
      this.dom.inputLon.addEventListener('input', () => {
        const parsed = parseFloat(this.dom.inputLon.value);
        if (!Number.isNaN(parsed)) {
          this.updateAstronomicalClock();
        }
      });
    }

    // 2. Fecha y Hora
    const onDateTimeChange = () => {
      const dateVal = this.dom.inputDate?.value;
      const timeVal = this.dom.inputTime?.value;
      if (dateVal && timeVal) {
        const [y, m, d] = dateVal.split('-').map(Number);
        const [hh, mm] = timeVal.split(':').map(Number);
        this.currentDate = new Date(y, m - 1, d, hh, mm);
        this.updateAstronomicalClock();
      }
    };

    if (this.dom.inputDate) this.dom.inputDate.addEventListener('change', onDateTimeChange);
    if (this.dom.inputTime) this.dom.inputTime.addEventListener('change', onDateTimeChange);

    if (this.dom.btnNow) {
      this.dom.btnNow.addEventListener('click', () => {
        this.currentDate = new Date();
        this.syncDateInputs();
        this.updateAstronomicalClock();
      });
    }

    if (this.dom.btnStepHour) {
      this.dom.btnStepHour.addEventListener('click', () => {
        this.currentDate = new Date(this.currentDate.getTime() + 3600 * 1000);
        this.syncDateInputs();
        this.updateAstronomicalClock();
      });
    }

    if (this.dom.btnPlayPause) {
      this.dom.btnPlayPause.addEventListener('click', () => {
        this.isAnimating = !this.isAnimating;
        this.dom.btnPlayPause.textContent = this.isAnimating
          ? this.t('playPause')
          : this.t('playStart');
        this.dom.btnPlayPause.setAttribute('aria-pressed', String(this.isAnimating));
        if (this.isAnimating) {
          this.lastAnimFrame = performance.now();
          this.startAnimationLoop();
        }
      });
    }

    // 3. Sliders de rotación manual
    if (this.dom.sliderRete) {
      this.dom.sliderRete.addEventListener('input', (e) => {
        const deg = normalizeDeg(parseFloat(e.target.value) || 0);
        this.renderer.state.reteRotationDeg = deg;
        if (this.dom.valRete) this.dom.valRete.textContent = `${Math.round(deg)}°`;
        this.renderer.render();
      });
    }

    if (this.dom.sliderRule) {
      this.dom.sliderRule.addEventListener('input', (e) => {
        const deg = normalizeDeg(parseFloat(e.target.value) || 0);
        this.renderer.state.ruleRotationDeg = deg;
        if (this.dom.valRule) this.dom.valRule.textContent = `${Math.round(deg)}°`;
        this.renderer.render();
      });
    }

    if (this.dom.sliderAlidade) {
      this.dom.sliderAlidade.addEventListener('input', (e) => {
        const deg = normalizeDeg(parseFloat(e.target.value) || 0);
        this.renderer.state.alidadeRotationDeg = deg;
        if (this.dom.valAlidade) this.dom.valAlidade.textContent = `${Math.round(deg)}°`;
        this.updateAlidadeReadout();
        this.renderer.render();
      });
    }

    if (this.dom.btnSyncLst) {
      this.dom.btnSyncLst.addEventListener('click', () => {
        this.updateAstronomicalClock(true);
      });
    }

    // 4. Vistas Anverso / Reverso
    if (this.dom.btnViewFront) {
      this.dom.btnViewFront.addEventListener('click', () => this.setViewMode('front'));
    }
    if (this.dom.btnViewBack) {
      this.dom.btnViewBack.addEventListener('click', () => this.setViewMode('back'));
    }

    // Toggles de capas
    if (this.dom.toggleAlmucantars) {
      this.dom.toggleAlmucantars.addEventListener('change', (e) => {
        this.renderer.state.showAlmucantars = e.target.checked;
        this.renderer.render();
      });
    }
    if (this.dom.toggleAzimuths) {
      this.dom.toggleAzimuths.addEventListener('change', (e) => {
        this.renderer.state.showAzimuths = e.target.checked;
        this.renderer.render();
      });
    }
    if (this.dom.toggleStarLabels) {
      this.dom.toggleStarLabels.addEventListener('change', (e) => {
        this.renderer.state.showStarLabels = e.target.checked;
        this.renderer.render();
      });
    }
    if (this.dom.toggleSun) {
      this.dom.toggleSun.addEventListener('change', (e) => {
        this.renderer.state.showSun = e.target.checked;
        this.renderer.render();
      });
    }

    // 5. Operaciones guiadas
    if (this.dom.missionSelect) {
      this.dom.missionSelect.addEventListener('change', (e) => {
        this.loadMission(e.target.value);
      });
    }

    // 6. Exportaciones (todos los botones con data-export)
    this.dom.exportTympanButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.exportSVG('tympan', `astrolabio_timpano_lat_${this.model.latitude.toFixed(2)}.svg`);
      });
    });

    this.dom.exportReteButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.exportSVG('rete', `astrolabio_arana_${this.model.hemisphere}.svg`);
      });
    });

    this.dom.exportJsonButtons.forEach((btn) => {
      btn.addEventListener('click', () => this.exportSessionJSON());
    });

    // 7. Navegación por secciones
    this.tabButtons = document.querySelectorAll('.nav-tab-btn');
    this.tabPanes = document.querySelectorAll('.tab-pane');

    this.tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activateTab(btn.getAttribute('data-target'));
      });
    });
  }

  activateTab(targetId) {
    this.tabButtons.forEach((b) => {
      const active = b.getAttribute('data-target') === targetId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    this.tabPanes.forEach((p) => {
      p.classList.toggle('active', p.id === targetId);
    });
    if (targetId === 'tab-simulador') {
      requestAnimationFrame(() => this.renderer.resize());
    }
  }

  setViewMode(mode) {
    const isFront = mode !== 'back';
    this.renderer.state.viewMode = isFront ? 'front' : 'back';
    if (this.dom.btnViewFront) {
      this.dom.btnViewFront.classList.toggle('active', isFront);
      this.dom.btnViewFront.setAttribute('aria-pressed', String(isFront));
    }
    if (this.dom.btnViewBack) {
      this.dom.btnViewBack.classList.toggle('active', !isFront);
      this.dom.btnViewBack.setAttribute('aria-pressed', String(!isFront));
    }
    this.updateAlidadeReadout();
    this.renderer.render();
  }

  syncDateInputs() {
    if (this.dom.inputDate) this.dom.inputDate.value = formatDateInput(this.currentDate);
    if (this.dom.inputTime) this.dom.inputTime.value = formatTimeInput(this.currentDate);
  }

  applyCityPreset(cityKey) {
    const p = CITY_PRESETS[cityKey];
    if (!p) return;

    if (this.dom.selectCity && this.dom.selectCity.value !== cityKey) {
      this.dom.selectCity.value = cityKey;
    }
    if (this.dom.inputLat) this.dom.inputLat.value = p.lat.toFixed(2);
    if (this.dom.sliderLat) this.dom.sliderLat.value = Math.max(-75, Math.min(75, p.lat));
    if (this.dom.inputLon) this.dom.inputLon.value = p.lon.toFixed(2);

    this.model.setLatitude(p.lat);
    this.renderer.resize();
    this.updateAstronomicalClock(true);
  }

  getCurrentCoordinates() {
    const latParsed = parseFloat(this.dom.inputLat?.value);
    const lonParsed = parseFloat(this.dom.inputLon?.value);
    return {
      lat: Number.isFinite(latParsed) ? latParsed : -34.92,
      lon: Number.isFinite(lonParsed) ? lonParsed : -57.95
    };
  }

  updateAstronomicalClock(forceReteSync = true) {
    const { lat, lon } = this.getCurrentCoordinates();

    const jd = getJulianDate(this.currentDate);
    const lstDeg = getLST(jd, lon);
    const lstHours = lstDeg / 15.0;

    const sunLon = getSolarEclipticLongitude(jd);
    const sunZodiac = getZodiacFromLongitude(sunLon, this.lang);
    const sunEq = eclipticToEquatorial(sunLon, 0, this.model.obliquity);
    const sunHoriz = equatorialToHorizontal(sunEq.ra, sunEq.dec, lstDeg, lat);

    this.renderer.state.sunLongitudeDeg = sunLon;

    if (forceReteSync && !this.renderer.isDragging) {
      const roundedLst = Math.round(lstDeg);
      this.renderer.state.reteRotationDeg = lstDeg;
      if (this.dom.valRete) this.dom.valRete.textContent = `${roundedLst}°`;
      if (this.dom.sliderRete) this.dom.sliderRete.value = roundedLst;
    }

    // Barra de lecturas del instrumento
    const hemiText = lat >= 0 ? this.t('hemiNorth') : this.t('hemiSouth');
    if (this.dom.readoutPlate) {
      this.dom.readoutPlate.textContent = `φ ${lat >= 0 ? '+' : ''}${lat.toFixed(2)}° · λ ${lon >= 0 ? '+' : ''}${lon.toFixed(2)}° · ${hemiText}`;
    }
    if (this.dom.readoutJd) {
      this.dom.readoutJd.textContent = `JD ${jd.toFixed(3)}`;
    }
    if (this.dom.readoutLst) {
      this.dom.readoutLst.textContent = `LST ${formatHoursHM(lstHours)} (${lstDeg.toFixed(1)}°)`;
    }

    // Tabla de efemérides solares y tiempo
    if (this.dom.ephemTableBody) {
      const dayState = sunHoriz.alt >= 0 ? this.t('aboveHorizon') : this.t('belowHorizon');
      this.dom.ephemTableBody.innerHTML = `
        <tr>
          <th scope="row">${this.t('rowJd')}</th>
          <td class="num">${jd.toFixed(4)}</td>
        </tr>
        <tr>
          <th scope="row">${this.t('rowLst')}</th>
          <td class="num">${formatHoursHM(lstHours)} (${lstDeg.toFixed(1)}°)</td>
        </tr>
        <tr>
          <th scope="row">${this.t('rowSunLon')}</th>
          <td class="num">${sunLon.toFixed(2)}° · ${sunZodiac.fullText}</td>
        </tr>
        <tr>
          <th scope="row">${this.t('rowSunRa')}</th>
          <td class="num">${(sunEq.ra / 15).toFixed(2)} h (${sunEq.ra.toFixed(1)}°)</td>
        </tr>
        <tr>
          <th scope="row">${this.t('rowSunDec')}</th>
          <td class="num">${sunEq.dec >= 0 ? '+' : ''}${sunEq.dec.toFixed(2)}°</td>
        </tr>
        <tr>
          <th scope="row">${this.t('rowSunHoriz')}</th>
          <td class="num">${sunHoriz.alt >= 0 ? '+' : ''}${sunHoriz.alt.toFixed(1)}° / ${sunHoriz.az.toFixed(1)}° (${dayState})</td>
        </tr>
      `;
    }

    this.updateAlidadeReadout();
    this.updateVisibleStars(lstDeg, lat);
    this.renderer.render();
  }

  updateAlidadeReadout() {
    if (!this.dom.alidadeRowGroup) return;
    const deg = this.renderer.state.alidadeRotationDeg;
    const rad = (deg * Math.PI) / 180;
    const altDeg = Math.asin(Math.abs(Math.sin(rad))) * (180 / Math.PI);
    const altRad = (altDeg * Math.PI) / 180;

    let shadowText;
    if (altDeg < 0.05) {
      shadowText = 'Umbra Versa 0.00 / 12';
    } else if (altDeg <= 45.0) {
      const uv = 12 * Math.tan(altRad);
      shadowText = `Umbra Versa ${uv.toFixed(2)} / 12 (h/d = ${Math.tan(altRad).toFixed(3)})`;
    } else if (altDeg < 89.95) {
      const ur = 12 / Math.tan(altRad);
      shadowText = `Umbra Recta ${ur.toFixed(2)} / 12 (d/h = ${(1 / Math.tan(altRad)).toFixed(3)})`;
    } else {
      shadowText = `Umbra Recta 0.00 / 12 (${this.t('zenithWord')})`;
    }

    this.dom.alidadeRowGroup.innerHTML = `
      <tr>
        <th scope="row">${this.t('rowAlidade')}</th>
        <td class="num">${altDeg.toFixed(1)}° · ${shadowText}</td>
      </tr>
    `;
  }

  updateVisibleStars(lstDeg, lat) {
    if (!this.dom.visibleStarsTable) return;

    const visible = [];
    ASTROLABE_STARS.forEach((s) => {
      const h = equatorialToHorizontal(s.ra, s.dec, lstDeg, lat);
      if (h.alt > 0) {
        visible.push({ ...s, alt: h.alt, az: h.az });
      }
    });

    visible.sort((a, b) => b.alt - a.alt);

    if (this.dom.starsCountLabel) {
      this.dom.starsCountLabel.textContent = `${visible.length} / ${ASTROLABE_STARS.length}`;
    }

    if (visible.length === 0) {
      this.dom.visibleStarsTable.innerHTML = `
        <tr>
          <td colspan="5" class="empty-row">${this.t('noVisibleStars')}</td>
        </tr>
      `;
      return;
    }

    this.dom.visibleStarsTable.innerHTML = visible
      .map(
        (s) => `
        <tr>
          <td><strong>${s.name}</strong> <span class="star-arabic">${s.arabic}</span></td>
          <td class="mono">${s.constel}</td>
          <td class="num">${s.alt.toFixed(1)}°</td>
          <td class="num">${s.az.toFixed(1)}°</td>
          <td class="num">${s.mag >= 0 ? '+' : ''}${s.mag.toFixed(2)}</td>
        </tr>
      `
      )
      .join('');
  }

  startAnimationLoop() {
    if (!this.isAnimating) return;

    const now = performance.now();
    const dt = (now - this.lastAnimFrame) / 1000;
    this.lastAnimFrame = now;

    const speedMultiplier = parseFloat(this.dom.selectAnimSpeed?.value) || 3600;
    const simulatedSeconds = dt * speedMultiplier;

    this.currentDate = new Date(this.currentDate.getTime() + simulatedSeconds * 1000);
    this.syncDateInputs();
    this.updateAstronomicalClock(true);

    requestAnimationFrame(() => this.startAnimationLoop());
  }

  loadMission(missionKey) {
    if (!this.dom.missionCard) return;
    const m = MISSIONS[missionKey];
    if (!m) return;
    this.currentMissionKey = missionKey;
    const copy = m[this.lang] || m.es;

    const stepsHtml = copy.steps.map((s) => `<li>${s}</li>`).join('');
    this.dom.missionCard.innerHTML = `
      <div class="mission-box">
        <h3>${copy.title}</h3>
        <p>${copy.summary}</p>
        <ol>${stepsHtml}</ol>
        <div class="mission-actions">
          <button type="button" class="btn" id="btn-apply-mission">${this.t('applyMissionBtn')}</button>
        </div>
      </div>
    `;

    const applyBtn = document.getElementById('btn-apply-mission');
    if (applyBtn) {
      applyBtn.addEventListener('click', () => this.applyMissionPreset(m.preset));
    }
  }

  applyMissionPreset(preset) {
    if (!preset) return;
    if (preset.city) this.applyCityPreset(preset.city);
    if (preset.month && preset.day) {
      const year = this.currentDate.getFullYear();
      this.currentDate = new Date(year, preset.month - 1, preset.day, preset.hour ?? 12, preset.minute ?? 0);
      this.syncDateInputs();
    }
    if (typeof preset.alidadeDeg === 'number') {
      this.renderer.state.alidadeRotationDeg = preset.alidadeDeg;
      if (this.dom.sliderAlidade) this.dom.sliderAlidade.value = Math.round(preset.alidadeDeg);
      if (this.dom.valAlidade) this.dom.valAlidade.textContent = `${Math.round(preset.alidadeDeg)}°`;
    }
    this.setViewMode(preset.view || 'front');
    this.updateAstronomicalClock(true);
    this.activateTab('tab-simulador');
  }

  exportSVG(layerName, filename) {
    const svgContent = this.renderer.generateLayerSVG(layerName);
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  exportSessionJSON() {
    const { lat, lon } = this.getCurrentCoordinates();
    const jd = getJulianDate(this.currentDate);
    const lstDeg = getLST(jd, lon);
    const sunLon = getSolarEclipticLongitude(jd);
    const sunEq = eclipticToEquatorial(sunLon, 0, this.model.obliquity);
    const sunHoriz = equatorialToHorizontal(sunEq.ra, sunEq.dec, lstDeg, lat);

    const data = {
      project: 'ASTROLABIUM',
      license: 'CC0-1.0',
      exported_utc: new Date().toISOString(),
      observation_local: `${formatDateInput(this.currentDate)} ${formatTimeInput(this.currentDate)}`,
      location: {
        latitude_deg: lat,
        longitude_deg: lon,
        hemisphere: this.model.hemisphere
      },
      astronomy: {
        julian_date: jd,
        lst_deg: lstDeg,
        sun_ecliptic_lon_deg: sunLon,
        sun_ra_deg: sunEq.ra,
        sun_dec_deg: sunEq.dec,
        sun_alt_deg: sunHoriz.alt,
        sun_az_deg: sunHoriz.az
      }
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `astrolabium_sesion_lat_${lat.toFixed(2)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.astrolabiumApp = new AstrolabiumApp();
});
