import { fechaLocal } from './fechas.js';

export function secuencia(ejercicios) {
  const etapas = [];
  function agregar(e, serie) {
    for (const lado of e.porLado ? ['Izquierdo', 'Derecho'] : ['']) {
      etapas.push({
        nombre: e.nombre, serie, series: e.series, lado,
        descanso: !!e.recuperacion, limite: e.duracion * 1000,
        cantidad: e.repeticiones.split(' × ').pop().replace(' por lado', ''),
        tipo: e.tipo,
      });
    }
  }
  for (let i = 0; i < ejercicios.length; i++) {
    const e = ejercicios[i];
    const pareja = ejercicios[i + 1]?.recuperacion ? ejercicios[++i] : null;
    for (let serie = 1; serie <= e.series; serie++) {
      agregar(e, serie);
      if (pareja) agregar(pareja, serie);
      else if (e.descanso && serie < e.series) {
        etapas.push({ nombre: 'Descanso', serie, series: e.series, descanso: true, limite: e.descanso * 1000 });
      }
    }
  }
  return etapas;
}

export const inicio = { indice: 0, transcurrido: 0, activo: 0, descanso: 0, estado: 'Pendiente' };

// Cada actualización consume tiempo de reloj, incluso si abarca varias etapas.
export function avanzar(guia, etapas, ms, confirmar = false) {
  if (guia.estado !== 'En curso') return guia;
  const g = { ...guia };
  let saldo = Math.max(0, ms);
  while (g.indice < etapas.length) {
    const e = etapas[g.indice];
    const usado = e.limite ? Math.min(saldo, e.limite - g.transcurrido) : saldo;
    g[e.descanso ? 'descanso' : 'activo'] += usado;
    g.transcurrido += usado;
    saldo -= usado;
    if (e.limite ? g.transcurrido < e.limite : !confirmar) break;
    g.indice++;
    g.transcurrido = 0;
    confirmar = false;
  }
  if (g.indice === etapas.length) g.estado = 'Completado';
  return g;
}

// Cortar en medianoche local incluso cuando el navegador retrasa un intervalo.
export function avanzarPorFecha(guia, etapas, desde, hasta, confirmar) {
  let g = guia;
  do {
    const siguiente = new Date(desde);
    siguiente.setHours(24, 0, 0, 0);
    const fin = Math.min(hasta, siguiente.getTime());
    const dia = fechaLocal(new Date(desde));
    const previo = g;
    g = avanzar(g, etapas, fin - desde, confirmar && fin === hasta);
    const tramo = previo.dias?.[dia] || { activo: 0, descanso: 0 };
    if (g.activo !== previo.activo || g.descanso !== previo.descanso || g.indice !== previo.indice) {
      g.dias = { ...previo.dias, [dia]: {
        activo: tramo.activo + g.activo - previo.activo,
        descanso: tramo.descanso + g.descanso - previo.descanso,
      } };
    }
    desde = fin;
  } while (desde < hasta && g.estado === 'En curso');
  return g;
}
