import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Target, CalendarDays, Zap } from 'lucide-react';
import Tarjeta from '../components/Tarjeta.jsx';
import Estado from '../components/Estado.jsx';
import { resumenPlan } from '../lib/plan.js';

import { actividad, reloj } from '../lib/registro.js';

export default function Catalogo({ catalogo, plan, agregar, registros, hoy }) {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const datos = catalogo.datos || [];
  const categorias = ['Todas', ...new Set(datos.map(item => item.categoria))];
  const visibles = datos.filter(item => (categoria === 'Todas' || item.categoria === categoria) && `${item.titulo} ${item.categoria} ${item.resumen}`.toLocaleLowerCase('es').includes(busqueda.trim().toLocaleLowerCase('es')));
  const resumen = resumenPlan(plan);

  return <>
    <section className="portada" aria-labelledby="titulo-portada">
      <div className="portada-texto"><span className="sobrelinea"><Zap size={16} aria-hidden="true" /> TU RUTINA, A TU RITMO</span><h1 id="titulo-portada">Cada movimiento<br /> <em>cuenta.</em></h1><p>Descubre sesiones de fuerza, cardio y movilidad. Crea tu plan y lleva un registro de lo que vas logrando.</p><Link className="boton principal" to="/plan">Ir a mi plan <ArrowRight size={18} aria-hidden="true" /></Link></div>
      <img className="portada-foto" src="images/portada.jpg" alt="" fetchPriority="high" />
    </section>
    <section className="resumen" aria-label="Resumen de hoy"><div><CalendarDays aria-hidden="true" /><span><strong>{resumen.total}</strong> para hoy</span></div><div><Target aria-hidden="true" /><span><strong>{resumen.completados}</strong> {resumen.completados === 1 ? 'completado' : 'completados'}</span></div><div><Zap aria-hidden="true" /><span><strong>{reloj(actividad(registros, [hoy]).activo)}</strong> de actividad</span></div></section>
    <section className="catalogo" aria-labelledby="titulo-catalogo"><div className="encabezado-seccion"><div><span className="sobrelinea">EXPLORA</span><h2 id="titulo-catalogo">Entrenamientos</h2><p>Elige una actividad y revisa los ejercicios antes de comenzar.</p></div><span className="contador">{visibles.length} {visibles.length === 1 ? 'sesión' : 'sesiones'}</span></div>
      <div className="filtros"><div className="chips" role="group" aria-label="Categorías">{categorias.map(item => <button type="button" key={item} className="chip" aria-pressed={categoria === item} onClick={() => setCategoria(item)}>{item}</button>)}</div><label className="buscador"><Search size={19} aria-hidden="true" /><span className="sr-only">Buscar entrenamientos</span><input value={busqueda} onChange={evento => setBusqueda(evento.target.value)} placeholder="Buscar entrenamientos" /></label></div>
      <Estado {...catalogo} />
      {!catalogo.cargando && !catalogo.error && (visibles.length ? <div className="cuadricula">{visibles.map(item => <Tarjeta key={item.id} entrenamiento={item} enPlan={plan.some(registro => registro.id === item.id)} agregar={agregar} />)}</div> : <div className="estado"><p>No encontramos entrenamientos con esos filtros.</p><button type="button" className="boton secundario" onClick={() => { setBusqueda(''); setCategoria('Todas'); }}>Limpiar filtros</button></div>)}
    </section>
  </>;
}
