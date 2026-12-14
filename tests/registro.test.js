import { actividad, estadoSesion, registrarAvance, reloj, tieneRegistro } from '../src/lib/registro.js';
import { CLAVE_PLAN, guardarPlan, guardarSalida, leerPlan, registrar, cambiarEstado } from '../src/lib/plan.js';
import { entrenamientos } from '../src/data/entrenamientos.js';

test('preserva registros manuales anteriores sin atribuir minutos ni calorías reales', () => {
  const [anterior] = registrar([], entrenamientos[0]);
  localStorage.setItem(CLAVE_PLAN, JSON.stringify([{ ...anterior, completado: true, realizada: '2026-10-10' }]));
  const [s] = leerPlan();
  expect(s).toMatchObject({ sesionId: anterior.sesionId, realizada: '2026-10-10', manual: true });
  expect(actividad([s])).toEqual({ activo: 0, descanso: 0, completas: 1, parciales: 0, kcal: 0 });
  expect(estadoSesion({ ...anterior, iniciada: true })).toBe('En pausa');
});

test('actividad parcial proporcional y eliminación sin estadísticas residuales', () => {
  const [s] = registrar([], entrenamientos[0]);
  expect(tieneRegistro(s)).toBe(false);
  expect(estadoSesion(s)).toBe('Pendiente');
  const parcial = registrarAvance(s, { activo: 1050000, descanso: 45000, estado: 'Parcial' }, 180);
  expect(estadoSesion(parcial)).toBe('Parcial');
  expect(reloj(parcial.guia.activo)).toBe('17:30');
  expect(actividad([parcial])).toEqual({ activo: 1050000, descanso: 45000, completas: 0, parciales: 1, kcal: 90 });
  const plan = cambiarEstado([parcial], s.sesionId, 'pendiente');
  expect(actividad(plan)).toEqual(actividad([]));
  expect(plan[0].sesionId).toBe(s.sesionId);
});

test('dos cierres sobre el mismo plan conservan ambas sesiones y no restauran un borrado', () => {
  const base = registrar([], entrenamientos[0], '2026-12-14', 2);
  guardarPlan(base);
  for (const [i, s] of base.entries()) {
    const guia = { estado: 'En pausa', activo: 1000 + i, descanso: 0, indice: 0 };
    expect(guardarSalida({ ...s, version: 1, guia })).toBe(true);
  }
  const leido = leerPlan();
  expect(leido.map(s => s.guia.activo)).toEqual([1000, 1001]);
  guardarPlan(cambiarEstado(leido, base[0].sesionId, 'pendiente'), leido);
  expect(leerPlan().map(s => s.guia?.activo)).toEqual([undefined, 1001]);
});

test('corrige el fin anticipado anterior sin perder el tiempo ni duplicar kcal por fecha', () => {
  const [s] = registrar([], entrenamientos[1]);
  guardarPlan([{ ...s, completado: true, realizada: '2026-12-14',
    guia: { estado: 'Completado', indice: 1, activo: 780000, descanso: 0 } }]);
  const [recuperada] = leerPlan();
  expect(recuperada.completado).toBe(false);
  expect(recuperada.guia.estado).toBe('Parcial');
  expect(recuperada.kcal).toBe(75);
  const dividida = { ...recuperada, realizada: '2026-12-15', guia: {
    ...recuperada.guia, dias: {
      '2026-12-14': { activo: 260000, descanso: 0 },
      '2026-12-15': { activo: 520000, descanso: 0 },
    },
  } };
  expect(actividad([dividida], ['2026-12-14'])).toMatchObject({ activo: 260000, kcal: 25, parciales: 0 });
  expect(actividad([dividida], ['2026-12-14', '2026-12-15'])).toEqual(actividad([dividida]));
});
