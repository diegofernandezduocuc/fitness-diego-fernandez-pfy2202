import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { guardarPlan, leerPlan, registrar } from '../src/lib/plan.js';
import { entrenamientos } from '../src/data/entrenamientos.js';

const pulsar = name => fireEvent.click(screen.getByRole('button', { name }));
const pasar = ms => act(() => jest.advanceTimersByTime(ms));
const progreso = () => leerPlan()[0].guia;

async function abrir(id = 'fuerza') {
  if (!leerPlan().length) guardarPlan(registrar([], entrenamientos.find(t => t.id === id)));
  const vista = render(<MemoryRouter initialEntries={['/entrenamiento/' + id]}><App/></MemoryRouter>);
  await screen.findByRole('timer');
  return vista;
}

afterEach(() => jest.useRealTimers());

test('el tiempo manual se confirma, el descanso se congela y reiniciar requiere permiso', async () => {
  const vista = await abrir();
  expect(progreso()).toBeUndefined();
  jest.useFakeTimers();
  const permiso = jest.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true);
  pulsar('Iniciar entrenamiento');
  pasar(8000);
  pulsar('Completar serie');
  pasar(3000);
  pulsar('Pausar');
  pasar(15000);
  expect(screen.getByRole('timer')).toHaveTextContent('00:42');
  expect(progreso()).toMatchObject({ activo: 8000, descanso: 3000, estado: 'En pausa', indice: 1 });
  pulsar('Continuar');
  pasar(43000);
  expect(screen.getByRole('timer')).toHaveTextContent('00:01');
  pulsar('Reiniciar');
  expect(progreso().indice).toBe(2);
  pulsar('Reiniciar');
  expect(permiso).toHaveBeenCalledTimes(2);
  expect(progreso()).toBeNull();
  expect(screen.getByRole('timer')).toHaveTextContent('00:00');
  pulsar('Iniciar entrenamiento');
  pasar(1000);
  vista.unmount();
  expect(jest.getTimerCount()).toBe(0);
  expect(progreso().estado).toBe('En pausa');
});

test('guarda un intervalo parcial y recupera sin sumar el tiempo fuera de pantalla', async () => {
  const vista = await abrir('cardio');
  jest.useFakeTimers();
  pulsar('Iniciar entrenamiento');
  pasar(18000);
  expect(progreso().activo).toBe(10000);
  pulsar('Guardar progreso');
  expect(progreso().activo).toBe(18000);
  vista.unmount();
  pasar(120000);
  jest.useRealTimers();
  await abrir('cardio');
  expect(screen.getByRole('timer')).toHaveTextContent('04:42');
  jest.useFakeTimers();
  pulsar('Continuar');
  pasar(2000);
  pulsar('Detener');
  pulsar('Volver a la pausa');
  pulsar('Continuar');
  pulsar('Detener');
  pulsar('Guardar como parcial');
  expect(progreso()).toMatchObject({ activo: 20000, estado: 'Parcial' });
  expect(leerPlan()[0].kcal).toBeCloseTo(150 * 20 / 1560);
  pulsar('Continuar');
  pasar(1000);
  pulsar('Finalizar entrenamiento');
  expect(leerPlan()[0].completado).toBe(false);
  expect(progreso().estado).toBe('Parcial');
});

test('cierre y recuperación conservan solo el tiempo hasta pagehide', async () => {
  await abrir();
  jest.useFakeTimers();
  pulsar('Iniciar entrenamiento');
  pasar(1700);
  fireEvent(window, new Event('pagehide'));
  pasar(60000);
  expect(progreso()).toMatchObject({ estado: 'En pausa', activo: 1700 });
});

