import { detalles } from '../data/entrenamientos.js';
import { secuencia } from './secuencia.js';
import { fechaLocal } from './fechas.js';

export function estadoSesion(sesion) {
  if (sesion.completado) return 'Completado';
  return sesion.guia?.estado || (sesion.iniciada ? 'En pausa' : 'Pendiente');
}

export function tieneRegistro(s) {
  return s.completado || !!(s.guia?.activo || s.guia?.descanso || s.guia?.indice);
}

export function confirmarBorrado(s) {
  return !tieneRegistro(s) || window.confirm('¿Eliminar el progreso de esta sesión y quitarlo de las estadísticas?');
}

export function reloj(ms) {
  const segundos = Math.floor(ms / 1000);
  return [Math.floor(segundos / 60), segundos % 60].map(n => String(n).padStart(2, '0')).join(':');
}

// Las guías antiguas solo conservan una fecha. No inventar el reparto anterior.
export function normalizar(s) {
  if (!s.guia) return s.completado ? { ...s, manual: true } : s;
  if (s.guia.dias || !detalles[s.id]) return s;
  const { ejercicios, calorias } = detalles[s.id];
  const { activo, descanso } = s.guia;
  const dias = { [s.realizada || s.fecha]: { activo, descanso } };
  return registrarAvance(s, { ...s.guia, dias }, calorias, secuencia(ejercicios));
}

export function registrarAvance(s, guia, calorias, etapas = []) {
  const completado = guia.estado === 'Completado' && etapas.length > 0 && guia.indice === etapas.length;
  const estado = !completado && guia.estado === 'Completado' ? 'Parcial' : guia.estado;
  const pausas = etapas.reduce((ms, e) => ms + (e.descanso ? e.limite : 0), 0);
  const referencia = s.duracion * 60000 - pausas;
  const dias = guia.dias || {};
  return {
    ...s, iniciada: !completado, completado, manual: false,
    realizada: Object.keys(dias).at(-1) || s.realizada || fechaLocal(),
    guia: { ...guia, estado, dias },
    kcal: referencia > 0 ? calorias * guia.activo / referencia : 0,
  };
}

// Los tiempos se reparten entre días. Cada sesión se cuenta una vez, en su última fecha.
export function actividad(sesiones, fechas) {
  const total = { activo: 0, descanso: 0, parciales: 0, completas: 0, kcal: 0 };
  for (const s of sesiones) {
    if (!fechas || fechas.includes(s.realizada || s.fecha)) {
      if (s.completado) total.completas++;
      else if (tieneRegistro(s)) total.parciales++;
    }
    if (!s.guia) continue;
    const tramos = fechas ? fechas.map(d => s.guia.dias[d]).filter(Boolean) : [s.guia];
    for (const tramo of tramos) {
      total.activo += tramo.activo;
      total.descanso += tramo.descanso;
      if (s.guia.activo) total.kcal += s.kcal * tramo.activo / s.guia.activo;
    }
  }
  return total;
}

export function energia(kcal) {
  const n = Math.round(kcal);
  return n + (n === 1 ? ' kcal estimada' : ' kcal estimadas');
}
