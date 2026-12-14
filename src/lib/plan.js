import { fechaLocal, sumarDias } from './fechas.js';

import { normalizar } from './registro.js';

export const CLAVE_PLAN = 'ritmo-plan-v2';
export const CLAVE_SALIDA = 'ritmo-salida-';

// pagehide no puede esperar un bloqueo. Cada pestaña deja solo su sesión.
export function guardarSalida(sesion) {
  try {
    localStorage.setItem(CLAVE_SALIDA + sesion.sesionId, JSON.stringify(sesion));
    return true;
  } catch {
    return false;
  }
}

function recuperarSalida(s) {
  try {
    const copia = JSON.parse(localStorage.getItem(CLAVE_SALIDA + s.sesionId));
    if (copia?.sesionId === s.sesionId && copia.version > (s.version || 0)) {
      return { ...copia, fecha: s.fecha };
    }
  } catch {
    return s;
  }
  return s;
}

const anterior = 'ritmo-plan-v1';

export function leerPlan(respaldo = []) {
  try {
    const actual = localStorage.getItem(CLAVE_PLAN);
    const datos = JSON.parse(actual ?? localStorage.getItem(anterior) ?? '[]');
    if (!Array.isArray(datos)) return respaldo;
    const unicos = new Map();
    for (const item of datos) {
      if (!item || typeof item.id !== 'string' || typeof item.titulo !== 'string'
        || !Number.isFinite(item.duracion) || item.duracion <= 0 || typeof item.categoria !== 'string'
        || typeof item.completado !== 'boolean') continue;
      const sesion = actual === null
        ? { ...item, sesionId: 'original-' + item.id, fecha: fechaLocal(), iniciada: false }
        : item;
      if (!sesion.sesionId || !sesion.fecha || sumarDias(sesion.fecha, 0) !== sesion.fecha) continue;
      unicos.set(sesion.id + ':' + sesion.fecha, normalizar(recuperarSalida(sesion)));
    }
    return [...unicos.values()];
  } catch {
    return respaldo;
  }
}

export function guardarPlan(plan, base = []) {
  try {
    localStorage.setItem(CLAVE_PLAN, JSON.stringify(plan));
    for (const s of base) {
      const clave = CLAVE_SALIDA + s.sesionId;
      const copia = localStorage.getItem(clave);
      if (copia && JSON.parse(copia).version <= s.version) localStorage.removeItem(clave);
    }
    return true;
  } catch {
    return false;
  }
}

export function registrar(plan, entrenamiento, fecha = fechaLocal(), semanas = 1) {
  const { id, titulo, duracion, categoria } = entrenamiento;
  const nuevas = [];
  for (let i = 0; i < semanas; i++) {
    const dia = sumarDias(fecha, i * 7);
    if (plan.some(s => s.id === id && s.fecha === dia)) continue;
    const sesionId = crypto.getRandomValues(new Uint32Array(4)).join('-');
    nuevas.push({ id, titulo, duracion, categoria, sesionId, fecha: dia, completado: false, iniciada: false });
  }
  return nuevas.length ? [...plan, ...nuevas] : plan;
}

export function cambiarEstado(plan, sesionId, estado, version) {
  if (version !== undefined && !plan.some(s => s.sesionId === sesionId && (s.version || 0) === version)) return plan;
  return plan.map(item => item.sesionId !== sesionId ? item : {
    ...item, iniciada: false, completado: estado === 'completar',
    version: (item.version || 0) + 1, manual: estado === 'completar', guia: null, kcal: 0,
    realizada: estado === 'completar' ? fechaLocal() : null,
  });
}

export function mover(plan, sesionId, fecha) {
  const sesion = plan.find(s => s.sesionId === sesionId);
  if (!sesion || plan.some(s => s.id === sesion.id && s.fecha === fecha)) return plan;
  return plan.map(s => s === sesion ? { ...s, fecha } : s);
}

export function eliminar(plan, sesionId, version) {
  return plan.filter(s => s.sesionId !== sesionId || (version !== undefined && (s.version || 0) !== version));
}

export function resumenPlan(plan) {
  const completados = plan.filter(item => item.completado);
  const minutos = sesiones => sesiones.reduce((total, item) => total + item.duracion, 0);
  return {
    total: plan.length, completados: completados.length, pendientes: plan.length - completados.length,
    minutos: minutos(completados), previstos: minutos(plan),
    progreso: plan.length ? Math.round(completados.length * 100 / plan.length) : 0,
  };
}