test('última respiración registra una única finalización', async () => {
  await abrir('yoga');
  jest.useFakeTimers();
  pulsar('Iniciar entrenamiento');
  for (let i = 0; i < 6; i++) {
    pasar(3000);
    pulsar(i === 0 || i === 5 ? 'Completar serie' : 'Completar lado');
  }
  expect(screen.getByText('Entrenamiento finalizado')).toBeVisible();
  expect(leerPlan()).toHaveLength(1);
  expect(progreso()).toMatchObject({ activo: 18000, indice: 6 });
  const version = leerPlan()[0].version;
  pasar(10000);
  expect(leerPlan()[0].version).toBe(version);
});

test('historial permite cancelar y borrar un único registro y recalcula los tres períodos', async () => {
  await abrir();
  jest.useFakeTimers();
  pulsar('Iniciar entrenamiento');
  pasar(60000);
  pulsar('Guardar progreso');
  fireEvent.click(screen.getByText(/Mi plan/));
  const indicadores = () => [...document.querySelectorAll('.indicador')];
  expect(indicadores()).toHaveLength(3);
  for (const item of indicadores()) expect(item).toHaveTextContent('01:00 de actividad');
  expect(screen.getByText(/^01:00/, { selector: '.grafico span' })).toBeVisible();
  fireEvent.click(document.querySelector('summary'));
  jest.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true);
  pulsar('Eliminar registro');
  expect(progreso().activo).toBe(60000);
  pulsar('Eliminar registro');
  expect(progreso()).toBeNull();
  expect(leerPlan()).toHaveLength(1);
  for (const item of indicadores()) {
    expect(item).toHaveTextContent('00:00 de actividad');
    expect(item).toHaveTextContent('0 kcal estimadas');
    expect(item).toHaveTextContent('Parciales: 0');
  }
});

test('una guía en otra pestaña impide duplicar el cronómetro', async () => {
  await abrir();
  Object.defineProperty(navigator, 'locks', { configurable: true, value: {
    request: (clave, opciones, ejecutar) => ejecutar(null),
  } });
  try {
    pulsar('Iniciar entrenamiento');
    expect(screen.getByRole('alert')).toHaveTextContent('otra pestaña');
    expect(progreso()).toBeUndefined();
  } finally {
    delete navigator.locks;
  }
});

test('fallo al guardar mantiene el tiempo disponible y permite reintentar', async () => {
  await abrir();
  jest.useFakeTimers();
  const guardar = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw Error('cuota'); });
  pulsar('Iniciar entrenamiento');
  pasar(12000);
  pulsar('Guardar progreso');
  expect(screen.getByRole('alert')).toHaveTextContent('No se pudo guardar');
  expect(screen.getByRole('timer')).toHaveTextContent('00:12');
  guardar.mockRestore();
  pulsar('Continuar');
  pulsar('Pausar');
  expect(progreso().activo).toBe(12000);
});

test('finalizar antes de la última etapa deja el progreso parcial y no suma cumplimiento', async () => {
  await abrir();
  jest.useFakeTimers();
  pulsar('Iniciar entrenamiento');
  pasar(9000);
  pulsar('Finalizar entrenamiento');
  expect(progreso().estado).toBe('Parcial');
  fireEvent.click(screen.getByText(/Mi plan/));
  expect(screen.getByRole('progressbar')).toHaveValue(0);
  expect(document.querySelector('.historial')).toHaveTextContent('00:09 de actividad');
});

test('al retomar otro día se conserva el reparto de tiempo y energía', async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 14, 23, 59, 57) });
  await abrir();
  jest.setSystemTime(new Date(2026, 11, 14, 23, 59, 57));
  pulsar('Iniciar entrenamiento');
  pasar(5000);
  pulsar('Completar serie');
  pasar(4000);
  pulsar('Guardar progreso');
  jest.setSystemTime(new Date(2026, 11, 16, 9));
  pulsar('Continuar');
  pasar(3000);
  pulsar('Pausar');
  expect(progreso().dias).toEqual({
    '2026-12-14': { activo: 3000, descanso: 0 },
    '2026-12-15': { activo: 2000, descanso: 4000 },
    '2026-12-16': { activo: 0, descanso: 3000 },
  });
});
