const consultaDetalle = `query DetalleEntrenamiento($id: ID!) {
  entrenamiento(id: $id) { id calorias equipo ejercicios { id nombre tipo series repeticiones duracion descanso porLado recuperacion } }
}`;

function endpoint(ruta) {
  return new URL(ruta, document.baseURI).href;
}

function limiteSolicitud(signal) {
  const limite = AbortSignal.timeout(12000);
  return signal ? AbortSignal.any([signal, limite]) : limite;
}

function entrenamientoValido(item) {
  return item && ['id', 'titulo', 'categoria', 'nivel', 'resumen'].every(campo => typeof item[campo] === 'string')
    && Number.isFinite(item.duracion) && item.duracion > 0
    && item.foto && typeof item.foto.id === 'string' && Number.isInteger(item.foto.pexels)
    && typeof item.foto.alt === 'string';
}

export async function listarEntrenamientos(signal) {
  const respuesta = await fetch(endpoint('api/entrenamientos'), { signal: limiteSolicitud(signal) });
  if (!respuesta.ok) throw new Error('No pudimos cargar los entrenamientos.');
  const datos = await respuesta.json();
  if (!Array.isArray(datos) || !datos.every(entrenamientoValido)) throw new Error('El catálogo no está disponible.');
  return datos;
}

export async function obtenerDetalle(id, signal) {
  // MSW carga el analizador al recibir el primer POST. Prepararlo antes del
  // límite de red evita que una pestaña fría agote el tiempo de la consulta.
  await import('graphql');
  const respuesta = await fetch(endpoint('graphql'), {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: consultaDetalle, operationName: 'DetalleEntrenamiento', variables: { id } }), signal: limiteSolicitud(signal),
  });
  if (!respuesta.ok) throw new Error('No pudimos cargar el detalle.');
  const resultado = await respuesta.json();
  const detalle = resultado?.data?.entrenamiento;
  if (resultado?.errors?.length || !detalle || detalle.id !== id || !Number.isFinite(detalle.calorias) || detalle.calorias < 0
      || typeof detalle.equipo !== 'string' || !Array.isArray(detalle.ejercicios)
      || !detalle.ejercicios.length || !detalle.ejercicios.every(item => item
        && ['repeticiones', 'tiempo', 'respiraciones'].includes(item.tipo)
        && Number.isInteger(item.series) && item.series > 0 && Number.isFinite(item.descanso) && item.descanso >= 0
        && Number.isFinite(item.duracion) && ['id', 'nombre', 'repeticiones'].every(campo => typeof item[campo] === 'string'))) {
    throw new Error('El detalle no está disponible.');
  }
  return detalle;
}

export async function obtenerActividad(signal) {
  const respuesta = await fetch(endpoint('api/actividad'), { signal: limiteSolicitud(signal) });
  if (!respuesta.ok) throw new Error('Actividad no disponible');
  const datos = await respuesta.json();
  if (![datos?.pasos, datos?.minutos, datos?.calorias].every(n => Number.isFinite(n) && n >= 0)) {
    throw new Error('Actividad inválida');
  }
  return datos;
}
