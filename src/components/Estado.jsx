import { CircleAlert } from 'lucide-react';

export default function Estado({ cargando, error, reintentar }) {
  if (cargando) return <p className="estado" role="status">Cargando entrenamientos…</p>;
  if (error) return <div className="estado estado-error" role="alert"><CircleAlert aria-hidden="true" /><p>{error}</p><button type="button" className="boton secundario" onClick={reintentar}>Reintentar</button></div>;
  return null;
}
