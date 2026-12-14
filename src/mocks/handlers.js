import { graphql, http, HttpResponse } from 'msw';
import { detalles, entrenamientos } from '../data/entrenamientos.js';

export const handlers = [
  http.get('*/api/entrenamientos', () => HttpResponse.json(entrenamientos)),
  http.get('*/api/actividad', () => HttpResponse.json({ pasos: 6840, minutos: 42, calorias: 265 })),
  graphql.query('DetalleEntrenamiento', ({ variables }) => {
    const detalle = Object.hasOwn(detalles, variables.id) ? detalles[variables.id] : null;
    return HttpResponse.json(detalle
      ? { data: { entrenamiento: detalle } }
      : { errors: [{ message: 'Entrenamiento no encontrado.' }] });
  }),
];
