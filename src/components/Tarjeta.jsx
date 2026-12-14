import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3, Check, Plus } from 'lucide-react';
import Foto from './Foto.jsx';

export default function Tarjeta({ entrenamiento, enPlan, agregar }) {
  const { id, titulo, duracion, categoria, nivel, resumen, foto } = entrenamiento;
  return <article className="tarjeta">
    <Link className="tarjeta-detalle" to={`/entrenamiento/${id}`} aria-label={`Ver detalle de ${titulo}`}>
      <div className="tarjeta-imagen"><Foto key={id} foto={foto} /><span className="etiqueta categoria">{categoria}</span></div>
      <div className="tarjeta-cuerpo">
        <div className="metadatos"><span><Clock3 size={16} aria-hidden="true" /> {duracion} min</span><span>{nivel}</span></div>
        <h3>{titulo}</h3>
        <p>{resumen}</p>
        <span className="enlace-detalle">Ver detalle <ArrowUpRight size={17} aria-hidden="true" /></span>
      </div>
    </Link>
    <button type="button" className={`boton icono ${enPlan ? 'guardado' : ''}`} disabled={enPlan} onClick={() => agregar(entrenamiento)} aria-label={enPlan ? `${titulo} en mi plan` : `Agregar ${titulo} a mi plan`} title={enPlan ? 'En mi plan' : 'Agregar al plan'}>{enPlan ? <Check size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}</button>
  </article>;
}
