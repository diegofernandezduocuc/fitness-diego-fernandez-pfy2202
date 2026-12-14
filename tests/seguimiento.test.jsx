import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import App from '../src/App.jsx';
import Actividad from '../src/components/Actividad.jsx';
import { servidor } from './servidor.js';
import { CLAVE_PLAN, leerPlan, registrar, guardarPlan } from '../src/lib/plan.js';
import { fechaLocal, sumarDias, rotulo } from '../src/lib/fechas.js';
import { entrenamientos } from '../src/data/entrenamientos.js';

const abrir = (ruta = '/plan') => render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
const boton = name => screen.getByRole('button', { name });
const hoy = fechaLocal();

test('programa una serie semanal, evita duplicados y mueve solo una fecha', async () => {
  const u = userEvent.setup();
  abrir('/plan?rutina=yoga');
  expect(await screen.findByLabelText('Entrenamiento')).toHaveValue('yoga');
  await u.selectOptions(screen.getByLabelText('Frecuencia'), 'semanal');
  fireEvent.change(screen.getByLabelText(/Semanas/), { target: { value: '3' } });
  await u.click(boton('Programar'));
  expect(screen.getByText('Se programaron 3 sesiones.')).toBeVisible();
  await u.click(boton('Programar'));
  expect(screen.getByText(/Ya tienes ese entrenamiento/)).toBeVisible();
  await u.click(boton('Semana siguiente'));
  await u.click(boton('Reprogramar'));
  fireEvent.change(screen.getByLabelText('Nueva fecha'), { target: { value: hoy } });
  await u.click(boton('Guardar fecha'));
  expect(screen.getByText(/Elige otra fecha/)).toBeVisible();
  const destino = sumarDias(hoy, 8);
  fireEvent.change(screen.getByLabelText('Nueva fecha'), { target: { value: destino } });
  await u.click(boton('Guardar fecha'));
  expect(leerPlan().map(s => s.fecha)).toEqual([hoy, destino, sumarDias(hoy, 14)]);
  expect(boton(rotulo(destino) + ', 1 sesión')).toHaveAttribute('aria-pressed', 'true');
  await u.click(boton('Semana anterior'));
  await u.click(boton('Hoy'));
  await u.click(boton('Reprogramar'));
  await u.click(boton('Cancelar'));
  await u.click(boton(/Quitar Yoga/));
  expect(leerPlan()).toHaveLength(2);
  expect(screen.getByText(/Sin sesiones/)).toBeVisible();
});

test('inicia una sesión concreta, completa y revierte desde el detalle', async () => {
  const u = userEvent.setup();
  guardarPlan(registrar([], entrenamientos.find(t => t.id === 'yoga'), hoy, 2));
  abrir();
  await u.click(screen.getByRole('link', { name: 'Iniciar entrenamiento' }));
  expect(await screen.findByRole('button', { name: 'Pausar' })).toBeVisible();
  jest.spyOn(window, 'confirm').mockReturnValue(true);
  for (let i = 0; i < 6; i++) await u.click(boton(i === 0 || i === 5 ? 'Completar serie' : 'Completar lado'));
  expect(leerPlan().map(s => s.completado)).toEqual([true, false]);
  await u.click(boton('Marcar pendiente'));
  await u.click(boton('Iniciar entrenamiento'));
  for (let i = 0; i < 6; i++) await u.click(boton(i === 0 || i === 5 ? 'Completar serie' : 'Completar lado'));
  await u.click(screen.getByText('Volver a mi plan'));
  expect(screen.getByRole('progressbar')).toHaveValue(100);
  expect(within(screen.getByText('Acumulado').closest('.indicador')).getByText('50%')).toBeVisible();
  expect(screen.getByText('Historial').parentElement).toHaveTextContent('15 min');
});

test('recibe cambios externos y evita sobrescribir una sesión más reciente', async () => {
  const u = userEvent.setup();
  abrir();
  await screen.findByLabelText('Entrenamiento');
  guardarPlan(registrar([], entrenamientos[1]));
  fireEvent(window, new StorageEvent('storage', { key: CLAVE_PLAN }));
  expect(screen.getByText('Cardio al aire libre', { selector: 'a' })).toBeVisible();
  guardarPlan(registrar(leerPlan(), entrenamientos[2]));
  await u.click(boton('Programar'));
  expect(leerPlan()).toHaveLength(3);
  localStorage.clear();
  fireEvent(window, new StorageEvent('storage', { key: null }));
  expect(screen.getByText('Tu plan está vacío')).toBeVisible();
});

test('migra una sola vez y conserva el progreso original', () => {
  localStorage.setItem('ritmo-plan-v1', JSON.stringify([{ ...entrenamientos[0], completado: true }]));
  abrir();
  expect(JSON.parse(localStorage.getItem(CLAVE_PLAN))[0]).toMatchObject({ fecha: hoy, completado: true });
  expect(screen.getByRole('progressbar')).toHaveValue(100);
});

test('el reloj reintenta, reemplaza sus datos, persiste y no altera el plan', async () => {
  const u = userEvent.setup();
  servidor.use(http.get('*/api/actividad', () => new HttpResponse(null, { status: 503 })));
  const vista = render(<Actividad/>);
  await u.click(boton('Simular sincronización'));
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo sincronizar');
  servidor.use(http.get('*/api/actividad', () => HttpResponse.json({ pasos: -1 })));
  await u.click(boton('Simular sincronización'));
  expect(await screen.findByRole('alert')).toBeVisible();
  servidor.resetHandlers();
  await u.click(boton('Simular sincronización'));
  await screen.findByText('6840');
  await u.click(boton('Simular sincronización'));
  expect(screen.getAllByText('6840')).toHaveLength(1);
  vista.unmount();
  render(<Actividad/>);
  expect(screen.getByText('42 min')).toBeVisible();
  expect(leerPlan()).toEqual([]);
  localStorage.clear();
  fireEvent(window, new StorageEvent('storage', { key: null }));
  expect(screen.queryByText('6840')).not.toBeInTheDocument();
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw Error(); });
  await u.click(boton('Simular sincronización'));
  expect(await screen.findByRole('alert')).toHaveTextContent('guardar');
});
