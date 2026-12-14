import fotografias from './fotografias.json';

const rutinas = [
  { id: 'fuerza', titulo: 'Fuerza de cuerpo completo', duracion: 35, categoria: 'Fuerza', nivel: 'Intermedio', resumen: 'Una sesión con mancuernas para trabajar los principales grupos musculares.', calorias: 180, equipo: 'Mancuernas y colchoneta', ejercicios: [
    { nombre: 'Sentadilla con mancuernas', tipo: 'repeticiones', series: 3, repeticiones: '3 × 12', duracion: 0, descanso: 45 },
    { nombre: 'Remo con mancuerna', tipo: 'repeticiones', series: 3, repeticiones: '3 × 10 por lado', porLado: true, duracion: 0, descanso: 45 },
    { nombre: 'Press de hombros', tipo: 'repeticiones', series: 3, repeticiones: '3 × 10', duracion: 0, descanso: 45 },
    { nombre: 'Puente de glúteos', tipo: 'repeticiones', series: 3, repeticiones: '3 × 15', duracion: 0, descanso: 45 }
  ] },
  { id: 'cardio', titulo: 'Cardio al aire libre', duracion: 30, categoria: 'Cardio', nivel: 'Inicial', resumen: 'Alterna caminata y trote a un ritmo que puedas mantener.', calorias: 150, equipo: 'Zapatillas deportivas', ejercicios: [
    { nombre: 'Caminata de entrada', tipo: 'tiempo', series: 1, repeticiones: '5 minutos', duracion: 300, descanso: 0 },
    { nombre: 'Trote suave', tipo: 'tiempo', series: 4, repeticiones: '4 × 4 minutos', duracion: 240, descanso: 0 },
    { nombre: 'Caminata de recuperación', recuperacion: true, tipo: 'tiempo', series: 4, repeticiones: '4 × 1 minuto', duracion: 60, descanso: 0 },
    { nombre: 'Vuelta a la calma', tipo: 'tiempo', series: 1, repeticiones: '5 minutos', duracion: 300, descanso: 0 }
  ] },
  { id: 'bicicleta', titulo: 'Pedaleo por intervalos', duracion: 25, categoria: 'Cardio', nivel: 'Intermedio', resumen: 'Combina tramos de pedaleo suave y moderado en bicicleta estática.', calorias: 160, equipo: 'Bicicleta estática', ejercicios: [
    { nombre: 'Pedaleo suave', tipo: 'tiempo', series: 1, repeticiones: '5 minutos', duracion: 300, descanso: 0 },
    { nombre: 'Intervalo moderado', tipo: 'tiempo', series: 5, repeticiones: '5 × 2 minutos', duracion: 120, descanso: 0 },
    { nombre: 'Recuperación activa', recuperacion: true, tipo: 'tiempo', series: 5, repeticiones: '5 × 1 minuto', duracion: 60, descanso: 0 },
    { nombre: 'Vuelta a la calma', tipo: 'tiempo', series: 1, repeticiones: '5 minutos', duracion: 300, descanso: 0 }
  ] },
  { id: 'movilidad', titulo: 'Movilidad y equilibrio', duracion: 20, categoria: 'Movilidad', nivel: 'Inicial', resumen: 'Una pausa activa para movilizar las articulaciones y practicar el equilibrio.', calorias: 65, equipo: 'Colchoneta', ejercicios: [
    { nombre: 'Rotación de hombros', tipo: 'repeticiones', series: 2, repeticiones: '2 × 10', duracion: 0, descanso: 30 },
    { nombre: 'Gato-vaca', tipo: 'repeticiones', series: 2, repeticiones: '2 × 10', duracion: 0, descanso: 30 },
    { nombre: 'Estiramiento de cadera', tipo: 'tiempo', series: 2, repeticiones: '2 × 30 segundos por lado', porLado: true, duracion: 30, descanso: 30 },
    { nombre: 'Equilibrio unipodal', tipo: 'tiempo', series: 3, repeticiones: '3 × 20 segundos por lado', porLado: true, duracion: 20, descanso: 30 }
  ] },
  { id: 'pesa', titulo: 'Piernas con pesa rusa', duracion: 28, categoria: 'Fuerza', nivel: 'Intermedio', resumen: 'Trabaja piernas y glúteos con sentadillas, zancadas y peso muerto.', calorias: 175, equipo: 'Pesa rusa', ejercicios: [
    { nombre: 'Sentadilla en copa', tipo: 'repeticiones', series: 3, repeticiones: '3 × 10', duracion: 0, descanso: 45 },
    { nombre: 'Peso muerto con pesa rusa', tipo: 'repeticiones', series: 3, repeticiones: '3 × 12', duracion: 0, descanso: 45 },
    { nombre: 'Zancada atrás', tipo: 'repeticiones', series: 3, repeticiones: '3 × 8 por lado', porLado: true, duracion: 0, descanso: 45 },
    { nombre: 'Elevación de talones', tipo: 'repeticiones', series: 3, repeticiones: '3 × 15', duracion: 0, descanso: 45 }
  ] },
  { id: 'cuerda', titulo: 'Saltos a la cuerda', duracion: 18, categoria: 'Cardio', nivel: 'Intermedio', resumen: 'Alterna saltos cortos y pausas activas para practicar ritmo y coordinación.', calorias: 145, equipo: 'Cuerda de salto', ejercicios: [
    { nombre: 'Marcha en el sitio', tipo: 'tiempo', series: 1, repeticiones: '3 minutos', duracion: 180, descanso: 0 },
    { nombre: 'Salto básico', tipo: 'tiempo', series: 6, repeticiones: '6 × 1 minuto', duracion: 60, descanso: 0 },
    { nombre: 'Paso alterno', recuperacion: true, tipo: 'tiempo', series: 6, repeticiones: '6 × 1 minuto', duracion: 60, descanso: 0 },
    { nombre: 'Caminata suave', tipo: 'tiempo', series: 1, repeticiones: '3 minutos', duracion: 180, descanso: 0 }
  ] },
  { id: 'flexiones', titulo: 'Brazos y abdomen', duracion: 22, categoria: 'Fuerza', nivel: 'Inicial', resumen: 'Combina flexiones y planchas con el peso de tu cuerpo.', calorias: 105, equipo: 'Colchoneta', ejercicios: [
    { nombre: 'Círculos de brazos', tipo: 'repeticiones', series: 2, repeticiones: '2 × 10', duracion: 0, descanso: 30 },
    { nombre: 'Flexiones con rodillas apoyadas', tipo: 'repeticiones', series: 3, repeticiones: '3 × 8', duracion: 0, descanso: 45 },
    { nombre: 'Plancha de antebrazos', tipo: 'tiempo', series: 3, repeticiones: '3 × 20 segundos', duracion: 20, descanso: 30 },
    { nombre: 'Toques de hombro', tipo: 'repeticiones', series: 3, repeticiones: '3 × 6 por lado', porLado: true, duracion: 0, descanso: 45 }
  ] },
  { id: 'yoga', titulo: 'Yoga para soltar la cadera', duracion: 15, categoria: 'Movilidad', nivel: 'Inicial', resumen: 'Enlaza posturas suaves con respiraciones pausadas para movilizar la cadera.', calorias: 45, equipo: 'Colchoneta', ejercicios: [
    { nombre: 'Postura de la mariposa', tipo: 'respiraciones', series: 1, repeticiones: '5 respiraciones', duracion: 0, descanso: 0 },
    { nombre: 'Zancada baja', tipo: 'respiraciones', series: 1, repeticiones: '5 respiraciones por lado', porLado: true, duracion: 0, descanso: 0 },
    { nombre: 'Postura de la paloma', tipo: 'respiraciones', series: 1, repeticiones: '4 respiraciones por lado', porLado: true, duracion: 0, descanso: 0 },
    { nombre: 'Postura del niño', tipo: 'respiraciones', series: 1, repeticiones: '6 respiraciones', duracion: 0, descanso: 0 }
  ] },
];

// REST entrega únicamente los datos resumidos. GraphQL entrega el detalle solicitado.
export const entrenamientos = rutinas.map(({ id, titulo, duracion, categoria, nivel, resumen }) => ({ id, titulo, duracion, categoria, nivel, resumen, foto: fotografias.find(foto => foto.id === id) }));

export const detalles = Object.fromEntries(rutinas.map(({ id, calorias, equipo, ejercicios }) => [id, {
  id, calorias, equipo, ejercicios: ejercicios.map((ejercicio, indice) => ({ id: `${id}-${indice + 1}`, ...ejercicio })),
}]));
