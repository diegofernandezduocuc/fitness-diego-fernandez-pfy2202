import { fechaLocal, semana, sumarDias } from '../src/lib/fechas.js';
import { mover, CLAVE_PLAN, leerPlan, guardarPlan, registrar, cambiarEstado, eliminar, resumenPlan } from '../src/lib/plan.js';

const fuerza = { id: 'fuerza', titulo: 'Fuerza', duracion: 35, categoria: 'Fuerza' };
const cardio = { id: 'cardio', titulo: 'Cardio', duracion: 30, categoria: 'Cardio' };

test('registra sesiones sin duplicarlas y mantiene los registros originales', () => {
  const inicial = [];
  const plan = registrar(registrar(inicial, fuerza), cardio);
  expect(inicial).toEqual([]);
  expect(plan).toMatchObject([{ ...fuerza, completado: false }, { ...cardio, completado: false }]);
  expect(registrar(plan, fuerza)).toBe(plan);
});

test('calcula el avance, permite revertirlo y quitar sesiones', () => {
  const inicial = registrar(registrar([], fuerza), cardio);
  expect(resumenPlan([])).toEqual({ total: 0, completados: 0, pendientes: 0, previstos: 0, minutos: 0, progreso: 0 });
  const avance = cambiarEstado(inicial, inicial[0].sesionId, 'completar');
  expect(inicial[0].completado).toBe(false);
  expect(resumenPlan(avance)).toEqual({ total: 2, completados: 1, pendientes: 1, previstos: 65, minutos: 35, progreso: 50 });
  expect(resumenPlan(cambiarEstado(avance, avance[0].sesionId, 'pendiente')).progreso).toBe(0);
  expect(eliminar(avance, avance[0].sesionId)).toMatchObject([{ ...cardio, completado: false }]);
});

test('persiste el plan y recupera únicamente registros válidos y únicos', () => {
  expect(leerPlan()).toEqual([]);
  const plan = registrar([], fuerza);
  expect(guardarPlan(plan)).toBe(true);
  expect(leerPlan()).toEqual(plan);
  localStorage.setItem(CLAVE_PLAN, JSON.stringify([null, {}, { ...fuerza, completado: true, duracion: -1 }, ...plan, ...plan]));
  expect(leerPlan()).toEqual(plan);
  localStorage.setItem(CLAVE_PLAN, '{}');
  expect(leerPlan()).toEqual([]);
  localStorage.setItem(CLAVE_PLAN, '{invalido');
  expect(leerPlan()).toEqual([]);
});

test('el almacenamiento bloqueado no impide usar el plan durante la sesión', () => {
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Sin espacio'); });
  expect(guardarPlan([])).toBe(false);
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Sin acceso'); });
  expect(leerPlan()).toEqual([]);
});

test('migra sin perder el plan anterior y mantiene las fechas locales', () => {
  const previos = JSON.stringify([{ ...fuerza, completado: true }]);
  localStorage.setItem('ritmo-plan-v1', previos);
  expect(leerPlan()).toMatchObject([{ ...fuerza, fecha: fechaLocal(), completado: true }]);
  expect(localStorage.getItem('ritmo-plan-v1')).toBe(previos);
  expect(semana('2027-01-03')[0]).toBe('2026-12-28');
  expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29');
});

test('distingue sesiones y evita duplicar una fecha al repetir o mover', () => {
  const plan = registrar([], fuerza, '2026-12-28', 3);
  expect(plan.map(s => s.fecha)).toEqual(['2026-12-28', '2027-01-04', '2027-01-11']);
  const id = plan[0].sesionId;
  expect(new Set(plan.map(s => s.sesionId)).size).toBe(3);
  expect(mover(plan, id, plan[1].fecha)).toBe(plan);
  expect(mover(plan, id, '2026-12-30')[0]).toMatchObject({ fecha: '2026-12-30', sesionId: id });
  expect(registrar(plan, fuerza, '2027-01-04', 3)).toHaveLength(4);
});
