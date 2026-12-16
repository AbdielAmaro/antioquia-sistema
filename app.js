/**
 * INSTITUTO BÍBLICO ANTIOQUIA - Sistema Académico
 * Demo funcional (frontend) con datos en localStorage.
 * Roles: admin, maestro, alumno
 */
(function () {
  'use strict';

  // ==================== UTILIDADES ====================
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const uid = (p = 'id') => p + '-' + Math.random().toString(36).slice(2, 9);
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const fmtDate = (iso) => {
    if (!iso) return '-';
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });
  };
  const fmtDateShort = (iso) => {
    if (!iso) return '-';
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  const escapeHtml = (str) => String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  const clone = (obj) => JSON.parse(JSON.stringify(obj));
  const avg = (nums) => {
    const v = nums.filter(n => typeof n === 'number' && !isNaN(n));
    if (!v.length) return 0;
    return v.reduce((a, b) => a + b, 0) / v.length;
  };
  const round1 = (n) => Math.round(n * 10) / 10;
  const getInitials = (name) => {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'U';
    return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  };
  const semestreLabel = (n) => {
    const map = { 1: '1er Semestre', 2: '2do Semestre', 3: '3er Semestre', 4: '4to Semestre', 5: '5to Semestre', 6: '6to Semestre', 7: '7mo Semestre', 8: '8vo Semestre' };
    return map[n] || (n + '° Semestre');
  };

  // ==================== LOGO SVG (reutilizable) ====================
  const LOGO_SVG = `
  <svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Logo Instituto Bíblico Antioquia">
    <defs>
      <linearGradient id="bibleGradG" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#2a4a7a"/>
        <stop offset="45%" style="stop-color:#142a52"/>
        <stop offset="100%" style="stop-color:#0b1a36"/>
      </linearGradient>
      <linearGradient id="bibleSpineG" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#3a5f96"/>
        <stop offset="100%" style="stop-color:#0a1830"/>
      </linearGradient>
      <linearGradient id="goldGradG" x1="0%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" style="stop-color:#f9e7a8"/>
        <stop offset="25%" style="stop-color:#e6c76a"/>
        <stop offset="50%" style="stop-color:#c9a227"/>
        <stop offset="75%" style="stop-color:#b8891a"/>
        <stop offset="100%" style="stop-color:#8a6010"/>
      </linearGradient>
      <linearGradient id="goldShineG" x1="0%" y1="0%" x2="100%" y2="50%">
        <stop offset="0%" style="stop-color:#fff6c9" stop-opacity="0.9"/>
        <stop offset="100%" style="stop-color:#d4a82a" stop-opacity="0.2"/>
      </linearGradient>
      <linearGradient id="pageGradG" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style="stop-color:#e8e0d0"/>
        <stop offset="50%" style="stop-color:#f7f3ea"/>
        <stop offset="100%" style="stop-color:#d8ccb8"/>
      </linearGradient>
      <filter id="dropShadowG" x="-10%" y="-10%" width="140%" height="150%">
        <feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#000" flood-opacity="0.35"/>
      </filter>
    </defs>
    <ellipse cx="62" cy="128" rx="42" ry="6" fill="#000" opacity="0.18"/>
    <path d="M22 38 L78 30 L98 36 L98 112 L78 122 L22 112 Z" fill="#0a1630" />
    <path d="M28 40 L74 33 L92 38 L92 106 L74 114 L28 106 Z" fill="url(#pageGradG)" />
    <path d="M32 44 L74 37 L88 41 L88 102 L74 110 L32 104 Z" fill="none" stroke="#d4c9b0" stroke-width="0.8"/>
    <path d="M36 48 L74 41 L84 44 L84 98 L74 106 L36 100 Z" fill="none" stroke="#d9cfba" stroke-width="0.6"/>
    <g stroke="#cfc3a8" stroke-width="0.5" opacity="0.7">
      <line x1="40" y1="58" x2="76" y2="52"/><line x1="40" y1="64" x2="76" y2="58"/>
      <line x1="40" y1="70" x2="76" y2="64"/><line x1="40" y1="76" x2="76" y2="70"/>
      <line x1="40" y1="82" x2="76" y2="76"/><line x1="40" y1="88" x2="76" y2="82"/>
    </g>
    <path d="M18 36 L74 28 L94 34 L94 110 L74 120 L18 110 Z" fill="url(#bibleGradG)" filter="url(#dropShadowG)"/>
    <path d="M18 36 L74 28 L94 34 L94 40 L74 34 L18 42 Z" fill="#3d5f92" opacity="0.5"/>
    <path d="M18 36 L28 38 L28 112 L18 110 Z" fill="url(#bibleSpineG)"/>
    <path d="M23 36 L24 36 L24 112 L23 112 Z" fill="#d4af37" opacity="0.5"/>
    <path d="M24 42 L70 35 L88 40 L88 104 L70 113 L24 104 Z" fill="none" stroke="url(#goldGradG)" stroke-width="1.5" opacity="0.9"/>
    <path d="M27 45 L70 38.5 L85 43 L85 101 L70 109.5 L27 101 Z" fill="none" stroke="#e8d18a" stroke-width="0.5" opacity="0.6"/>
    <g filter="url(#dropShadowG)">
      <rect x="54" y="46" width="8" height="52" rx="1.5" fill="url(#goldGradG)"/>
      <rect x="55" y="47" width="2.5" height="50" rx="1" fill="url(#goldShineG)" opacity="0.7"/>
      <rect x="44" y="56" width="28" height="7" rx="1.5" fill="url(#goldGradG)"/>
      <rect x="45" y="57" width="26" height="2.2" rx="1" fill="url(#goldShineG)" opacity="0.7"/>
      <circle cx="58" cy="59.5" r="2.5" fill="#f9eeb8"/>
      <circle cx="58" cy="59.5" r="1.5" fill="#d4a82a"/>
    </g>
    <g filter="url(#dropShadowG)">
      <path d="M46 98 L58 66 L70 98 L64 98 L61 90 L55 90 L52 98 Z" fill="url(#goldGradG)"/>
      <path d="M56.5 86 L58 78 L59.5 86 Z" fill="#142a52"/>
      <path d="M49 96 L58 70 L60 74 L53 96 Z" fill="url(#goldShineG)" opacity="0.55"/>
      <rect x="54" y="88" width="8" height="2.5" rx="0.5" fill="#f5e3a0" opacity="0.9"/>
    </g>
    <path d="M24 42 L50 37 L46 80 L24 90 Z" fill="white" opacity="0.04"/>
  </svg>`;

  function mountLogo(selectorOrEl) {
    const el = typeof selectorOrEl === 'string' ? $(selectorOrEl) : selectorOrEl;
    if (el) el.innerHTML = LOGO_SVG;
  }
  // ==================== DATOS (localStorage + API PHP/MySQL) ====================
  const DB_KEY = 'antioquia_db_v1';
  const SESSION_KEY = 'antioquia_session_v1';
  const API_URL = 'api/index.php';
  let SERVER_MODE = false; // true cuando el backend PHP responde

  async function api(action, payload = null, method = 'GET') {
    const opts = { method, headers: { 'Accept': 'application/json' }, credentials: 'same-origin' };
    if (payload !== null) {
      opts.method = method === 'GET' ? 'POST' : method;
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }
    const sep = API_URL.includes('?') ? '&' : '?';
    const res = await fetch(`${API_URL}${sep}action=${encodeURIComponent(action)}`, opts);
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('Respuesta inválida del servidor.'); }
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || 'Error en el servidor.');
    }
    return data;
  }

  async function detectServerMode() {
    try {
      const data = await api('session');
      SERVER_MODE = true;
      return data;
    } catch (e) {
      SERVER_MODE = false;
      return null;
    }
  }

  function defaultDB() {
    return {
      config: { instituto: 'Instituto Bíblico Antioquia', ciclo: '2026-A' },
      users: [
        { id: 'u-admin', role: 'admin', nombre: 'Administrador General', email: 'admin@antioquia.edu', matricula: 'ADM-001', password: 'admin123', telefono: '809-000-0001', direccion: 'Sede Central, Antioquia', activo: true },
        { id: 'u-maestro-1', role: 'maestro', nombre: 'Hno. Carlos Méndez', email: 'maestro@antioquia.edu', matricula: 'M-2020-01', password: 'maestro123', telefono: '809-000-0002', direccion: 'Antioquia', especialidad: 'Teología Sistemática', activo: true },
        { id: 'u-maestro-2', role: 'maestro', nombre: 'Hna. Laura Ramírez', email: 'laura.ramirez@antioquia.edu', matricula: 'M-2021-02', password: 'maestro123', telefono: '809-000-0003', direccion: 'Antioquia', especialidad: 'Nuevo Testamento', activo: true },
        { id: 'u-alumno-1', role: 'alumno', nombre: 'Juan David Pérez', email: 'A2024-001@antioquia.edu', matricula: 'A2024-001', password: 'alumno123', telefono: '809-555-1001', direccion: 'Calle 10 #12, Antioquia', semestre: 2, carrera: 'Licenciatura en Teología', fechaIngreso: '2024-08-15', activo: true },
        { id: 'u-alumno-2', role: 'alumno', nombre: 'María Fernanda López', email: 'A2024-002@antioquia.edu', matricula: 'A2024-002', password: 'alumno123', telefono: '809-555-1002', direccion: 'Av. Central #45, Antioquia', semestre: 2, carrera: 'Licenciatura en Teología', fechaIngreso: '2024-08-15', activo: true },
        { id: 'u-alumno-3', role: 'alumno', nombre: 'Samuel Torres', email: 'A2025-003@antioquia.edu', matricula: 'A2025-003', password: 'alumno123', telefono: '809-555-1003', direccion: 'Barrio Centro #7', semestre: 1, carrera: 'Licenciatura en Teología', fechaIngreso: '2025-01-20', activo: true }
      ],
      materias: [
        { id: 'm1', clave: 'BIB-101', nombre: 'Introducción a la Biblia', semestre: 1, creditos: 4, maestroId: 'u-maestro-2' },
        { id: 'm2', clave: 'TEO-101', nombre: 'Fundamentos de Teología', semestre: 1, creditos: 4, maestroId: 'u-maestro-1' },
        { id: 'm3', clave: 'HIS-101', nombre: 'Historia de la Iglesia', semestre: 1, creditos: 3, maestroId: 'u-maestro-1' },
        { id: 'm4', clave: 'BIB-201', nombre: 'Pentateuco', semestre: 2, creditos: 4, maestroId: 'u-maestro-2' },
        { id: 'm5', clave: 'TEO-201', nombre: 'Doctrina del Espíritu Santo', semestre: 2, creditos: 3, maestroId: 'u-maestro-1' },
        { id: 'm6', clave: 'MIN-201', nombre: 'Homilética I', semestre: 2, creditos: 3, maestroId: 'u-maestro-2' }
      ],
      horarios: [
        { id: 'h1', materiaId: 'm1', dia: 'Lunes', horaInicio: '08:00', horaFin: '10:00', aula: 'Aula 1', semestre: 1 },
        { id: 'h2', materiaId: 'm2', dia: 'Martes', horaInicio: '08:00', horaFin: '10:00', aula: 'Aula 2', semestre: 1 },
        { id: 'h3', materiaId: 'm3', dia: 'Miércoles', horaInicio: '10:00', horaFin: '12:00', aula: 'Aula 1', semestre: 1 },
        { id: 'h4', materiaId: 'm4', dia: 'Lunes', horaInicio: '08:00', horaFin: '10:00', aula: 'Aula 3', semestre: 2 },
        { id: 'h5', materiaId: 'm5', dia: 'Martes', horaInicio: '10:00', horaFin: '12:00', aula: 'Aula 2', semestre: 2 },
        { id: 'h6', materiaId: 'm6', dia: 'Jueves', horaInicio: '08:00', horaFin: '10:00', aula: 'Aula 1', semestre: 2 }
      ],
      // Rubrica por materia (porcentajes). Si no existe, se usa la default.
      rubricas: {
        'm4': { p1: 25, p2: 25, trabajos: 20, final: 30 },
        'm5': { p1: 25, p2: 25, trabajos: 20, final: 30 },
        'm6': { p1: 20, p2: 20, trabajos: 30, final: 30 }
      },
      // Calificaciones: una por alumno por materia
      calificaciones: [
        { id: 'g1', alumnoId: 'u-alumno-1', materiaId: 'm1', p1: 90, p2: 88, trabajos: 92, final: 89 },
        { id: 'g2', alumnoId: 'u-alumno-1', materiaId: 'm2', p1: 85, p2: 87, trabajos: 90, final: 88 },
        { id: 'g3', alumnoId: 'u-alumno-1', materiaId: 'm3', p1: 92, p2: 90, trabajos: 88, final: 91 },
        { id: 'g4', alumnoId: 'u-alumno-1', materiaId: 'm4', p1: 88, p2: 84, trabajos: 90, final: 86 },
        { id: 'g5', alumnoId: 'u-alumno-1', materiaId: 'm5', p1: 78, p2: 80, trabajos: 85, final: 82 },
        { id: 'g6', alumnoId: 'u-alumno-1', materiaId: 'm6', p1: 95, p2: 93, trabajos: 96, final: 94 },

        { id: 'g7', alumnoId: 'u-alumno-2', materiaId: 'm1', p1: 87, p2: 85, trabajos: 90, final: 88 },
        { id: 'g8', alumnoId: 'u-alumno-2', materiaId: 'm2', p1: 80, p2: 82, trabajos: 84, final: 81 },
        { id: 'g9', alumnoId: 'u-alumno-2', materiaId: 'm3', p1: 89, p2: 91, trabajos: 87, final: 90 },
        { id: 'g10', alumnoId: 'u-alumno-2', materiaId: 'm4', p1: 75, p2: 72, trabajos: 78, final: 74 },
        { id: 'g11', alumnoId: 'u-alumno-2', materiaId: 'm5', p1: 68, p2: 70, trabajos: 72, final: 69 },
        { id: 'g12', alumnoId: 'u-alumno-2', materiaId: 'm6', p1: 90, p2: 88, trabajos: 92, final: 91 },

        { id: 'g13', alumnoId: 'u-alumno-3', materiaId: 'm1', p1: 84, p2: 86, trabajos: 80, final: 85 },
        { id: 'g14', alumnoId: 'u-alumno-3', materiaId: 'm2', p1: 70, p2: 75, trabajos: 78, final: 74 },
        { id: 'g15', alumnoId: 'u-alumno-3', materiaId: 'm3', p1: 88, p2: 84, trabajos: 86, final: 87 }
      ],
      anuncios: [
        { id: 'a1', titulo: 'Inscripciones abiertas - Ciclo 2026-B', tipo: 'inscripcion', fecha: '2026-04-01', contenido: 'Ya están abiertas las inscripciones para el ciclo 2026-B. Acude a la oficina de control escolar o contacta a administración para reservar tu lugar. Cupo limitado.', publicado: true },
        { id: 'a2', titulo: 'Inicio de clases del nuevo semestre', tipo: 'fecha', fecha: '2026-05-04', contenido: 'El inicio de clases del próximo semestre será el lunes 4 de mayo de 2026. Consulta tu horario en el portal y preséntate puntualmente.', publicado: true },
        { id: 'a3', titulo: 'Semana de oración y ayuno', tipo: 'evento', fecha: '2026-04-20', contenido: 'Toda la comunidad del Instituto Bíblico Antioquia está invitada a la semana de oración y ayuno. Será un tiempo especial de búsqueda y consagración.', publicado: true }
      ],
      notificaciones: []
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const db = defaultDB();
        localStorage.setItem(DB_KEY, JSON.stringify(db));
        return db;
      }
      const parsed = JSON.parse(raw);
      // Sanity merge for missing keys
      const def = defaultDB();
      return { ...def, ...parsed };
    } catch (e) {
      const db = defaultDB();
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      return db;
    }
  }

  function saveDB() {
    localStorage.setItem(DB_KEY, JSON.stringify(DB));
  }

  let DB = loadDB();
  let currentUser = null;
  let currentView = 'dashboard';
  let currentCapturaMateria = null;

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
  }
  function setSession(userId) { localStorage.setItem(SESSION_KEY, JSON.stringify({ userId })); }
  function clearSession() { localStorage.removeItem(SESSION_KEY); }

  // ==================== ACCESO A DATOS ====================
  const getUser = (id) => DB.users.find(u => String(u.id) === String(id));
  const getMateria = (id) => DB.materias.find(m => String(m.id) === String(id));
  const getMaestroName = (id) => getUser(id)?.nombre || 'Sin asignar';
  const getAlumnos = () => DB.users.filter(u => u.role === 'alumno');
  const getMaestros = () => DB.users.filter(u => u.role === 'maestro');
  const getMateriasByMaestro = (maestroId) => DB.materias.filter(m => m.maestroId === maestroId);
  const getMateriasBySemestre = (sem) => DB.materias.filter(m => Number(m.semestre) === Number(sem));
  const getHorarioBySemestre = (sem) => DB.horarios.filter(h => Number(h.semestre) === Number(sem));
  const getHorarioByMaestro = (maestroId) => {
    const ids = new Set(getMateriasByMaestro(maestroId).map(m => m.id));
    return DB.horarios.filter(h => ids.has(h.materiaId));
  };
  function getRubrica(materiaId) {
    return DB.rubricas[materiaId] || { p1: 25, p2: 25, trabajos: 20, final: 30 };
  }
  function setRubrica(materiaId, rubrica) {
    DB.rubricas[materiaId] = rubrica;
    saveDB();
  }
  function getGrade(alumnoId, materiaId) {
    return DB.calificaciones.find(g => g.alumnoId === alumnoId && g.materiaId === materiaId);
  }
  function upsertGrade(alumnoId, materiaId, data) {
    let g = getGrade(alumnoId, materiaId);
    if (g) {
      Object.assign(g, data);
    } else {
      g = { id: uid('g'), alumnoId, materiaId, p1: null, p2: null, trabajos: null, final: null, ...data };
      DB.calificaciones.push(g);
    }
    saveDB();
    return g;
  }
  function calcPromedio(grade, rubrica) {
    if (!grade) return null;
    const p1 = Number(grade.p1);
    const p2 = Number(grade.p2);
    const tr = Number(grade.trabajos);
    const fn = Number(grade.final);
    const vals = [p1, p2, tr, fn];
    if (vals.some(v => isNaN(v))) {
      // if partial, compute with available? better require all; but show partial
    }
    const hasAny = [grade.p1, grade.p2, grade.trabajos, grade.final].some(v => v !== null && v !== '' && v !== undefined);
    if (!hasAny) return null;
    const n = (v) => (v === null || v === '' || v === undefined || isNaN(Number(v))) ? 0 : Number(v);
    const total = (n(grade.p1) * rubrica.p1 + n(grade.p2) * rubrica.p2 + n(grade.trabajos) * rubrica.trabajos + n(grade.final) * rubrica.final) / 100;
    return round1(total);
  }
  function estadoFromPromedio(prom) {
    if (prom === null || prom === undefined) return { text: 'Pendiente', class: 'badge-neutral' };
    if (prom >= 70) return { text: 'Aprobada', class: 'badge-success' };
    return { text: 'Reprobada', class: 'badge-danger' };
  }

  function getStudentGrades(alumnoId) {
    const alumno = getUser(alumnoId);
    if (!alumno) return [];
    // Show grades for materias that have grade record OR that belong to student's semester history (<= semestre) for kardex
    return DB.materias
      .filter(m => m.semestre <= alumno.semestre || getGrade(alumnoId, m.id))
      .map(m => {
        const g = getGrade(alumnoId, m.id);
        const rubrica = getRubrica(m.id);
        const promedio = calcPromedio(g, rubrica);
        return { materia: m, grade: g, rubrica, promedio };
      })
      .sort((a, b) => a.materia.semestre - b.materia.semestre || a.materia.clave.localeCompare(b.materia.clave));
  }

  function getStudentCurrentGrades(alumnoId) {
    const alumno = getUser(alumnoId);
    if (!alumno) return [];
    return DB.materias
      .filter(m => Number(m.semestre) === Number(alumno.semestre))
      .map(m => {
        const g = getGrade(alumnoId, m.id);
        const rubrica = getRubrica(m.id);
        const promedio = calcPromedio(g, rubrica);
        return { materia: m, grade: g, rubrica, promedio };
      })
      .sort((a, b) => a.materia.clave.localeCompare(b.materia.clave));
  }

  function getStudentAdeudos(alumnoId) {
    const alumno = getUser(alumnoId);
    if (!alumno) return [];
    const adeudos = [];
    // Materias de semestres anteriores/cursadas
    DB.materias.forEach(m => {
      if (m.semestre > alumno.semestre) return; // futuras no cuentan como adeudo aun (se listan aparte)
      const g = getGrade(alumnoId, m.id);
      const rubrica = getRubrica(m.id);
      const promedio = calcPromedio(g, rubrica);
      if (!g || promedio === null) {
        adeudos.push({ materia: m, motivo: 'Sin calificación registrada', estado: 'Pendiente' });
      } else if (promedio < 70) {
        adeudos.push({ materia: m, motivo: `Reprobada (${promedio})`, estado: 'Reprobada' });
      }
    });
    // Materias de semestres anteriores no cursadas (no en lista de materias del alumno por semestre?) handled above
    return adeudos.sort((a, b) => a.materia.semestre - b.materia.semestre);
  }

  function getStudentGeneralAverage(alumnoId) {
    const rows = getStudentGrades(alumnoId).filter(r => r.promedio !== null);
    if (!rows.length) return null;
    return round1(avg(rows.map(r => r.promedio)));
  }

  function countMateriasAprobadas(alumnoId) {
    return getStudentGrades(alumnoId).filter(r => r.promedio !== null && r.promedio >= 70).length;
  }
  // ==================== UI HELPERS ====================
  function showToast(title, msg, type = 'info') {
    const container = $('#toast-container');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<div class="toast-title">${escapeHtml(title)}</div><div class="toast-msg">${escapeHtml(msg)}</div>`;
    container.appendChild(t);
    setTimeout(() => { t.remove(); }, 3800);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.add('show'); el.style.display = 'flex'; }
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.remove('show'); el.style.display = ''; }
  }

  function confirmAction(message) {
    return window.confirm(message);
  }

  function formatRole(role) {
    return ({ admin: 'Administrador', maestro: 'Maestro', alumno: 'Alumno' })[role] || role;
  }

  function badgeForEstado(estado) {
    const e = String(estado).toLowerCase();
    if (e.includes('aprob')) return 'badge-success';
    if (e.includes('reprob')) return 'badge-danger';
    if (e.includes('pend')) return 'badge-warn';
    if (e.includes('activo')) return 'badge-success';
    return 'badge-neutral';
  }

  function setTopbar(title, subtitle) {
    $('#page-title').textContent = title;
    $('#page-subtitle').textContent = subtitle || '';
  }

  function showView(viewName) {
    currentView = viewName;
    $$('.view').forEach(v => v.classList.add('hidden'));
    const el = $(`#view-${viewName}`);
    if (el) el.classList.remove('hidden');
    $$('.nav-item[data-view]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    // close sidebar on mobile
    $('#sidebar').classList.remove('open');
    renderView(viewName);
  }

  // ==================== AUTH ====================
  async function handleLogin(email, password) {
    const identifier = String(email || '').trim();
    const pass = String(password || '');
    if (!identifier || !pass) return { ok: false, msg: 'Ingresa tu correo/matrícula y contraseña.' };

    if (SERVER_MODE) {
      try {
        const res = await api('login', { email: identifier, password: pass }, 'POST');
        currentUser = res.user;
        await loadServerBootstrap();
        return { ok: true, user: currentUser };
      } catch (e) {
        return { ok: false, msg: e.message || 'No se pudo iniciar sesión.' };
      }
    }

    // Modo demo local
    const idLower = identifier.toLowerCase();
    const user = DB.users.find(u => (u.email.toLowerCase() === idLower || (u.matricula && u.matricula.toLowerCase() === idLower)) && u.password === pass);
    if (!user) return { ok: false, msg: 'Correo/matrícula o contraseña incorrectos.' };
    if (!user.activo) return { ok: false, msg: 'Esta cuenta está inactiva. Contacta al administrador.' };
    currentUser = user;
    setSession(user.id);
    return { ok: true, user };
  }

  async function loadServerBootstrap() {
    const data = await api('bootstrap');
    if (data && data.ok) {
      currentUser = data.user;
      // map DB into local shape used by UI
      DB.config = { instituto: data.config?.instituto || DB.config.instituto, ciclo: data.config?.ciclo || DB.config.ciclo };
      DB.users = (data.users || []).map(u => ({ ...u, password: '' }));
      DB.materias = data.materias || [];
      DB.horarios = data.horarios || [];
      DB.rubricas = data.rubricas || {};
      DB.calificaciones = (data.calificaciones || []).map(g => ({ ...g }));
      DB.anuncios = data.anuncios || [];
      DB.notificaciones = DB.notificaciones || [];
      SERVER_MODE = true;
    }
  }

  async function logout() {
    try { if (SERVER_MODE) await api('logout', {}, 'POST'); } catch (e) { /* ignore */ }
    currentUser = null;
    clearSession();
    const app = document.getElementById('app');
    const landing = document.getElementById('landing');
    if (app) app.classList.add('hidden');
    if (landing) landing.classList.remove('hidden');
    const lf = document.getElementById('login-form');
    if (lf) lf.reset();
    const err = document.getElementById('login-error');
    if (err) err.classList.remove('show');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function bootSession() {
    // Try server mode first
    const sessionInfo = await detectServerMode();
    if (SERVER_MODE) {
      try {
        if (sessionInfo && sessionInfo.authenticated) {
          await loadServerBootstrap();
          enterApp();
          return;
        }
      } catch (e) {
        // fall through to landing
      }
      showLanding();
      return;
    }

    // Demo local mode
    const sess = getSession();
    if (sess && sess.userId) {
      const user = getUser(sess.userId);
      if (user && user.activo) {
        currentUser = user;
        enterApp();
        return;
      }
    }
    showLanding();
  }

  function showLanding() {
    $('#landing').classList.remove('hidden');
    $('#app').classList.add('hidden');
    renderPublicAnnouncements();
  }

  function enterApp() {
    $('#landing').classList.add('hidden');
    $('#app').classList.remove('hidden');
    closeModal('login-modal');
    buildSidebar();
    renderTopbarUser();
    showView('dashboard');
  }

  function renderTopbarUser() {
    if (!currentUser) return;
    $('#topbar-avatar').textContent = getInitials(currentUser.nombre);
    $('#topbar-date').textContent = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  // ==================== NAV / SIDEBAR ====================
  function navItemsForRole(role) {
    const common = [
      { section: 'General' },
      { view: 'dashboard', label: 'Panel principal', icon: 'home' },
      { view: 'perfil', label: 'Mi perfil', icon: 'user' },
      { view: 'anuncios', label: 'Anuncios', icon: 'megaphone' },
    ];
    if (role === 'alumno') {
      return [
        ...common,
        { section: 'Académico' },
        { view: 'mis-calificaciones', label: 'Mis calificaciones', icon: 'grades' },
        { view: 'kardex', label: 'Kardex / Estado', icon: 'kardex' },
        { view: 'horario', label: 'Mi horario', icon: 'clock' },
        { view: 'adeudos', label: 'Adeudo de materias', icon: 'alert' },
      ];
    }
    if (role === 'maestro') {
      return [
        ...common,
        { section: 'Docencia' },
        { view: 'mis-materias', label: 'Mis materias', icon: 'book' },
        { view: 'captura', label: 'Captura de calificaciones', icon: 'edit' },
        { view: 'horario', label: 'Mi horario', icon: 'clock' },
      ];
    }
    // admin
    return [
      ...common,
      { section: 'Gestión académica' },
      { view: 'alumnos', label: 'Alumnos', icon: 'users' },
      { view: 'maestros', label: 'Maestros', icon: 'teacher' },
      { view: 'materias', label: 'Materias', icon: 'book' },
      { view: 'horarios', label: 'Horarios', icon: 'clock' },
      { view: 'captura', label: 'Calificaciones', icon: 'edit' },
      { view: 'reportes', label: 'Estado académico', icon: 'chart' },
    ];
  }

  function iconSvg(name) {
    const icons = {
      home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>',
      user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
      megaphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11v2a1 1 0 001 1h2l3 5V6L6 10H4a1 1 0 00-1 1z"/><path d="M13 8a3 3 0 010 8"/><path d="M16 5a7 7 0 010 14"/></svg>',
      grades: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12l2 2 4-4"/></svg>',
      kardex: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>',
      clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><polyline points="12 6 12 12 16 14"/></svg>',
      alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>',
      edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
      users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
      teacher: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
      chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>',
    };
    return icons[name] || icons.home;
  }

  function buildSidebar() {
    if (!currentUser) return;
    $('#sidebar-user-name').textContent = currentUser.nombre;
    $('#sidebar-user-role').textContent = formatRole(currentUser.role);
    $('#sidebar-avatar').textContent = getInitials(currentUser.nombre);

    const items = navItemsForRole(currentUser.role);
    const nav = $('#sidebar-nav');
    nav.innerHTML = items.map(item => {
      if (item.section) return `<div class="nav-section-label">${escapeHtml(item.section)}</div>`;
      return `
        <button class="nav-item" data-view="${item.view}">
          ${iconSvg(item.icon)}
          <span>${escapeHtml(item.label)}</span>
        </button>`;
    }).join('');

    $$('.nav-item[data-view]', nav).forEach(btn => {
      btn.addEventListener('click', () => showView(btn.dataset.view));
    });
  }
  // ==================== RENDER VIEWS ====================
  function renderView(view) {
    switch (view) {
      case 'dashboard': renderDashboard(); break;
      case 'perfil': renderPerfil(); break;
      case 'mis-calificaciones': renderMisCalificaciones(); break;
      case 'kardex': renderKardex(); break;
      case 'adeudos': renderAdeudos(); break;
      case 'horario': renderHorario(); break;
      case 'captura': renderCaptura(); break;
      case 'mis-materias': renderMisMaterias(); break;
      case 'alumnos': renderAlumnos(); break;
      case 'maestros': renderMaestros(); break;
      case 'materias': renderMaterias(); break;
      case 'horarios': renderHorarios(); break;
      case 'anuncios': renderAnuncios(); break;
      case 'reportes': renderReportes(); break;
    }
  }

  function renderDashboard() {
    if (!currentUser) return;
    setTopbar('Panel principal', 'Bienvenido al sistema académico del Instituto Bíblico Antioquia');
    $('#welcome-heading').textContent = `Bienvenido, ${currentUser.nombre.split(' ')[0]}`;
    const roleMsg = {
      admin: 'Administra alumnos, maestros, materias, horarios y calificaciones desde un solo lugar.',
      maestro: 'Gestiona tus materias, captura calificaciones y consulta tus horarios.',
      alumno: 'Consulta tus calificaciones, horario, kardex y mantente al día con los avisos.'
    };
    $('#welcome-sub').textContent = roleMsg[currentUser.role] || '';

    // Stats
    const statsEl = $('#dashboard-stats');
    let stats = [];
    if (currentUser.role === 'admin') {
      const promedioGeneral = calcPromedioGeneralInstituto();
      stats = [
        { icon: 'users', color: 'navy', value: getAlumnos().length, label: 'Alumnos registrados' },
        { icon: 'teacher', color: 'gold', value: getMaestros().length, label: 'Maestros activos' },
        { icon: 'book', color: 'blue', value: DB.materias.length, label: 'Materias impartidas' },
        { icon: 'chart', color: 'green', value: promedioGeneral !== null ? promedioGeneral : '-', label: 'Promedio general' },
      ];
    } else if (currentUser.role === 'maestro') {
      const mias = getMateriasByMaestro(currentUser.id);
      const alumnosAtendidos = new Set();
      mias.forEach(m => getAlumnos().forEach(a => { if (a.semestre === m.semestre) alumnosAtendidos.add(a.id); }));
      stats = [
        { icon: 'book', color: 'navy', value: mias.length, label: 'Materias asignadas' },
        { icon: 'users', color: 'gold', value: alumnosAtendidos.size, label: 'Alumnos en tus grupos' },
        { icon: 'clock', color: 'blue', value: getHorarioByMaestro(currentUser.id).length, label: 'Bloques de horario' },
        { icon: 'megaphone', color: 'green', value: DB.anuncios.filter(a => a.publicado).length, label: 'Anuncios activos' },
      ];
    } else {
      const mis = getStudentCurrentGrades(currentUser.id);
      const prom = getStudentGeneralAverage(currentUser.id);
      const adeudos = getStudentAdeudos(currentUser.id);
      const aprobadas = mis.filter(r => r.promedio !== null && r.promedio >= 70).length;
      stats = [
        { icon: 'book', color: 'navy', value: mis.length, label: 'Materias este semestre' },
        { icon: 'grades', color: 'green', value: prom !== null ? prom : '-', label: 'Promedio general' },
        { icon: 'kardex', color: 'gold', value: aprobadas, label: 'Materias aprobadas (actual)' },
        { icon: 'alert', color: adeudos.length ? 'red' : 'green', value: adeudos.length, label: 'Adeudos pendientes' },
      ];
    }
    statsEl.innerHTML = stats.map(s => `
      <div class="stat-card">
        <div class="stat-icon ${s.color}">${iconSvg(s.icon)}</div>
        <div>
          <span class="stat-value">${escapeHtml(String(s.value))}</span>
          <span class="stat-label">${escapeHtml(s.label)}</span>
        </div>
      </div>
    `).join('');

    // Announcements
    const recent = DB.anuncios.filter(a => a.publicado).sort((a,b) => (b.fecha||'').localeCompare(a.fecha||'')).slice(0, 3);
    $('#dashboard-announcements').innerHTML = recent.length ? recent.map(a => `
      <div class="ann-list-item" style="padding:14px 0; border:none; border-bottom:1px solid var(--line-light); border-radius:0; background:transparent;">
        <div class="ann-list-body">
          <div class="ann-list-top">
            <h4 style="font-size:15px;">${escapeHtml(a.titulo)}</h4>
            <span class="ann-tag ${tagClass(a.tipo)}" style="margin:0;">${escapeHtml(tipoLabel(a.tipo))}</span>
          </div>
          <p style="font-size:13px;">${escapeHtml(truncate(a.contenido, 110))}</p>
          <div class="ann-meta"><span class="date">${fmtDateShort(a.fecha)}</span></div>
        </div>
      </div>
    `).join('') : '<p class="muted">No hay anuncios por el momento.</p>';

    // Side panel
    const sideTitle = $('#dashboard-side-title');
    const side = $('#dashboard-side');
    if (currentUser.role === 'alumno') {
      sideTitle.textContent = 'Próximas clases';
      const horario = getHorarioBySemestre(currentUser.semestre).slice(0, 4);
      side.innerHTML = horario.length ? horario.map(h => {
        const m = getMateria(h.materiaId);
        return `<div class="schedule-item" style="margin-bottom:10px;">
          <span class="s-time">${escapeHtml(h.dia)} · ${escapeHtml(h.horaInicio)} - ${escapeHtml(h.horaFin)}</span>
          <span class="s-name">${escapeHtml(m?.nombre || 'Materia')}</span>
          <span class="s-meta">Aula: ${escapeHtml(h.aula)}</span>
        </div>`;
      }).join('') : '<p class="muted">No hay horarios asignados.</p>';
    } else if (currentUser.role === 'maestro') {
      sideTitle.textContent = 'Mis materias';
      const mias = getMateriasByMaestro(currentUser.id).slice(0, 5);
      side.innerHTML = mias.length ? mias.map(m => `
        <div style="padding:12px 0; border-bottom:1px solid var(--line-light);">
          <div style="font-weight:700; color:var(--navy); font-size:14px;">${escapeHtml(m.nombre)}</div>
          <div style="font-size:12px; color:var(--ink-muted); margin-top:4px;">${escapeHtml(m.clave)} · ${escapeHtml(semestreLabel(m.semestre))}</div>
        </div>
      `).join('') : '<p class="muted">No tienes materias asignadas.</p>';
    } else {
      sideTitle.textContent = 'Resumen rápido';
      const recientes = DB.calificaciones.slice(-5).reverse();
      side.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div style="padding:14px; background:#faf8f4; border-radius:8px; border:1px solid var(--line-light);">
            <div style="font-size:12px; color:var(--ink-muted); margin-bottom:4px;">Ciclo actual</div>
            <div style="font-weight:700; color:var(--navy); font-size:18px; font-family:var(--font-heading);">${escapeHtml(DB.config.ciclo)}</div>
          </div>
          <div style="padding:14px; background:#faf8f4; border-radius:8px; border:1px solid var(--line-light);">
            <div style="font-size:12px; color:var(--ink-muted); margin-bottom:4px;">Registros de calificaciones</div>
            <div style="font-weight:700; color:var(--navy); font-size:18px; font-family:var(--font-heading);">${DB.calificaciones.length}</div>
          </div>
          <div style="padding:14px; background:#faf8f4; border-radius:8px; border:1px solid var(--line-light);">
            <div style="font-size:12px; color:var(--ink-muted); margin-bottom:4px;">Horarios cargados</div>
            <div style="font-weight:700; color:var(--navy); font-size:18px; font-family:var(--font-heading);">${DB.horarios.length}</div>
          </div>
        </div>`;
    }
  }

  function truncate(str, n) {
    const s = String(str || '');
    return s.length > n ? s.slice(0, n).trim() + '…' : s;
  }
  function tagClass(tipo) {
    return ({ inscripcion: 'tag-inscripcion', fecha: 'tag-fecha', aviso: 'tag-aviso', evento: 'tag-evento' })[tipo] || 'tag-aviso';
  }
  function tipoLabel(tipo) {
    return ({ inscripcion: 'Inscripción', fecha: 'Fecha importante', aviso: 'Aviso', evento: 'Evento' })[tipo] || 'Aviso';
  }

  function calcPromedioGeneralInstituto() {
    const proms = [];
    getAlumnos().forEach(a => {
      const p = getStudentGeneralAverage(a.id);
      if (p !== null) proms.push(p);
    });
    if (!proms.length) return null;
    return round1(avg(proms));
  }
  // ==================== PERFIL ====================
  function renderPerfil() {
    if (!currentUser) return;
    setTopbar('Mi perfil', 'Consulta tu información general y académica');
    $('#profile-avatar').textContent = getInitials(currentUser.nombre);
    $('#profile-name').textContent = currentUser.nombre;
    $('#profile-role').textContent = formatRole(currentUser.role);
    $('#profile-matricula').textContent = currentUser.matricula ? `Matrícula / ID: ${currentUser.matricula}` : '';

    const details = [
      ['Correo institucional', currentUser.email],
      ['Matrícula / ID', currentUser.matricula || '-'],
      ['Teléfono', currentUser.telefono || '-'],
      ['Dirección', currentUser.direccion || '-'],
      ['Estado', currentUser.activo ? 'Activo' : 'Inactivo'],
    ];
    if (currentUser.role === 'maestro') details.push(['Especialidad', currentUser.especialidad || '-']);
    if (currentUser.role === 'alumno') {
      details.push(['Carrera', currentUser.carrera || '-']);
      details.push(['Semestre actual', semestreLabel(currentUser.semestre)]);
      details.push(['Fecha de ingreso', fmtDateShort(currentUser.fechaIngreso)]);
    }
    $('#profile-details').innerHTML = details.map(([k,v]) => `
      <div class="detail-row">
        <span class="detail-label">${escapeHtml(k)}</span>
        <span class="detail-value">${escapeHtml(String(v))}</span>
      </div>
    `).join('');

    // Academic info
    const acad = $('#profile-academic');
    if (currentUser.role === 'alumno') {
      const prom = getStudentGeneralAverage(currentUser.id);
      const materiasCursadas = getStudentGrades(currentUser.id).filter(r => r.promedio !== null).length;
      const aprobadas = countMateriasAprobadas(currentUser.id);
      const adeudos = getStudentAdeudos(currentUser.id).length;
      acad.innerHTML = `
        <div class="academic-info-grid">
          <div class="info-tile"><span class="tile-label">Carrera</span><div class="tile-value small">${escapeHtml(currentUser.carrera || '-')}</div></div>
          <div class="info-tile"><span class="tile-label">Semestre actual</span><div class="tile-value">${escapeHtml(String(currentUser.semestre || '-'))}°</div></div>
          <div class="info-tile"><span class="tile-label">Promedio general</span><div class="tile-value">${prom !== null ? escapeHtml(String(prom)) : '-'}</div></div>
          <div class="info-tile"><span class="tile-label">Materias con calificación</span><div class="tile-value">${materiasCursadas}</div></div>
          <div class="info-tile"><span class="tile-label">Materias aprobadas</span><div class="tile-value" style="color:#247a55;">${aprobadas}</div></div>
          <div class="info-tile"><span class="tile-label">Adeudos pendientes</span><div class="tile-value" style="color:${adeudos ? '#c94a4a' : '#247a55'};">${adeudos}</div></div>
          <div class="info-tile"><span class="tile-label">Ciclo escolar</span><div class="tile-value small">${escapeHtml(DB.config.ciclo)}</div></div>
          <div class="info-tile"><span class="tile-label">Fecha de ingreso</span><div class="tile-value small">${escapeHtml(fmtDateShort(currentUser.fechaIngreso))}</div></div>
        </div>`;
    } else if (currentUser.role === 'maestro') {
      const mias = getMateriasByMaestro(currentUser.id);
      const alumnos = new Set();
      mias.forEach(m => getAlumnos().forEach(a => { if (a.semestre === m.semestre) alumnos.add(a.id); }));
      acad.innerHTML = `
        <div class="academic-info-grid">
          <div class="info-tile"><span class="tile-label">Especialidad</span><div class="tile-value small">${escapeHtml(currentUser.especialidad || '-')}</div></div>
          <div class="info-tile"><span class="tile-label">Materias asignadas</span><div class="tile-value">${mias.length}</div></div>
          <div class="info-tile"><span class="tile-label">Alumnos atendidos</span><div class="tile-value">${alumnos.size}</div></div>
          <div class="info-tile"><span class="tile-label">Ciclo escolar</span><div class="tile-value small">${escapeHtml(DB.config.ciclo)}</div></div>
        </div>
        <div style="margin-top:20px;">
          <h4 style="font-family:var(--font-heading); color:var(--navy); margin-bottom:10px;">Materias</h4>
          ${mias.length ? `<ul style="padding-left:18px; color:var(--ink-muted); line-height:1.9;">${mias.map(m => `<li><strong style="color:var(--navy);">${escapeHtml(m.nombre)}</strong> (${escapeHtml(m.clave)}) - ${escapeHtml(semestreLabel(m.semestre))}</li>`).join('')}</ul>` : '<p class="muted">Sin materias asignadas.</p>'}
        </div>`;
    } else {
      acad.innerHTML = `
        <div class="academic-info-grid">
          <div class="info-tile"><span class="tile-label">Rol</span><div class="tile-value small">Administrador</div></div>
          <div class="info-tile"><span class="tile-label">Ciclo escolar</span><div class="tile-value small">${escapeHtml(DB.config.ciclo)}</div></div>
          <div class="info-tile"><span class="tile-label">Alumnos registrados</span><div class="tile-value">${getAlumnos().length}</div></div>
          <div class="info-tile"><span class="tile-label">Maestros registrados</span><div class="tile-value">${getMaestros().length}</div></div>
        </div>`;
    }
  }
  // ==================== MIS CALIFICACIONES (ALUMNO) ====================
  function renderMisCalificaciones() {
    if (!currentUser) return;
    setTopbar('Mis calificaciones', 'Consulta tus calificaciones por semestre y tu promedio');
    const filter = $('#alumno-semestre-filter');
    const sems = [...new Set(DB.materias.filter(m => m.semestre <= currentUser.semestre).map(m => m.semestre))].sort((a,b)=>a-b);
    const currentVal = filter.value || String(currentUser.semestre);
    filter.innerHTML = `<option value="actual">Semestre actual (${semestreLabel(currentUser.semestre)})</option>` +
      sems.map(s => `<option value="${s}">${escapeHtml(semestreLabel(s))}</option>`).join('') +
      `<option value="todos">Todos</option>`;
    filter.value = [...filter.options].some(o => o.value === currentVal) ? currentVal : 'actual';
    filter.onchange = () => renderMisCalificacionesTable();

    renderMisCalificacionesTable();
  }

  function renderMisCalificacionesTable() {
    const filterVal = $('#alumno-semestre-filter').value;
    let rows = getStudentGrades(currentUser.id);
    if (filterVal === 'actual') {
      rows = rows.filter(r => Number(r.materia.semestre) === Number(currentUser.semestre));
    } else if (filterVal !== 'todos') {
      rows = rows.filter(r => Number(r.materia.semestre) === Number(filterVal));
    }

    const tbody = $('#alumno-grades-body');
    if (!rows.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="8">No hay materias para mostrar en este filtro.</td></tr>`;
      $('#alumno-grades-summary').innerHTML = '';
      return;
    }

    tbody.innerHTML = rows.map(r => {
      const g = r.grade || {};
      const prom = r.promedio;
      const est = estadoFromPromedio(prom);
      return `<tr>
        <td><strong style="color:var(--navy);">${escapeHtml(r.materia.nombre)}</strong><div style="font-size:12px;color:var(--ink-muted);">${escapeHtml(r.materia.clave)}</div></td>
        <td>${escapeHtml(getMaestroName(r.materia.maestroId))}</td>
        <td>${g.p1 ?? '-'}</td>
        <td>${g.p2 ?? '-'}</td>
        <td>${g.trabajos ?? '-'}</td>
        <td>${g.final ?? '-'}</td>
        <td class="avg-cell ${prom === null ? '' : (prom >= 70 ? 'pass' : 'fail')}">${prom !== null ? prom : '-'}</td>
        <td><span class="badge ${est.class}">${est.text}</span></td>
      </tr>`;
    }).join('');

    const proms = rows.filter(r => r.promedio !== null).map(r => r.promedio);
    const promedio = proms.length ? round1(avg(proms)) : null;
    const aprobadas = rows.filter(r => r.promedio !== null && r.promedio >= 70).length;
    const reprobadas = rows.filter(r => r.promedio !== null && r.promedio < 70).length;
    $('#alumno-grades-summary').innerHTML = `
      <div class="summary-item"><span class="s-label">Promedio del periodo</span><span class="s-value ${promedio !== null ? (promedio >= 70 ? 'good' : 'bad') : ''}">${promedio !== null ? promedio : '-'}</span></div>
      <div class="summary-item"><span class="s-label">Materias mostradas</span><span class="s-value">${rows.length}</span></div>
      <div class="summary-item"><span class="s-label">Aprobadas</span><span class="s-value good">${aprobadas}</span></div>
      <div class="summary-item"><span class="s-label">Reprobadas</span><span class="s-value ${reprobadas ? 'bad' : ''}">${reprobadas}</span></div>
    `;
  }

  // ==================== KARDEX / ESTADO ACADÉMICO ====================
  function renderKardex() {
    if (!currentUser) return;
    setTopbar('Kardex y estado académico', 'Consulta tu historial académico y descarga tu kardex');
    const alumno = currentUser;
    const prom = getStudentGeneralAverage(alumno.id);
    const rows = getStudentGrades(alumno.id);

    $('#kardex-student-info').innerHTML = `
      <div class="kardex-info-item"><span class="k-label">Alumno</span><span class="k-value">${escapeHtml(alumno.nombre)}</span></div>
      <div class="kardex-info-item"><span class="k-label">Matrícula</span><span class="k-value">${escapeHtml(alumno.matricula || '-')}</span></div>
      <div class="kardex-info-item"><span class="k-label">Carrera</span><span class="k-value">${escapeHtml(alumno.carrera || '-')}</span></div>
      <div class="kardex-info-item"><span class="k-label">Semestre actual</span><span class="k-value">${escapeHtml(semestreLabel(alumno.semestre))}</span></div>
    `;

    const tbody = $('#kardex-body');
    if (!rows.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="6">No hay registros académicos.</td></tr>`;
    } else {
      tbody.innerHTML = rows.map(r => {
        const est = estadoFromPromedio(r.promedio);
        return `<tr>
          <td>${escapeHtml(r.materia.clave)}</td>
          <td><strong style="color:var(--navy);">${escapeHtml(r.materia.nombre)}</strong></td>
          <td>${escapeHtml(semestreLabel(r.materia.semestre))}</td>
          <td>${escapeHtml(String(r.materia.creditos))}</td>
          <td class="avg-cell ${r.promedio === null ? '' : (r.promedio >= 70 ? 'pass' : 'fail')}">${r.promedio !== null ? r.promedio : '-'}</td>
          <td><span class="badge ${est.class}">${est.text}</span></td>
        </tr>`;
      }).join('');
    }

    const creditosCursados = rows.filter(r => r.promedio !== null && r.promedio >= 70).reduce((s, r) => s + Number(r.materia.creditos || 0), 0);
    const creditosTotales = rows.reduce((s, r) => s + Number(r.materia.creditos || 0), 0);
    const aprobadas = rows.filter(r => r.promedio !== null && r.promedio >= 70).length;
    const adeudos = getStudentAdeudos(alumno.id).length;
    $('#kardex-summary').innerHTML = `
      <div class="summary-item"><span class="s-label">Promedio general</span><span class="s-value ${prom !== null ? (prom >= 70 ? 'good' : 'bad') : ''}">${prom !== null ? prom : '-'}</span></div>
      <div class="summary-item"><span class="s-label">Materias aprobadas</span><span class="s-value good">${aprobadas}</span></div>
      <div class="summary-item"><span class="s-label">Créditos aprobados</span><span class="s-value">${creditosCursados} / ${creditosTotales}</span></div>
      <div class="summary-item"><span class="s-label">Adeudos</span><span class="s-value ${adeudos ? 'bad' : 'good'}">${adeudos}</span></div>
      <div class="summary-item"><span class="s-label">Situación</span><span class="s-value" style="font-size:16px;">${adeudos ? '<span style="color:#c94a4a;">Con adeudos</span>' : '<span style="color:#247a55;">Regular</span>'}</span></div>
    `;
  }

  function downloadKardexPDF() {
    if (!currentUser) return;
    const alumno = currentUser;
    const rows = getStudentGrades(alumno.id);
    const prom = getStudentGeneralAverage(alumno.id);
    const adeudos = getStudentAdeudos(alumno.id);
    const creditosCursados = rows.filter(r => r.promedio !== null && r.promedio >= 70).reduce((s, r) => s + Number(r.materia.creditos || 0), 0);
    const creditosTotales = rows.reduce((s, r) => s + Number(r.materia.creditos || 0), 0);

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Kardex - ${escapeHtml(alumno.nombre)}</title>
<style>
  body{font-family:Georgia,'Times New Roman',serif;color:#1e2430;margin:40px;line-height:1.5;}
  .header{display:flex;align-items:flex-start;justify-content:space-between;border-bottom:3px solid #142a52;padding-bottom:18px;margin-bottom:24px;}
  .brand h1{margin:0;font-size:26px;color:#142a52;letter-spacing:2px;}
  .brand p{margin:4px 0 0;color:#9a7a18;font-size:12px;letter-spacing:2px;text-transform:uppercase;}
  .doc-title{text-align:right;}
  .doc-title h2{margin:0;font-size:20px;color:#142a52;}
  .doc-title p{margin:6px 0 0;color:#666;font-size:13px;}
  .info{display:grid;grid-template-columns:repeat(2,1fr);gap:8px 24px;margin-bottom:22px;background:#faf8f4;padding:16px;border:1px solid #e6e0d4;}
  .info div{font-size:13px;} .info strong{color:#142a52;}
  table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;}
  th,td{padding:10px 10px;border-bottom:1px solid #ddd;text-align:left;}
  th{background:#142a52;color:#fff;font-size:11px;letter-spacing:0.5px;text-transform:uppercase;}
  tr:nth-child(even){background:#faf9f6;}
  .summary{display:flex;gap:30px;flex-wrap:wrap;padding:16px;background:#faf8f4;border:1px solid #e6e0d4;margin-top:10px;}
  .summary .item .label{font-size:10px;text-transform:uppercase;color:#666;letter-spacing:0.8px;}
  .summary .item .val{font-size:20px;font-weight:bold;color:#142a52;margin-top:2px;}
  .footer{margin-top:36px;padding-top:16px;border-top:1px solid #ddd;font-size:11px;color:#666;display:flex;justify-content:space-between;}
  .status-ok{color:#247a55;font-weight:bold;}
  .status-bad{color:#c94a4a;font-weight:bold;}
  @media print{body{margin:20px;}}
</style>
</head>
<body>
  <div class="header">
    <div class="brand">
      <h1>ANTIOQUIA</h1>
      <p>Instituto Bíblico</p>
    </div>
    <div class="doc-title">
      <h2>Kardex Académico</h2>
      <p>Estado académico del alumno</p>
      <p>Fecha de emisión: ${new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'long',year:'numeric'})}</p>
    </div>
  </div>
  <div class="info">
    <div><strong>Alumno:</strong> ${escapeHtml(alumno.nombre)}</div>
    <div><strong>Matrícula:</strong> ${escapeHtml(alumno.matricula || '-')}</div>
    <div><strong>Correo:</strong> ${escapeHtml(alumno.email)}</div>
    <div><strong>Carrera:</strong> ${escapeHtml(alumno.carrera || '-')}</div>
    <div><strong>Semestre actual:</strong> ${escapeHtml(semestreLabel(alumno.semestre))}</div>
    <div><strong>Ciclo:</strong> ${escapeHtml(DB.config.ciclo)}</div>
  </div>
  <table>
    <thead><tr><th>Clave</th><th>Materia</th><th>Semestre</th><th>Créditos</th><th>Calificación</th><th>Estado</th></tr></thead>
    <tbody>
      ${rows.map(r => {
        const est = r.promedio === null ? 'Pendiente' : (r.promedio >= 70 ? 'Aprobada' : 'Reprobada');
        return `<tr>
          <td>${escapeHtml(r.materia.clave)}</td>
          <td>${escapeHtml(r.materia.nombre)}</td>
          <td>${escapeHtml(semestreLabel(r.materia.semestre))}</td>
          <td>${r.materia.creditos}</td>
          <td>${r.promedio !== null ? r.promedio : '-'}</td>
          <td class="${r.promedio !== null && r.promedio >= 70 ? 'status-ok' : (r.promedio !== null ? 'status-bad' : '')}">${est}</td>
        </tr>`;
      }).join('')}
    </tbody>
  </table>
  <div class="summary">
    <div class="item"><div class="label">Promedio general</div><div class="val">${prom !== null ? prom : '-'}</div></div>
    <div class="item"><div class="label">Créditos aprobados</div><div class="val">${creditosCursados} / ${creditosTotales}</div></div>
    <div class="item"><div class="label">Materias aprobadas</div><div class="val">${rows.filter(r=>r.promedio!==null && r.promedio>=70).length}</div></div>
    <div class="item"><div class="label">Adeudos</div><div class="val" style="color:${adeudos.length ? '#c94a4a':'#247a55'}">${adeudos.length}</div></div>
    <div class="item"><div class="label">Situación académica</div><div class="val" style="color:${adeudos.length ? '#c94a4a':'#247a55'}">${adeudos.length ? 'Con adeudos' : 'Regular'}</div></div>
  </div>
  <div class="footer">
    <span>Instituto Bíblico Antioquia · Sistema de Gestión Académica</span>
    <span>Documento generado electrónicamente</span>
  </div>
</body>
</html>`;

    const w = window.open('', '_blank');
    if (!w) {
      showToast('Ventana bloqueada', 'Permite las ventanas emergentes para descargar el kardex.', 'error');
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 400);
  }
  // ==================== ADEUDOS (ALUMNO) ====================
  function renderAdeudos() {
    if (!currentUser) return;
    setTopbar('Adeudo de materias', 'Consulta las materias pendientes o reprobadas');
    const adeudos = getStudentAdeudos(currentUser.id);
    const reprobadas = adeudos.filter(a => a.estado === 'Reprobada').length;
    const pendientes = adeudos.filter(a => a.estado === 'Pendiente').length;

    $('#adeudo-summary').innerHTML = `
      <div class="adeudo-card ${adeudos.length ? 'danger' : 'ok'}">
        <span class="a-num">${adeudos.length}</span>
        <span class="a-label">Total de adeudos</span>
      </div>
      <div class="adeudo-card ${reprobadas ? 'danger' : 'ok'}">
        <span class="a-num">${reprobadas}</span>
        <span class="a-label">Materias reprobadas</span>
      </div>
      <div class="adeudo-card ${pendientes ? 'warn' : 'ok'}">
        <span class="a-num">${pendientes}</span>
        <span class="a-label">Pendientes por calificar</span>
      </div>
    `;

    const tbody = $('#adeudo-body');
    if (!adeudos.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="5"><span style="color:#247a55; font-weight:600;">¡Sin adeudos! Estás al corriente en tus materias.</span></td></tr>`;
      return;
    }
    tbody.innerHTML = adeudos.map(a => `
      <tr>
        <td>${escapeHtml(a.materia.clave)}</td>
        <td><strong style="color:var(--navy);">${escapeHtml(a.materia.nombre)}</strong></td>
        <td>${escapeHtml(semestreLabel(a.materia.semestre))}</td>
        <td>${escapeHtml(a.motivo)}</td>
        <td><span class="badge ${a.estado === 'Reprobada' ? 'badge-danger' : 'badge-warn'}">${escapeHtml(a.estado)}</span></td>
      </tr>
    `).join('');
  }

  // ==================== HORARIO ====================
  function renderHorario() {
    if (!currentUser) return;
    setTopbar('Mi horario', 'Consulta tu carga de horarios');
    const isAlumno = currentUser.role === 'alumno';
    let items = [];
    let sub = '';

    if (isAlumno) {
      items = getHorarioBySemestre(currentUser.semestre);
      sub = `Horario de ${semestreLabel(currentUser.semestre)} · Ciclo ${DB.config.ciclo}`;
    } else if (currentUser.role === 'maestro') {
      items = getHorarioByMaestro(currentUser.id);
      sub = `Tus clases asignadas · Ciclo ${DB.config.ciclo}`;
    } else {
      // admin shouldn't land here normally, but show all
      items = DB.horarios;
      sub = `Todos los horarios · Ciclo ${DB.config.ciclo}`;
    }
    $('#horario-sub').textContent = sub;

    const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    const grid = $('#horario-grid');
    grid.innerHTML = days.map(day => {
      const dayItems = items.filter(h => h.dia === day).sort((a,b) => (a.horaInicio||'').localeCompare(b.horaInicio||''));
      return `
        <div class="schedule-day">
          <div class="schedule-day-header">${day}</div>
          <div class="schedule-day-body">
            ${dayItems.length ? dayItems.map(h => {
              const m = getMateria(h.materiaId);
              const maestro = m ? getMaestroName(m.maestroId) : '';
              return `
                <div class="schedule-item">
                  <span class="s-time">${escapeHtml(h.horaInicio)} - ${escapeHtml(h.horaFin)}</span>
                  <span class="s-name">${escapeHtml(m?.nombre || 'Materia')}</span>
                  <span class="s-meta">${escapeHtml(m?.clave || '')}${maestro && isAlumno ? '<br>Maestro: ' + escapeHtml(maestro) : ''}<br>Aula: ${escapeHtml(h.aula)}</span>
                </div>`;
            }).join('') : '<div class="schedule-empty">Sin clases</div>'}
          </div>
        </div>`;
    }).join('');
  }
  // ==================== CAPTURA DE CALIFICACIONES (MAESTRO / ADMIN) ====================
  function renderCaptura() {
    if (!currentUser) return;
    setTopbar('Captura de calificaciones', 'Registra calificaciones y configura la rúbrica por materia');

    let materias = [];
    if (currentUser.role === 'admin') {
      materias = DB.materias.slice().sort((a,b) => a.semestre - b.semestre || a.nombre.localeCompare(b.nombre));
    } else if (currentUser.role === 'maestro') {
      materias = getMateriasByMaestro(currentUser.id);
    } else {
      $('#captura-materia').innerHTML = '';
      return;
    }

    const sel = $('#captura-materia');
    if (!materias.length) {
      sel.innerHTML = '<option value="">Sin materias asignadas</option>';
      $('#rubric-grid').innerHTML = '';
      $('#captura-thead').innerHTML = '';
      $('#captura-tbody').innerHTML = '<tr class="empty-row"><td colspan="7">No hay materias disponibles.</td></tr>';
      return;
    }
    const prev = currentCapturaMateria && materias.some(m => m.id === currentCapturaMateria) ? currentCapturaMateria : materias[0].id;
    currentCapturaMateria = prev;
    sel.innerHTML = materias.map(m => `<option value="${m.id}">${escapeHtml(m.clave)} - ${escapeHtml(m.nombre)} (${escapeHtml(semestreLabel(m.semestre))})</option>`).join('');
    sel.value = prev;
    sel.onchange = () => { currentCapturaMateria = sel.value; renderCapturaTable(); };

    renderCapturaTable();
  }

  function renderCapturaTable() {
    const materiaId = currentCapturaMateria;
    const materia = getMateria(materiaId);
    if (!materia) return;
    const rubrica = getRubrica(materiaId);
    const alumnos = getAlumnos().filter(a => Number(a.semestre) === Number(materia.semestre) && a.activo);

    // Rubric config
    const rubricGrid = $('#rubric-grid');
    const fields = [
      { key: 'p1', label: 'Parcial 1' },
      { key: 'p2', label: 'Parcial 2' },
      { key: 'trabajos', label: 'Trabajos / Tareas' },
      { key: 'final', label: 'Examen final' },
    ];
    rubricGrid.innerHTML = fields.map(f => `
      <div class="rubric-item">
        <label for="rub-${f.key}">${f.label}</label>
        <div class="rubric-input-wrap">
          <input type="number" id="rub-${f.key}" min="0" max="100" value="${rubrica[f.key]}" data-rubric-key="${f.key}">
          <span class="pct">%</span>
        </div>
      </div>
    `).join('');

    const updateRubricTotal = () => {
      const r = readRubricFromInputs();
      const total = r.p1 + r.p2 + r.trabajos + r.final;
      const el = $('#rubric-total');
      el.textContent = `Total: ${total}%`;
      el.className = 'rubric-total ' + (total === 100 ? 'ok' : 'bad');
      return total;
    };
    $$('#rubric-grid input').forEach(inp => inp.addEventListener('input', () => {
      updateRubricTotal();
      // live recalc averages
      recalcCaptureAverages();
    }));
    updateRubricTotal();

    // Table
    $('#captura-thead').innerHTML = `
      <tr>
        <th>Matrícula</th>
        <th>Alumno</th>
        <th>Parcial 1 <span style="font-weight:500;">(${rubrica.p1}%)</span></th>
        <th>Parcial 2 <span style="font-weight:500;">(${rubrica.p2}%)</span></th>
        <th>Trabajos <span style="font-weight:500;">(${rubrica.trabajos}%)</span></th>
        <th>Examen final <span style="font-weight:500;">(${rubrica.final}%)</span></th>
        <th>Promedio</th>
        <th>Estado</th>
      </tr>`;

    const tbody = $('#captura-tbody');
    if (!alumnos.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="8">No hay alumnos inscritos en ${escapeHtml(semestreLabel(materia.semestre))}.</td></tr>`;
      return;
    }
    tbody.innerHTML = alumnos.map(a => {
      const g = getGrade(a.id, materiaId) || {};
      const prom = calcPromedio(g, rubrica);
      const est = estadoFromPromedio(prom);
      return `<tr data-alumno-id="${a.id}">
        <td>${escapeHtml(a.matricula || '-')}</td>
        <td><strong style="color:var(--navy);">${escapeHtml(a.nombre)}</strong></td>
        <td><input class="grade-input" type="number" min="0" max="100" step="1" data-field="p1" value="${g.p1 ?? ''}"></td>
        <td><input class="grade-input" type="number" min="0" max="100" step="1" data-field="p2" value="${g.p2 ?? ''}"></td>
        <td><input class="grade-input" type="number" min="0" max="100" step="1" data-field="trabajos" value="${g.trabajos ?? ''}"></td>
        <td><input class="grade-input" type="number" min="0" max="100" step="1" data-field="final" value="${g.final ?? ''}"></td>
        <td class="avg-cell ${prom === null ? '' : (prom >= 70 ? 'pass' : 'fail')}" data-avg>${prom !== null ? prom : '-'}</td>
        <td data-status><span class="badge ${est.class}">${est.text}</span></td>
      </tr>`;
    }).join('');

    $$('#captura-tbody .grade-input').forEach(inp => {
      inp.addEventListener('input', () => {
        // clamp visual
        const v = inp.value === '' ? '' : Number(inp.value);
        if (v !== '' && (v < 0 || v > 100 || isNaN(v))) inp.classList.add('invalid'); else inp.classList.remove('invalid');
        recalcCaptureAverages();
      });
    });
  }

  function readRubricFromInputs() {
    const get = (k) => {
      const el = $(`#rub-${k}`);
      const n = Number(el?.value);
      return isNaN(n) ? 0 : n;
    };
    return { p1: get('p1'), p2: get('p2'), trabajos: get('trabajos'), final: get('final') };
  }

  function recalcCaptureAverages() {
    const rubrica = readRubricFromInputs();
    $$('#captura-tbody tr[data-alumno-id]').forEach(tr => {
      const g = {};
      $$('.grade-input', tr).forEach(inp => {
        const f = inp.dataset.field;
        g[f] = inp.value === '' ? null : Number(inp.value);
      });
      const prom = calcPromedio(g, rubrica);
      const avgEl = $('[data-avg]', tr);
      const statusEl = $('[data-status]', tr);
      const est = estadoFromPromedio(prom);
      avgEl.textContent = prom !== null ? prom : '-';
      avgEl.className = 'avg-cell ' + (prom === null ? '' : (prom >= 70 ? 'pass' : 'fail'));
      statusEl.innerHTML = `<span class="badge ${est.class}">${est.text}</span>`;
    });
    // update header percentages too
    const ths = $$('#captura-thead th');
    if (ths.length >= 7) {
      ths[2].innerHTML = `Parcial 1 <span style="font-weight:500;">(${rubrica.p1}%)</span>`;
      ths[3].innerHTML = `Parcial 2 <span style="font-weight:500;">(${rubrica.p2}%)</span>`;
      ths[4].innerHTML = `Trabajos <span style="font-weight:500;">(${rubrica.trabajos}%)</span>`;
      ths[5].innerHTML = `Examen final <span style="font-weight:500;">(${rubrica.final}%)</span>`;
    }
  }

  function collectCaptureGrades() {
    const rows = [];
    $$('#captura-tbody tr[data-alumno-id]').forEach(tr => {
      const alumnoId = tr.dataset.alumnoId;
      const data = {};
      let invalid = false;
      $$('.grade-input', tr).forEach(inp => {
        const f = inp.dataset.field;
        if (inp.value === '') { data[f] = null; return; }
        const n = Number(inp.value);
        if (isNaN(n) || n < 0 || n > 100) { invalid = true; inp.classList.add('invalid'); }
        else { data[f] = round1(n); inp.classList.remove('invalid'); }
      });
      rows.push({ alumnoId, data, invalid });
    });
    return rows;
  }

  async function saveGrades(notify) {
    const materiaId = currentCapturaMateria;
    const materia = getMateria(materiaId);
    if (!materia) { showToast('Error', 'Selecciona una materia.', 'error'); return; }

    const rubrica = readRubricFromInputs();
    const total = rubrica.p1 + rubrica.p2 + rubrica.trabajos + rubrica.final;
    if (total !== 100) {
      showToast('Rúbrica inválida', 'La suma de porcentajes debe ser exactamente 100%.', 'error');
      return;
    }
    setRubrica(materiaId, rubrica);

    const rows = collectCaptureGrades();
    if (rows.some(r => r.invalid)) {
      showToast('Calificaciones inválidas', 'Revisa que todas las calificaciones estén entre 0 y 100.', 'error');
      return;
    }

    if (SERVER_MODE) {
      try {
        const payload = {
          materiaId: Number(materiaId),
          rubrica,
          notify: !!notify,
          rows: rows.map(r => ({ alumnoId: Number(r.alumnoId), ...r.data }))
        };
        const res = await api('save_grades', payload, 'POST');
        await loadServerBootstrap();
        renderCapturaTable();
        if (notify) {
          const sent = res.sent || [];
          const failed = res.failed || [];
          let msg = `Calificaciones guardadas. Correos enviados: ${sent.length}.`;
          if (failed.length) msg += ` Fallidos: ${failed.length}. Revisa la configuración SMTP en api/config.php.`;
          openNotificationResult(sent, failed, materia);
          showToast(failed.length ? 'Guardado con avisos' : 'Calificaciones guardadas', msg, failed.length ? 'warn' : 'success');
        } else {
          showToast('Calificaciones guardadas', 'Las calificaciones se guardaron correctamente en la base de datos.', 'success');
        }
      } catch (e) {
        showToast('Error al guardar', e.message || 'No se pudieron guardar las calificaciones.', 'error');
      }
      return;
    }

    // Demo local
    rows.forEach(r => upsertGrade(r.alumnoId, materiaId, r.data));
    if (notify) {
      sendGradeNotifications(materia, rows);
      showToast('Calificaciones guardadas', 'Se guardaron las calificaciones y se generó la notificación (modo demo local).', 'success');
    } else {
      showToast('Calificaciones guardadas', 'Las calificaciones se guardaron correctamente (modo demo local).', 'success');
    }
    renderCapturaTable();
  }

  function sendGradeNotifications(materia, rows) {
    // Simulación de envío de correo: registramos en DB.notificaciones y mostramos detalle.
    const now = new Date().toISOString();
    const sent = [];
    rows.forEach(r => {
      const alumno = getUser(r.alumnoId);
      if (!alumno || !alumno.email) return;
      // only notify if there is some grade
      const hasAny = Object.values(r.data).some(v => v !== null && v !== undefined);
      if (!hasAny) return;
      const rubrica = getRubrica(materia.id);
      const prom = calcPromedio(r.data, rubrica);
      const link = `${location.origin}${location.pathname}#kardex?alumno=${encodeURIComponent(alumno.matricula || alumno.id)}`;
      const notif = {
        id: uid('n'),
        fecha: now,
        to: alumno.email,
        alumnoId: alumno.id,
        alumnoNombre: alumno.nombre,
        materia: materia.nombre,
        promedio: prom,
        linkKardex: link,
        mensaje: `Hola ${alumno.nombre}, se han actualizado tus calificaciones en ${materia.nombre}. Promedio actual: ${prom !== null ? prom : 'N/A'}. Puedes consultar y descargar tu kardex en: ${link}`
      };
      DB.notificaciones.push(notif);
      sent.push(notif);
    });
    saveDB();

    // Show a simple "email preview" modal-like toast/list via alert-ish modal
    if (sent.length) {
      const preview = sent.slice(0, 4).map(n => `• ${n.alumnoNombre} <${n.to}> (Prom: ${n.promedio ?? '-'})`).join('\n');
      const more = sent.length > 4 ? `\n... y ${sent.length - 4} más.` : '';
      // Use a custom modal for preview
      openNotificationPreview(sent, materia);
    } else {
      showToast('Sin destinatarios', 'No hubo alumnos con calificación para notificar.', 'warn');
    }
  }

  function openNotificationPreview(notifs, materia) {
    // Demo local
    openNotificationResult(
      notifs.map(n => ({ nombre: n.alumnoNombre, email: n.to, promedio: n.promedio })),
      [],
      materia,
      true
    );
  }

  function openNotificationResult(sent, failed, materia, isDemo = false) {
    let modal = document.getElementById('notif-preview-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'modal-overlay';
      modal.id = 'notif-preview-modal';
      modal.innerHTML = `
        <div class="modal wide">
          <button class="modal-close" id="notif-preview-close" aria-label="Cerrar">&times;</button>
          <div class="modal-header">
            <h2 id="notif-preview-title">Notificaciones</h2>
            <p class="modal-sub" id="notif-preview-sub"></p>
          </div>
          <div id="notif-preview-body" style="max-height:55vh; overflow:auto;"></div>
          <div style="margin-top:18px; display:flex; justify-content:flex-end;">
            <button class="btn btn-gold" id="notif-preview-ok">Entendido</button>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeModal('notif-preview-modal'); });
      modal.querySelector('#notif-preview-close').addEventListener('click', () => closeModal('notif-preview-modal'));
      modal.querySelector('#notif-preview-ok').addEventListener('click', () => closeModal('notif-preview-modal'));
    }
    const title = modal.querySelector('#notif-preview-title');
    const sub = modal.querySelector('#notif-preview-sub');
    const body = modal.querySelector('#notif-preview-body');
    title.textContent = isDemo ? 'Notificaciones generadas (modo demo local)' : 'Resultado de notificaciones por correo';
    sub.textContent = isDemo
      ? 'Se generó el mensaje con el enlace al kardex. Para envío real configura SMTP en api/config.php y usa el sistema en un servidor PHP.'
      : 'Se intentó enviar un correo a cada alumno con el enlace para consultar/descargar su kardex y estado académico.';

    const sentHtml = sent.length ? `
      <div style="margin-bottom:14px; padding:12px 14px; background:#f6fbf8; border:1px solid #cfe8d9; border-radius:8px; color:#247a55; font-size:13px;">
        <strong>${sent.length}</strong> correo(s) ${isDemo ? 'generado(s)' : 'enviado(s)'} para <strong>${escapeHtml(materia.nombre)}</strong>.
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${sent.map(n => `
          <div style="border:1px solid var(--line); border-radius:8px; padding:12px 14px; background:#faf8f4;">
            <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
              <div><strong style="color:var(--navy);">${escapeHtml(n.nombre || n.alumnoNombre || '')}</strong> <span style="color:var(--ink-muted);">&lt;${escapeHtml(n.email || n.to || '')}&gt;</span></div>
              <span class="badge ${(n.promedio !== null && n.promedio !== undefined && Number(n.promedio) >= 70) ? 'badge-success' : ((n.promedio !== null && n.promedio !== undefined) ? 'badge-danger' : 'badge-neutral')}">Promedio: ${escapeHtml(String(n.promedio ?? '-'))}</span>
            </div>
          </div>`).join('')}
      </div>` : `<div style="padding:12px 14px; background:#fff8f0; border:1px solid #f2dfbf; border-radius:8px; color:#a86a12; font-size:13px;">No se generaron/envíaron correos (no había calificaciones para notificar).</div>`;

    const failedHtml = failed.length ? `
      <div style="margin-top:16px;">
        <div style="margin-bottom:10px; padding:12px 14px; background:#fdeeee; border:1px solid #f2cdcd; border-radius:8px; color:#a33; font-size:13px;">
          <strong>${failed.length}</strong> correo(s) fallaron. Revisa la configuración SMTP en <code>api/config.php</code>.
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${failed.map(n => `
            <div style="border:1px solid #f2cdcd; border-radius:8px; padding:12px 14px; background:#fffafa;">
              <div style="font-weight:700; color:var(--navy);">${escapeHtml(n.nombre || '')} <span style="font-weight:400; color:var(--ink-muted);">&lt;${escapeHtml(n.email || '')}&gt;</span></div>
              <div style="font-size:12px; color:#a33; margin-top:6px;">${escapeHtml(n.error || 'Error desconocido')}</div>
            </div>`).join('')}
        </div>
      </div>` : '';

    body.innerHTML = sentHtml + failedHtml;
    modal.classList.add('show');
    modal.style.display = 'flex';
  }
  // ==================== MIS MATERIAS (MAESTRO) ====================
  function renderMisMaterias() {
    if (!currentUser) return;
    setTopbar('Mis materias', 'Materias asignadas para el ciclo actual');
    const materias = currentUser.role === 'admin' ? DB.materias : getMateriasByMaestro(currentUser.id);
    const grid = $('#maestro-materias-grid');
    if (!materias.length) {
      grid.innerHTML = '<p class="muted">No tienes materias asignadas.</p>';
      return;
    }
    grid.innerHTML = materias.map(m => {
      const alumnos = getAlumnos().filter(a => Number(a.semestre) === Number(m.semestre));
      const horario = DB.horarios.filter(h => h.materiaId === m.id);
      return `
        <div class="subject-card">
          <span class="subj-code">${escapeHtml(m.clave)}</span>
          <h4>${escapeHtml(m.nombre)}</h4>
          <div class="subject-meta">
            <span><strong>Semestre:</strong> ${escapeHtml(semestreLabel(m.semestre))}</span>
            <span><strong>Créditos:</strong> ${escapeHtml(String(m.creditos))}</span>
            <span><strong>Alumnos en semestre:</strong> ${alumnos.length}</span>
            <span><strong>Horario:</strong> ${horario.length ? horario.map(h => `${h.dia} ${h.horaInicio}-${h.horaFin}`).join(', ') : 'Sin asignar'}</span>
          </div>
          <button class="btn btn-outline btn-sm" data-capturar-materia="${m.id}">Capturar calificaciones</button>
        </div>`;
    }).join('');

    $$('[data-capturar-materia]', grid).forEach(btn => {
      btn.addEventListener('click', () => {
        currentCapturaMateria = btn.dataset.capturarMateria;
        showView('captura');
      });
    });
  }

  // ==================== ALUMNOS (ADMIN) ====================
  function renderAlumnos() {
    if (!currentUser) return;
    setTopbar('Alumnos', 'Gestión de alumnos registrados');
    const q = ($('#alumnos-search')?.value || '').trim().toLowerCase();
    const tbody = $('#alumnos-body');
    const canManage = currentUser.role === 'admin';
    $('#btn-add-alumno').style.display = canManage ? '' : 'none';

    const alumnos = getAlumnos().filter(a => {
      if (!q) return true;
      return [a.nombre, a.email, a.matricula, a.carrera, String(a.semestre)].join(' ').toLowerCase().includes(q);
    });

    if (!alumnos.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="7">No se encontraron alumnos.</td></tr>`;
      return;
    }
    tbody.innerHTML = alumnos.map(a => `
      <tr>
        <td><strong>${escapeHtml(a.matricula || '-')}</strong></td>
        <td>${escapeHtml(a.nombre)}</td>
        <td>${escapeHtml(a.email)}</td>
        <td>${escapeHtml(semestreLabel(a.semestre))}</td>
        <td>${escapeHtml(a.carrera || '-')}</td>
        <td><span class="badge ${a.activo ? 'badge-success' : 'badge-neutral'}">${a.activo ? 'Activo' : 'Inactivo'}</span></td>
        <td class="actions">
          ${canManage ? `
            <button class="btn-ghost" data-edit-alumno="${a.id}" title="Editar">Editar</button>
            <button class="btn-ghost" data-del-alumno="${a.id}" title="Eliminar" style="color:#c94a4a;">Eliminar</button>
          ` : '<span class="muted">-</span>'}
        </td>
      </tr>
    `).join('');

    $$('#alumnos-body [data-edit-alumno]').forEach(b => b.addEventListener('click', () => openAlumnoForm(b.dataset.editAlumno)));
    $$('#alumnos-body [data-del-alumno]').forEach(b => b.addEventListener('click', () => deleteAlumno(b.dataset.delAlumno)));
  }

  function openAlumnoForm(id) {
    const a = id ? getUser(id) : null;
    openGenericForm({
      title: a ? 'Editar alumno' : 'Nuevo alumno',
      sub: 'Completa la información del alumno. El correo/matrícula se usará para iniciar sesión.',
      submitLabel: a ? 'Guardar cambios' : 'Crear alumno',
      fields: [
        { name: 'nombre', label: 'Nombre completo', value: a?.nombre || '', required: true },
        { name: 'matricula', label: 'Matrícula', value: a?.matricula || '', required: true, placeholder: 'Ej. A2026-010' },
        { name: 'email', label: 'Correo institucional', value: a?.email || '', type: 'email', required: true, placeholder: 'matricula@antioquia.edu' },
        { name: 'password', label: a ? 'Nueva contraseña (opcional)' : 'Contraseña', value: '', type: 'text', required: !a, hint: a ? 'Déjala en blanco para no cambiarla.' : 'El alumno usará esta contraseña para entrar.' },
        { name: 'semestre', label: 'Semestre', value: a?.semestre || 1, type: 'number', required: true },
        { name: 'carrera', label: 'Carrera / Programa', value: a?.carrera || 'Licenciatura en Teología', required: true },
        { name: 'telefono', label: 'Teléfono', value: a?.telefono || '' },
        { name: 'fechaIngreso', label: 'Fecha de ingreso', value: a?.fecha_ingreso || a?.fechaIngreso || todayISO(), type: 'date' },
        { name: 'direccion', label: 'Dirección', value: a?.direccion || '', full: true },
      ],
      onSubmit: async (data) => {
        if (!data.nombre || !data.matricula || !data.email || (!a && !data.password)) {
          showToast('Faltan datos', 'Nombre, matrícula, correo y contraseña son obligatorios.', 'error'); return false;
        }
        if (SERVER_MODE) {
          await api('save_user', {
            id: a ? a.id : null,
            role: 'alumno',
            nombre: data.nombre, matricula: data.matricula, email: data.email, password: data.password,
            semestre: Number(data.semestre), carrera: data.carrera, telefono: data.telefono,
            fecha_ingreso: data.fechaIngreso, direccion: data.direccion, activo: true
          }, 'POST');
          await loadServerBootstrap();
        } else {
          if (a) {
            const patch = { ...data, semestre: Number(data.semestre), role: 'alumno', activo: true };
            if (!data.password) delete patch.password; else patch.password = data.password;
            Object.assign(a, patch);
          } else {
            DB.users.push({ id: uid('u'), role: 'alumno', activo: true, ...data, semestre: Number(data.semestre) });
          }
          saveDB();
        }
        showToast('Alumno guardado', 'La información del alumno se guardó correctamente.', 'success');
        renderAlumnos(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteAlumno(id) {
    const a = getUser(id);
    if (!a) return;
    if (!confirmAction(`¿Eliminar al alumno "${a.nombre}"? También se eliminarán sus calificaciones.`)) return;
    if (SERVER_MODE) {
      await api('delete_user', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.users = DB.users.filter(u => u.id !== id);
      DB.calificaciones = DB.calificaciones.filter(g => g.alumnoId !== id);
      saveDB();
    }
    showToast('Alumno eliminado', 'El alumno fue eliminado del sistema.', 'success');
    renderAlumnos();
    renderDashboard();
  }
  // ==================== MAESTROS (ADMIN) ====================
  function renderMaestros() {
    setTopbar('Maestros', 'Gestión de maestros del instituto');
    const tbody = $('#maestros-body');
    const maestros = getMaestros();
    if (!maestros.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="6">No hay maestros registrados.</td></tr>`;
      return;
    }
    tbody.innerHTML = maestros.map(m => {
      const mats = getMateriasByMaestro(m.id);
      return `
        <tr>
          <td><strong>${escapeHtml(m.matricula || '-')}</strong></td>
          <td>${escapeHtml(m.nombre)}</td>
          <td>${escapeHtml(m.email)}</td>
          <td>${escapeHtml(m.especialidad || '-')}</td>
          <td>${mats.length ? escapeHtml(mats.map(x => x.clave).join(', ')) : '<span class="muted">Sin materias</span>'}</td>
          <td class="actions">
            <button class="btn-ghost" data-edit-maestro="${m.id}">Editar</button>
            <button class="btn-ghost" data-del-maestro="${m.id}" style="color:#c94a4a;">Eliminar</button>
          </td>
        </tr>`;
    }).join('');
    $$('#maestros-body [data-edit-maestro]').forEach(b => b.addEventListener('click', () => openMaestroForm(b.dataset.editMaestro)));
    $$('#maestros-body [data-del-maestro]').forEach(b => b.addEventListener('click', () => deleteMaestro(b.dataset.delMaestro)));
  }

  function openMaestroForm(id) {
    const m = id ? getUser(id) : null;
    openGenericForm({
      title: m ? 'Editar maestro' : 'Nuevo maestro',
      sub: 'Registra los datos del maestro. Podrás asignarle materias después.',
      submitLabel: m ? 'Guardar cambios' : 'Crear maestro',
      fields: [
        { name: 'nombre', label: 'Nombre completo', value: m?.nombre || '', required: true },
        { name: 'matricula', label: 'ID de maestro', value: m?.matricula || '', required: true, placeholder: 'Ej. M-2026-03' },
        { name: 'email', label: 'Correo institucional', value: m?.email || '', type: 'email', required: true },
        { name: 'password', label: m ? 'Nueva contraseña (opcional)' : 'Contraseña', value: '', type: 'text', required: !m, hint: m ? 'Déjala en blanco para no cambiarla.' : 'El maestro usará esta contraseña para entrar.' },
        { name: 'especialidad', label: 'Especialidad', value: m?.especialidad || '', required: true },
        { name: 'telefono', label: 'Teléfono', value: m?.telefono || '' },
        { name: 'direccion', label: 'Dirección', value: m?.direccion || '', full: true },
      ],
      onSubmit: async (data) => {
        if (!data.nombre || !data.email || (!m && !data.password)) { showToast('Faltan datos', 'Completa los campos obligatorios.', 'error'); return false; }
        if (SERVER_MODE) {
          await api('save_user', { id: m ? m.id : null, role:'maestro', nombre:data.nombre, matricula:data.matricula, email:data.email, password:data.password, especialidad:data.especialidad, telefono:data.telefono, direccion:data.direccion, activo:true }, 'POST');
          await loadServerBootstrap();
        } else {
          if (m) { const patch={...data, role:'maestro', activo:true}; if(!data.password) delete patch.password; Object.assign(m, patch); }
          else DB.users.push({ id: uid('u'), role: 'maestro', activo: true, ...data });
          saveDB();
        }
        showToast('Maestro guardado', 'La información del maestro se guardó correctamente.', 'success');
        renderMaestros(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteMaestro(id) {
    const m = getUser(id);
    if (!m) return;
    if (!confirmAction(`¿Eliminar al maestro "${m.nombre}"? Las materias asignadas quedarán sin maestro.`)) return;
    if (SERVER_MODE) {
      await api('delete_user', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.users = DB.users.filter(u => u.id !== id);
      DB.materias.forEach(mat => { if (mat.maestroId === id) mat.maestroId = ''; });
      saveDB();
    }
    showToast('Maestro eliminado', 'El maestro fue eliminado.', 'success');
    renderMaestros(); renderMaterias(); renderDashboard();
  }

  // ==================== MATERIAS (ADMIN) ====================
  function renderMaterias() {
    setTopbar('Materias', 'Gestión de materias del plan de estudios');
    const tbody = $('#materias-body');
    const materias = DB.materias.slice().sort((a,b) => a.semestre - b.semestre || a.clave.localeCompare(b.clave));
    if (!materias.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="6">No hay materias registradas.</td></tr>`;
      return;
    }
    tbody.innerHTML = materias.map(m => `
      <tr>
        <td><strong>${escapeHtml(m.clave)}</strong></td>
        <td>${escapeHtml(m.nombre)}</td>
        <td>${escapeHtml(semestreLabel(m.semestre))}</td>
        <td>${escapeHtml(String(m.creditos))}</td>
        <td>${escapeHtml(getMaestroName(m.maestroId))}</td>
        <td class="actions">
          <button class="btn-ghost" data-edit-materia="${m.id}">Editar</button>
          <button class="btn-ghost" data-del-materia="${m.id}" style="color:#c94a4a;">Eliminar</button>
        </td>
      </tr>
    `).join('');
    $$('#materias-body [data-edit-materia]').forEach(b => b.addEventListener('click', () => openMateriaForm(b.dataset.editMateria)));
    $$('#materias-body [data-del-materia]').forEach(b => b.addEventListener('click', () => deleteMateria(b.dataset.delMateria)));
  }

  function openMateriaForm(id) {
    const m = id ? getMateria(id) : null;
    const maestroOptions = [{ value: '', label: 'Sin asignar' }, ...getMaestros().map(x => ({ value: x.id, label: x.nombre }))];
    openGenericForm({
      title: m ? 'Editar materia' : 'Nueva materia',
      sub: 'Define la materia y asígnala a un maestro y semestre.',
      submitLabel: m ? 'Guardar cambios' : 'Crear materia',
      fields: [
        { name: 'clave', label: 'Clave', value: m?.clave || '', required: true, placeholder: 'Ej. BIB-301' },
        { name: 'nombre', label: 'Nombre de la materia', value: m?.nombre || '', required: true, full: true },
        { name: 'semestre', label: 'Semestre', value: m?.semestre || 1, type: 'number', required: true },
        { name: 'creditos', label: 'Créditos', value: m?.creditos || 3, type: 'number', required: true },
        { name: 'maestroId', label: 'Maestro asignado', value: m?.maestroId || '', type: 'select', options: maestroOptions, full: true },
      ],
      onSubmit: async (data) => {
        if (!data.clave || !data.nombre) { showToast('Faltan datos', 'Clave y nombre son obligatorios.', 'error'); return false; }
        const payload = { clave:data.clave, nombre:data.nombre, semestre: Number(data.semestre), creditos: Number(data.creditos), maestroId: data.maestroId === '' ? null : Number(data.maestroId) };
        if (SERVER_MODE) {
          await api('save_materia', { id: m ? m.id : null, ...payload }, 'POST');
          await loadServerBootstrap();
        } else {
          if (m) Object.assign(m, payload);
          else DB.materias.push({ id: uid('m'), ...payload });
          saveDB();
        }
        showToast('Materia guardada', 'La materia se guardó correctamente.', 'success');
        renderMaterias(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteMateria(id) {
    const m = getMateria(id);
    if (!m) return;
    if (!confirmAction(`¿Eliminar la materia "${m.nombre}"? También se eliminarán horarios y calificaciones asociadas.`)) return;
    if (SERVER_MODE) {
      await api('delete_materia', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.materias = DB.materias.filter(x => x.id !== id);
      DB.horarios = DB.horarios.filter(h => h.materiaId !== id);
      DB.calificaciones = DB.calificaciones.filter(g => g.materiaId !== id);
      delete DB.rubricas[id];
      saveDB();
    }
    showToast('Materia eliminada', 'La materia fue eliminada.', 'success');
    renderMaterias(); renderHorarios(); renderDashboard();
  }
  // ==================== HORARIOS (ADMIN) ====================
  function renderHorarios() {
    setTopbar('Carga de horarios', 'Administra los horarios por materia y semestre');
    const tbody = $('#horarios-body');
    const horarios = DB.horarios.slice().sort((a,b) => {
      const ma = getMateria(a.materiaId); const mb = getMateria(b.materiaId);
      return (ma?.semestre||0) - (mb?.semestre||0) || (a.dia||'').localeCompare(b.dia||'') || (a.horaInicio||'').localeCompare(b.horaInicio||'');
    });
    if (!horarios.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="7">No hay horarios cargados.</td></tr>`;
      return;
    }
    tbody.innerHTML = horarios.map(h => {
      const m = getMateria(h.materiaId);
      return `
        <tr>
          <td><strong style="color:var(--navy);">${escapeHtml(m?.nombre || 'Materia')}</strong><div style="font-size:12px;color:var(--ink-muted);">${escapeHtml(m?.clave || '')}</div></td>
          <td>${escapeHtml(m ? getMaestroName(m.maestroId) : '-')}</td>
          <td>${escapeHtml(h.dia)}</td>
          <td>${escapeHtml(h.horaInicio)} - ${escapeHtml(h.horaFin)}</td>
          <td>${escapeHtml(h.aula)}</td>
          <td>${escapeHtml(semestreLabel(h.semestre))}</td>
          <td class="actions">
            <button class="btn-ghost" data-edit-horario="${h.id}">Editar</button>
            <button class="btn-ghost" data-del-horario="${h.id}" style="color:#c94a4a;">Eliminar</button>
          </td>
        </tr>`;
    }).join('');
    $$('#horarios-body [data-edit-horario]').forEach(b => b.addEventListener('click', () => openHorarioForm(b.dataset.editHorario)));
    $$('#horarios-body [data-del-horario]').forEach(b => b.addEventListener('click', () => deleteHorario(b.dataset.delHorario)));
  }

  function openHorarioForm(id) {
    const h = id ? DB.horarios.find(x => String(x.id) === String(id)) : null;
    const materiaOptions = DB.materias
      .slice().sort((a,b)=>a.semestre-b.semestre || a.nombre.localeCompare(b.nombre))
      .map(m => ({ value: m.id, label: `${m.clave} - ${m.nombre} (${semestreLabel(m.semestre)})` }));
    const dayOptions = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'].map(d => ({ value: d, label: d }));
    openGenericForm({
      title: h ? 'Editar horario' : 'Nuevo horario',
      sub: 'Asigna día, hora y aula a una materia.',
      submitLabel: h ? 'Guardar cambios' : 'Agregar horario',
      fields: [
        { name: 'materiaId', label: 'Materia', value: h?.materiaId || (materiaOptions[0]?.value || ''), type: 'select', options: materiaOptions, full: true },
        { name: 'dia', label: 'Día', value: h?.dia || 'Lunes', type: 'select', options: dayOptions },
        { name: 'aula', label: 'Aula', value: h?.aula || '', required: true, placeholder: 'Ej. Aula 1' },
        { name: 'horaInicio', label: 'Hora inicio', value: h?.horaInicio || '08:00', type: 'time', required: true },
        { name: 'horaFin', label: 'Hora fin', value: h?.horaFin || '10:00', type: 'time', required: true },
        { name: 'semestre', label: 'Semestre', value: h?.semestre || 1, type: 'number', required: true, hint: 'Debe coincidir con el semestre de la materia.' },
      ],
      onSubmit: async (data) => {
        if (!data.materiaId || !data.dia || !data.horaInicio || !data.horaFin) { showToast('Faltan datos', 'Completa todos los campos.', 'error'); return false; }
        if (data.horaInicio >= data.horaFin) { showToast('Horario inválido', 'La hora de inicio debe ser menor a la hora de fin.', 'error'); return false; }
        const payload = { materiaId: Number(data.materiaId), dia:data.dia, horaInicio:data.horaInicio, horaFin:data.horaFin, aula:data.aula, semestre: Number(data.semestre) };
        if (SERVER_MODE) {
          await api('save_horario', { id: h ? h.id : null, ...payload }, 'POST');
          await loadServerBootstrap();
        } else {
          if (h) Object.assign(h, payload);
          else DB.horarios.push({ id: uid('h'), ...payload });
          saveDB();
        }
        showToast('Horario guardado', 'El horario se guardó correctamente.', 'success');
        renderHorarios(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteHorario(id) {
    const h = DB.horarios.find(x => String(x.id) === String(id));
    if (!h) return;
    if (!confirmAction('¿Eliminar este horario?')) return;
    if (SERVER_MODE) {
      await api('delete_horario', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.horarios = DB.horarios.filter(x => x.id !== id);
      saveDB();
    }
    showToast('Horario eliminado', 'El horario fue eliminado.', 'success');
    renderHorarios();
  }
  // ==================== ANUNCIOS ====================
  async function renderPublicAnnouncements() {
    const container = document.getElementById('public-announcements');
    if (!container) return;
    let items = DB.anuncios.filter(a => a.publicado).sort((a,b) => (b.fecha||'').localeCompare(a.fecha||''));
    // If server mode is available, load public announcements from API (for landing before login)
    try {
      if (SERVER_MODE || location.protocol !== 'file:') {
        const res = await api('public_announcements');
        if (res && res.ok && Array.isArray(res.anuncios)) {
          items = res.anuncios;
          SERVER_MODE = true;
        }
      }
    } catch (e) { /* keep local/demo items */ }

    if (!items.length) {
      container.innerHTML = '<p class="muted" style="text-align:center;">No hay anuncios publicados por el momento.</p>';
      return;
    }
    container.innerHTML = items.map(a => `
      <article class="announcement-card">
        <span class="ann-tag ${tagClass(a.tipo)}">${escapeHtml(tipoLabel(a.tipo))}</span>
        <h3>${escapeHtml(a.titulo)}</h3>
        <p>${escapeHtml(a.contenido)}</p>
        <div class="ann-date">Fecha: ${escapeHtml(fmtDate(a.fecha))}</div>
      </article>
    `).join('');
  }

  function renderAnuncios() {
    setTopbar('Anuncios y comunicados', 'Información y avisos del Instituto Bíblico Antioquia');
    const canManage = currentUser && currentUser.role === 'admin';
    $('#anuncios-admin-actions').style.display = canManage ? '' : 'none';
    const list = $('#anuncios-list');
    const items = DB.anuncios.slice().sort((a,b) => (b.fecha||'').localeCompare(a.fecha||''));
    if (!items.length) {
      list.innerHTML = '<p class="muted">No hay anuncios.</p>';
      return;
    }
    list.innerHTML = items.map(a => `
      <div class="ann-list-item">
        <div class="ann-icon">${iconSvg('megaphone')}</div>
        <div class="ann-list-body">
          <div class="ann-list-top">
            <div>
              <h4>${escapeHtml(a.titulo)}</h4>
            </div>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <span class="ann-tag ${tagClass(a.tipo)}" style="margin:0;">${escapeHtml(tipoLabel(a.tipo))}</span>
              ${!a.publicado ? '<span class="badge badge-neutral">Borrador</span>' : ''}
            </div>
          </div>
          <p>${escapeHtml(a.contenido)}</p>
          <div class="ann-meta">
            <span class="date">Fecha: ${escapeHtml(fmtDate(a.fecha))}</span>
            ${canManage ? `
              <span style="margin-left:auto; display:flex; gap:6px;">
                <button class="btn-ghost" data-edit-anuncio="${a.id}">Editar</button>
                <button class="btn-ghost" data-toggle-anuncio="${a.id}">${a.publicado ? 'Ocultar' : 'Publicar'}</button>
                <button class="btn-ghost" data-del-anuncio="${a.id}" style="color:#c94a4a;">Eliminar</button>
              </span>
            ` : ''}
          </div>
        </div>
      </div>
    `).join('');

    $$('#anuncios-list [data-edit-anuncio]').forEach(b => b.addEventListener('click', () => openAnuncioForm(b.dataset.editAnuncio)));
    $$('#anuncios-list [data-del-anuncio]').forEach(b => b.addEventListener('click', () => deleteAnuncio(b.dataset.delAnuncio)));
    $$('#anuncios-list [data-toggle-anuncio]').forEach(b => b.addEventListener('click', () => toggleAnuncio(b.dataset.toggleAnuncio)));
  }

  function openAnuncioForm(id) {
    const a = id ? DB.anuncios.find(x => String(x.id) === String(id)) : null;
    openGenericForm({
      title: a ? 'Editar anuncio' : 'Nuevo anuncio',
      sub: 'Publica avisos, fechas de inscripción, ofertas académicas y comunicados.',
      submitLabel: a ? 'Guardar cambios' : 'Publicar anuncio',
      fields: [
        { name: 'titulo', label: 'Título', value: a?.titulo || '', required: true, full: true },
        { name: 'tipo', label: 'Tipo', value: a?.tipo || 'aviso', type: 'select', options: [
          { value: 'inscripcion', label: 'Inscripción' },
          { value: 'fecha', label: 'Fecha importante' },
          { value: 'aviso', label: 'Aviso' },
          { value: 'evento', label: 'Evento' },
        ]},
        { name: 'fecha', label: 'Fecha', value: a?.fecha || todayISO(), type: 'date', required: true },
        { name: 'contenido', label: 'Contenido', value: a?.contenido || '', type: 'textarea', required: true, full: true },
        { name: 'publicado', label: 'Estado', value: (a?.publicado ?? true) ? '1' : '0', type: 'select', options: [{value:'1', label:'Publicado'}, {value:'0', label:'Borrador'}] },
      ],
      onSubmit: async (data) => {
        if (!data.titulo || !data.contenido) { showToast('Faltan datos', 'Título y contenido son obligatorios.', 'error'); return false; }
        const payload = { titulo:data.titulo, tipo:data.tipo, fecha:data.fecha, contenido:data.contenido, publicado: data.publicado === '1' };
        if (SERVER_MODE) {
          await api('save_anuncio', { id: a ? a.id : null, ...payload }, 'POST');
          await loadServerBootstrap();
        } else {
          if (a) Object.assign(a, payload);
          else DB.anuncios.push({ id: uid('a'), ...payload });
          saveDB();
        }
        showToast('Anuncio guardado', 'El anuncio se guardó correctamente.', 'success');
        renderAnuncios(); renderPublicAnnouncements(); renderDashboard();
        return true;
      }
    });
  }

  async function deleteAnuncio(id) {
    if (!confirmAction('¿Eliminar este anuncio?')) return;
    if (SERVER_MODE) {
      await api('delete_anuncio', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      DB.anuncios = DB.anuncios.filter(a => a.id !== id);
      saveDB();
    }
    showToast('Anuncio eliminado', 'El anuncio fue eliminado.', 'success');
    renderAnuncios(); renderPublicAnnouncements();
  }

  async function toggleAnuncio(id) {
    if (SERVER_MODE) {
      await api('toggle_anuncio', { id: Number(id) }, 'POST');
      await loadServerBootstrap();
    } else {
      const a = DB.anuncios.find(x => String(x.id) === String(id));
      if (!a) return;
      a.publicado = !a.publicado;
      saveDB();
    }
    renderAnuncios(); renderPublicAnnouncements();
  }
  // ==================== REPORTES (ADMIN) ====================
  function renderReportes() {
    setTopbar('Estado académico general', 'Resumen del desempeño académico de los alumnos');
    const filtro = $('#reporte-semestre').value || 'todos';
    const alumnos = getAlumnos().filter(a => filtro === 'todos' ? true : Number(a.semestre) === Number(filtro));

    const rows = alumnos.map(a => {
      const grades = getStudentGrades(a.id);
      const cursadas = grades.filter(r => r.promedio !== null).length;
      const prom = getStudentGeneralAverage(a.id);
      const adeudos = getStudentAdeudos(a.id).length;
      let estado = 'Sin datos';
      if (prom === null) estado = 'Sin calificaciones';
      else if (adeudos > 0) estado = 'Con adeudos';
      else estado = 'Regular';
      return { alumno: a, cursadas, prom, adeudos, estado };
    });

    const total = rows.length;
    const regulares = rows.filter(r => r.estado === 'Regular').length;
    const conAdeudos = rows.filter(r => r.adeudos > 0).length;
    const promGral = (() => {
      const p = rows.map(r => r.prom).filter(v => v !== null);
      return p.length ? round1(avg(p)) : null;
    })();

    $('#reportes-stats').innerHTML = `
      <div class="stat-card"><div class="stat-icon navy">${iconSvg('users')}</div><div><span class="stat-value">${total}</span><span class="stat-label">Alumnos en reporte</span></div></div>
      <div class="stat-card"><div class="stat-icon green">${iconSvg('grades')}</div><div><span class="stat-value">${regulares}</span><span class="stat-label">Alumnos regulares</span></div></div>
      <div class="stat-card"><div class="stat-icon red">${iconSvg('alert')}</div><div><span class="stat-value">${conAdeudos}</span><span class="stat-label">Con adeudos</span></div></div>
      <div class="stat-card"><div class="stat-icon gold">${iconSvg('chart')}</div><div><span class="stat-value">${promGral !== null ? promGral : '-'}</span><span class="stat-label">Promedio general</span></div></div>
    `;

    const tbody = $('#reportes-body');
    if (!rows.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="7">No hay alumnos para el filtro seleccionado.</td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td><strong>${escapeHtml(r.alumno.matricula || '-')}</strong></td>
        <td>${escapeHtml(r.alumno.nombre)}</td>
        <td>${escapeHtml(semestreLabel(r.alumno.semestre))}</td>
        <td>${r.cursadas}</td>
        <td class="avg-cell ${r.prom === null ? '' : (r.prom >= 70 ? 'pass' : 'fail')}">${r.prom !== null ? r.prom : '-'}</td>
        <td>${r.adeudos}</td>
        <td><span class="badge ${r.estado === 'Regular' ? 'badge-success' : (r.estado === 'Con adeudos' ? 'badge-danger' : 'badge-neutral')}">${escapeHtml(r.estado)}</span></td>
      </tr>
    `).join('');
  }

  // ==================== GENERIC FORM MODAL ====================
  function openGenericForm(config) {
    const modal = $('#form-modal');
    const form = $('#generic-form');
    $('#form-modal-title').textContent = config.title || 'Formulario';
    $('#form-modal-sub').textContent = config.sub || '';
    $('#form-modal-sub').style.display = config.sub ? '' : 'none';

    form.innerHTML = config.fields.map(field => {
      const id = `gf-${field.name}`;
      const full = field.full ? ' full' : '';
      const required = field.required ? 'required' : '';
      const value = field.value ?? '';
      let input = '';
      if (field.type === 'select') {
        const opts = (field.options || []).map(o => {
          const ov = typeof o === 'string' ? o : o.value;
          const ol = typeof o === 'string' ? o : o.label;
          const sel = String(ov) === String(value) ? ' selected' : '';
          return `<option value="${escapeHtml(String(ov))}"${sel}>${escapeHtml(String(ol))}</option>`;
        }).join('');
        input = `<select id="${id}" name="${field.name}" ${required}>${opts}</select>`;
      } else if (field.type === 'textarea') {
        input = `<textarea id="${id}" name="${field.name}" ${required} placeholder="${escapeHtml(field.placeholder || '')}">${escapeHtml(String(value))}</textarea>`;
      } else {
        const type = field.type || 'text';
        const step = field.step ? ` step="${field.step}"` : '';
        const min = field.min !== undefined ? ` min="${field.min}"` : '';
        const max = field.max !== undefined ? ` max="${field.max}"` : '';
        input = `<input id="${id}" name="${field.name}" type="${type}" value="${escapeHtml(String(value))}" ${required} placeholder="${escapeHtml(field.placeholder || '')}"${step}${min}${max}>`;
      }
      return `
        <div class="form-group ${full}">
          <label for="${id}">${escapeHtml(field.label)}${field.required ? ' *' : ''}</label>
          ${input}
          ${field.hint ? `<div class="form-hint">${escapeHtml(field.hint)}</div>` : ''}
        </div>`;
    }).join('') + `
      <div class="form-actions" style="margin-top:8px;">
        <button type="submit" class="btn btn-gold" id="generic-form-submit">${escapeHtml(config.submitLabel || 'Guardar')}</button>
        <button type="button" class="btn btn-outline" id="generic-form-cancel">Cancelar</button>
      </div>`;

    form.onsubmit = async (e) => {
      e.preventDefault();
      const data = {};
      config.fields.forEach(f => {
        const el = form.elements[f.name];
        if (!el) return;
        data[f.name] = el.value;
      });
      const submitBtn = document.getElementById('generic-form-submit');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Guardando...'; }
      try {
        const ok = config.onSubmit ? await config.onSubmit(data) : true;
        if (ok) closeModal('form-modal');
      } catch (err) {
        showToast('Error', err.message || 'No se pudo guardar.', 'error');
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = config.submitLabel || 'Guardar'; }
      }
    };
    const cancelBtn = document.getElementById('generic-form-cancel');
    if (cancelBtn) cancelBtn.onclick = () => closeModal('form-modal');
    openModal('form-modal');
  }
  // ==================== EVENT WIRING ====================
  function on(id, event, handler) {
    const el = document.getElementById(id);
    if (el) el.addEventListener(event, handler);
    return el;
  }

  function bindEvents() {
    // Delegación global para botones de abrir login (fallback robusto)
    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const loginBtn = t.closest("#btn-show-login, #btn-hero-login");
      if (loginBtn) { e.preventDefault(); openModal("login-modal"); return; }
      const closeLogin = t.closest("#login-close");
      if (closeLogin) { e.preventDefault(); closeModal("login-modal"); return; }
    });
    // Landing/login
    on('btn-show-login', 'click', () => openModal('login-modal'));
    on('btn-hero-login', 'click', () => openModal('login-modal'));
    on('login-close', 'click', () => closeModal('login-modal'));
    on('login-modal', 'click', (e) => { if (e.target && e.target.id === 'login-modal') closeModal('login-modal'); });

    on('toggle-pass', 'click', () => {
      const inp = document.getElementById('login-password');
      if (!inp) return;
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    on('login-form', 'submit', async (e) => {
      e.preventDefault();
      const email = ($('#login-email')?.value || '').trim();
      const pass = $('#login-password')?.value || '';
      const err = $('#login-error');
      const submitBtn = e.target?.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Entrando...'; }
      try {
        const res = await handleLogin(email, pass);
        if (!res.ok) {
          if (err) { err.textContent = res.msg; err.classList.add('show'); }
          else { window.alert(res.msg); }
          return;
        }
        if (err) err.classList.remove('show');
        const form = document.getElementById('login-form');
        if (form) form.reset();
        enterApp();
        showToast('Bienvenido', `Hola, ${res.user.nombre.split(' ')[0]}. Has ingresado como ${formatRole(res.user.role)}.`, 'success');
      } catch (ex) {
        if (err) { err.textContent = ex.message || 'Error al iniciar sesión.'; err.classList.add('show'); }
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Entrar al sistema'; }
      }
    });

    // demo chips
    $$('.demo-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const emailInp = document.getElementById('login-email');
        const passInp = document.getElementById('login-password');
        if (emailInp) emailInp.value = chip.dataset.email || '';
        if (passInp) passInp.value = chip.dataset.pass || '';
        const err = document.getElementById('login-error');
        if (err) err.classList.remove('show');
      });
    });

    // Sidebar / topbar
    on('btn-logout', 'click', logout);
    on('menu-toggle', 'click', () => { const sb = document.getElementById('sidebar'); if (sb) sb.classList.toggle('open'); });
    // close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
      const sidebar = document.getElementById('sidebar');
      const toggle = document.getElementById('menu-toggle');
      if (window.innerWidth <= 980 && sidebar && sidebar.classList.contains('open')) {
        if (!sidebar.contains(e.target) && !(toggle && toggle.contains(e.target))) sidebar.classList.remove('open');
      }
    });

    // Dashboard goto (event delegation)
    document.addEventListener('click', (e) => {
      const target = e.target;
      const goto = target && target.closest ? target.closest('[data-goto]') : null;
      if (goto) {
        const view = goto.getAttribute('data-goto');
        if (view) showView(view);
      }
    });

    // Generic modal close
    on('form-modal-close', 'click', () => closeModal('form-modal'));
    on('form-modal', 'click', (e) => { if (e.target && e.target.id === 'form-modal') closeModal('form-modal'); });

    // Kardex download
    on('btn-download-kardex', 'click', downloadKardexPDF);

    // Capture save
    on('btn-save-grades', 'click', () => saveGrades(false));
    on('btn-notify-grades', 'click', () => saveGrades(true));

    // Admin actions
    on('btn-add-alumno', 'click', () => openAlumnoForm(null));
    on('alumnos-search', 'input', () => renderAlumnos());
    on('btn-add-maestro', 'click', () => openMaestroForm(null));
    on('btn-add-materia', 'click', () => openMateriaForm(null));
    on('btn-add-horario', 'click', () => openHorarioForm(null));
    on('btn-add-anuncio', 'click', () => openAnuncioForm(null));
    on('reporte-semestre', 'change', () => renderReportes());

    // Escape closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $$('.modal-overlay.show').forEach(m => m.classList.remove('show'));
        const sb = document.getElementById('sidebar'); if (sb) sb.classList.remove('open');
      }
    });
  }

  // ==================== INIT ====================
  function mountLogos() {
    mountLogo('#hero-logo-mount');
    mountLogo('#login-logo-mount');
    mountLogo('#sidebar-logo-mount');
    mountLogo('#welcome-logo-mount');
  }

  async function init() {
    try { mountLogos(); } catch (e) { console.error('Error montando logos:', e); }
    try { bindEvents(); } catch (e) { console.error('Error enlazando eventos:', e); }
    renderPublicAnnouncements().catch(e => console.error('Error renderizando anuncios:', e));
    try { await bootSession(); } catch (e) { console.error('Error sesión:', e); showLanding(); }

    // Handle hash for kardex link (from notifications)
    try { handleHash(); } catch (e) { /* noop */ }
    window.addEventListener('hashchange', handleHash);

    // Fallback extra: asegura que el botón de login funcione aunque algo falle arriba
    ['btn-show-login','btn-hero-login'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.dataset.loginBound) {
        el.dataset.loginBound = '1';
        el.addEventListener('click', function(ev){ ev.preventDefault(); openModal('login-modal'); });
      }
    });
  }

  function handleHash() {
    const hash = location.hash.replace('#', '');
    if (!hash) return;
    // support #kardex?alumno=... (for demo link)
    const [route, queryStr] = hash.split('?');
    if (route === 'kardex' && currentUser && currentUser.role === 'alumno') {
      showView('kardex');
    }
    // For public announcements anchor
    if (route === 'anuncios-publicos') {
      // let browser scroll
    }
  }

  // Expose a small helper for debugging/reset (optional)
  window.AntioquiaSistema = {
    resetDemo: () => { localStorage.removeItem(DB_KEY); localStorage.removeItem(SESSION_KEY); location.reload(); },
    getDB: () => clone(DB),
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();












