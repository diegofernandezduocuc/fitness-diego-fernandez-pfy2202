import { detalles } from '../src/data/entrenamientos.js';
import { secuencia, avanzar, inicio } from '../src/lib/secuencia.js';
import { obtenerDetalle } from '../src/lib/api.js';

const enCurso = { ...inicio, estado: 'En curso' };

test.each([
  ['fuerza', 23], ['cardio', 10], ['bicicleta', 12], ['movilidad', 19],
  ['pesa', 23], ['cuerda', 14], ['flexiones', 21], ['yoga', 6],
])('construye todas las etapas de %s desde GraphQL', async (id, cantidad) => {
  const datos = await obtenerDetalle(id);
  const etapas = secuencia(datos.ejercicios);
  expect(etapas).toHaveLength(cantidad);
  expect(etapas.at(-1).descanso).toBe(false);
  expect(etapas.some((e, i) => e.descanso && etapas[i+1]?.descanso)).toBe(false);
  if (datos.ejercicios[1].tipo === 'tiempo') {
    const ultima = avanzar(enCurso, etapas, 3600000);
    expect(ultima.activo + ultima.descanso).toBe(({ cardio: 30, bicicleta: 25, cuerda: 18 })[id] * 60000);
    expect(ultima.estado).toBe('Completado');
    expect(avanzar(ultima, etapas, 5000)).toBe(ultima);
  }
});

test('alterna intervalos y descuenta el tiempo exacto de recuperación tras una demora', () => {
  const pasos = secuencia(detalles.cardio.ejercicios);
  expect(pasos.slice(1,5).map(e => e.descanso)).toEqual([false,true,false,true]);
  expect(avanzar(enCurso, pasos, 610000)).toMatchObject({ indice: 3, transcurrido: 10000, activo: 550000, descanso: 60000 });
});

test('las repeticiones se confirman y se trabajan ambos lados antes del descanso', () => {
  const pasos = secuencia(detalles.fuerza.ejercicios);
  expect(pasos.slice(5,8).map(e => e.lado)).toEqual(['Izquierdo', 'Derecho', undefined]);
  const g = avanzar(enCurso, pasos, 60000);
  expect(g.indice).toBe(0);
  const descanso = avanzar(g, pasos, 2000, true);
  expect(descanso.indice).toBe(1);
  expect(avanzar(descanso, pasos, 47000)).toMatchObject({ activo: 64000, descanso: 45000, transcurrido: 2000, indice: 2 });
  expect(avanzar(inicio, pasos, 2000)).toBe(inicio);
});

test('las respiraciones no avanzan solas y la última confirmación finaliza', () => {
  const pasos = secuencia(detalles.yoga.ejercicios);
  let g = avanzar(enCurso, pasos, 40000);
  expect(g.indice).toBe(0);
  for (const paso of pasos) {
    expect(paso.limite).toBe(0);
    g = avanzar(g, pasos, 2000, true);
  }
  expect(g).toMatchObject({ indice: 6, estado: 'Completado', activo: 52000 });
});
