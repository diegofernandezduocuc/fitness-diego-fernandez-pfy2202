import { useState } from 'react';
import { Activity } from 'lucide-react';

export default function Foto({ foto, className = '' }) {
  const [fuente, setFuente] = useState(0);
  const rutas = [`images/${foto.id}.jpg`, `https://images.pexels.com/photos/${foto.pexels}/pexels-photo-${foto.pexels}.jpeg?auto=compress&cs=tinysrgb&w=960`];
  return <div className={`foto foto-${foto.id} ${className}`}>
    {fuente < rutas.length
      ? <img src={rutas[fuente]} alt={foto.alt} loading="lazy" onError={() => setFuente(valor => valor + 1)} />
      : <div className="foto-respaldo" role="img" aria-label="Ilustración de entrenamiento"><Activity size={68} strokeWidth={1.1} /><span>RITMO / ENTRENAMIENTO</span></div>}
  </div>;
}
