import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { graphql, http, HttpResponse } from 'msw';
import App from '../src/App.jsx';
import Foto from '../src/components/Foto.jsx';
import fotografias from '../src/data/fotografias.json';
import { servidor } from './servidor.js';
import { CLAVE_PLAN } from '../src/lib/plan.js';

const titulo = 'Fuerza de cuerpo completo';
function abrir(ruta = '/') {
  return render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
}

async function esperarCatalogo() {
  return screen.findByRole('heading', { name: titulo });
}

test('carga el catálogo por REST, filtra y permite recuperar todos los resultados', async () => {
  const usuario = userEvent.setup();
  abrir();
  expect(screen.getByText('Cargando entrenamientos…')).toBeInTheDocument();
  await esperarCatalogo();
  expect(screen.getAllByRole('article')).toHaveLength(8);
  const tarjeta = screen.getByRole('heading', { name: titulo }).closest('article');
  expect(within(tarjeta).getByText('35 min')).toBeVisible();
  expect(within(tarjeta).getByText('Fuerza')).toBeVisible();
  await usuario.click(screen.getByRole('button', { name: 'Cardio', exact: true }));
  expect(screen.getAllByRole('article')).toHaveLength(3);
  await usuario.type(screen.getByRole('textbox', { name: 'Buscar entrenamientos' }), 'pedaleo');
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByText('1 sesión')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Pedaleo por intervalos' })).toBeVisible();
  await usuario.type(screen.getByRole('textbox'), 'inexistente');
  expect(screen.getByText('No encontramos entrenamientos con esos filtros.')).toBeVisible();
  await usuario.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
  expect(screen.getAllByRole('article')).toHaveLength(8);
});

test('consulta los detalles individuales por GraphQL y vuelve al catálogo', async () => {
  const usuario = userEvent.setup();
  abrir();
  await esperarCatalogo();
  await usuario.click(screen.getByRole('link', { name: `Ver detalle de ${titulo}` }));
  expect(await screen.findByText('Sentadilla con mancuernas')).toBeVisible();
  expect(screen.getByText('3 × 12')).toBeVisible();
  expect(screen.getByText('180 kcal estimadas')).toBeVisible();
  expect(screen.getByText('Equipo: Mancuernas y colchoneta')).toBeVisible();
  await usuario.click(screen.getByRole('link', { name: 'Volver al catálogo' }));
  expect(await screen.findByRole('heading', { name: 'Entrenamientos' })).toBeVisible();
});

test('registra desde catálogo y detalle, evita duplicados, actualiza el progreso y conserva el plan al remontar', async () => {
  const usuario = userEvent.setup();
  const vista = abrir();
  await esperarCatalogo();
  await usuario.click(screen.getByRole('button', { name: `Agregar ${titulo} a mi plan` }));
  expect(screen.getByRole('button', { name: `${titulo} en mi plan` })).toBeDisabled();
  await usuario.click(screen.getByRole('link', { name: 'Ver detalle de Cardio al aire libre' }));
  await screen.findByText('150 kcal estimadas');
  await usuario.click(screen.getByRole('button', { name: 'Agregar a mi plan' }));
  expect(screen.getByRole('button', { name: 'En mi plan' })).toBeDisabled();
  await usuario.click(screen.getByRole('link', { name: /Mi plan/ }));
  expect(screen.getByRole('heading', { name: 'Mi plan' })).toBeVisible();
  await usuario.click(screen.getByRole('button', { name: `Completar manualmente: ${titulo}` }));
  expect(screen.getByRole('progressbar')).toHaveValue(50);
  expect(screen.getByText('35 minutos previstos en sesiones completadas')).toBeVisible();
  expect(JSON.parse(localStorage.getItem(CLAVE_PLAN))).toHaveLength(2);
  vista.unmount();
  abrir('/plan');
  expect(screen.getByRole('progressbar')).toHaveValue(50);
  jest.spyOn(window, 'confirm').mockReturnValue(true);
  await usuario.click(screen.getByRole('button', { name: `Marcar pendiente: ${titulo}` }));
  expect(screen.getByRole('progressbar')).toHaveValue(0);
  await usuario.click(screen.getByRole('button', { name: `Quitar ${titulo} del plan` }));
  await usuario.click(screen.getByRole('button', { name: 'Quitar Cardio al aire libre del plan' }));
  expect(screen.getByRole('heading', { name: 'Tu plan está vacío' })).toBeVisible();
});

test('muestra error REST y recupera el catálogo sin recargar la aplicación', async () => {
  const usuario = userEvent.setup();
  servidor.use(http.get('*/api/entrenamientos', () => new HttpResponse(null, { status: 503 })));
  abrir();
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar');
  servidor.resetHandlers();
  await usuario.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await esperarCatalogo()).toBeVisible();
});

test('muestra el fallo de GraphQL y permite reintentar el mismo entrenamiento', async () => {
  const usuario = userEvent.setup();
  servidor.use(graphql.query('DetalleEntrenamiento', () => HttpResponse.json({ errors: [{ message: 'Error simulado' }] })));
  abrir('/entrenamiento/fuerza');
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar');
  servidor.resetHandlers();
  await usuario.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('Sentadilla con mancuernas')).toBeVisible();
});

test('maneja rutas inválidas y un catálogo vacío', async () => {
  const vista = abrir('/entrenamiento/inexistente');
  expect(await screen.findByRole('heading', { name: 'Entrenamiento no encontrado' })).toBeVisible();
  vista.unmount();
  const otra = abrir('/no-existe');
  expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
  otra.unmount();
  servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json([])));
  abrir();
  expect(await screen.findByText('No encontramos entrenamientos con esos filtros.')).toBeVisible();
});

test('informa cuando no puede persistir cambios y conserva las acciones de la sesión', async () => {
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Sin espacio'); });
  const usuario = userEvent.setup();
  abrir();
  await esperarCatalogo();
  await usuario.click(screen.getByRole('button', { name: `Agregar ${titulo} a mi plan` }));
  await usuario.click(screen.getByRole('link', { name: /Mi plan/ }));
  expect(screen.getByRole('link', { name: titulo })).toBeVisible();
  expect(screen.getByRole('alert')).toHaveTextContent('No se pudo guardar');
  expect(screen.queryByText(/El plan se guarda en este navegador/)).not.toBeInTheDocument();
});

test('utiliza una fuente remota y un respaldo visual si falla la foto local', () => {
  const foto = fotografias[0];
  render(<Foto foto={foto} />);
  const imagen = screen.getByRole('img', { name: foto.alt });
  expect(imagen).toHaveAttribute('src', 'images/fuerza.jpg');
  fireEvent.error(imagen);
  expect(imagen.getAttribute('src')).toContain('images.pexels.com');
  fireEvent.error(imagen);
  expect(screen.getByRole('img', { name: 'Ilustración de entrenamiento' })).toBeVisible();
});


test('un enlace de salto lleva el foco al contenido sin cambiar la ruta', async () => {
  const usuario = userEvent.setup();
  abrir();
  await esperarCatalogo();
  await usuario.tab();
  expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveFocus();
  await usuario.keyboard('{Enter}');
  expect(screen.getByRole('main')).toHaveFocus();
  expect(screen.getByRole('heading', { name: 'Entrenamientos' })).toBeVisible();
});
