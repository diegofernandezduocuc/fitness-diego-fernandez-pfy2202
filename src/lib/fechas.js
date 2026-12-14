export function fechaLocal(dia = new Date()) {
  const dos = n => String(n).padStart(2, '0');
  return `${dia.getFullYear()}-${dos(dia.getMonth() + 1)}-${dos(dia.getDate())}`;
}

// Mediodía local evita cambios de fecha al cruzar una transición horaria.
export const diaLocal = fecha => new Date(fecha + 'T12:00:00');
export function sumarDias(fecha, cantidad) {
  const dia = diaLocal(fecha);
  dia.setDate(dia.getDate() + cantidad);
  return fechaLocal(dia);
}
export function semana(fecha) {
  const lunes = sumarDias(fecha, -((diaLocal(fecha).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
}
export function rotulo(fecha, opciones = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return diaLocal(fecha).toLocaleDateString('es-CL', opciones);
}
