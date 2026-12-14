import { graphql, http, HttpResponse } from 'msw';
import { listarEntrenamientos, obtenerDetalle } from '../src/lib/api.js';
import { servidor } from './servidor.js';

test('REST lista los datos resumidos, sin adelantar el detalle de GraphQL', async () => {
  const catalogo = await listarEntrenamientos();
  expect(catalogo).toHaveLength(8);
  expect(catalogo[0]).toMatchObject({ id: 'fuerza', titulo: 'Fuerza de cuerpo completo', duracion: 35, categoria: 'Fuerza' });
  expect(catalogo[0]).not.toHaveProperty('ejercicios');
  expect(new Set(catalogo.map(item => item.id)).size).toBe(catalogo.length);
});

test('GraphQL devuelve los ejercicios y calorías del identificador solicitado', async () => {
  const detalle = await obtenerDetalle('movilidad');
  expect(detalle).toMatchObject({ id: 'movilidad', calorias: 65, equipo: 'Colchoneta' });
  expect(detalle.ejercicios).toEqual(expect.arrayContaining([expect.objectContaining({ nombre: 'Gato-vaca', repeticiones: '2 × 10' })]));
  await expect(obtenerDetalle('inexistente')).rejects.toThrow('El detalle no está disponible');
  await expect(obtenerDetalle('toString')).rejects.toThrow('El detalle no está disponible');
});

test.each([
  ['pesa', 'Sentadilla en copa', 175],
  ['cuerda', 'Salto básico', 145],
  ['flexiones', 'Plancha de antebrazos', 105],
  ['yoga', 'Zancada baja', 45],
])('el entrenamiento %s del catálogo tiene fotografía y detalle propio', async (id, nombre, calorias) => {
  const catalogo = await listarEntrenamientos();
  expect(catalogo.find(item => item.id === id)).toMatchObject({ foto: { id } });
  const detalle = await obtenerDetalle(id);
  expect(detalle).toMatchObject({ id, calorias });
  expect(detalle.ejercicios).toContainEqual(expect.objectContaining({ nombre, repeticiones: expect.stringMatching(/\d/) }));
});

test('rechaza fallos HTTP y respuestas sin la estructura esperada', async () => {
  servidor.use(http.get('*/api/entrenamientos', () => new HttpResponse(null, { status: 503 })));
  await expect(listarEntrenamientos()).rejects.toThrow('No pudimos cargar');
  servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json({ dato: 'inválido' })));
  await expect(listarEntrenamientos()).rejects.toThrow('El catálogo no está disponible');
  servidor.use(graphql.query('DetalleEntrenamiento', () => new HttpResponse(null, { status: 500 })));
  await expect(obtenerDetalle('fuerza')).rejects.toThrow('No pudimos cargar el detalle');
  servidor.use(graphql.query('DetalleEntrenamiento', () => HttpResponse.json({ data: { entrenamiento: null } })));
  await expect(obtenerDetalle('fuerza')).rejects.toThrow('El detalle no está disponible');
});


test('rechaza datos incompletos antes de entregarlos a los componentes', async () => {
  servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.json([null, { titulo: 'Incompleto' }])));
  await expect(listarEntrenamientos()).rejects.toThrow('El catálogo no está disponible');
  servidor.use(graphql.query('DetalleEntrenamiento', () => HttpResponse.json({ data: { entrenamiento: { id: 'fuerza', calorias: 180, equipo: 'Mancuernas', ejercicios: null } } })));
  await expect(obtenerDetalle('fuerza')).rejects.toThrow('El detalle no está disponible');
});

test('una solicitud cancelada no permanece pendiente', async () => {
  const controlador = new AbortController();
  controlador.abort();
  await expect(listarEntrenamientos(controlador.signal)).rejects.toBeDefined();
});
