import { useState } from 'react';
import { Link, useLocation, useNavigationType, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock3, Flame, Check, Plus } from 'lucide-react';
import Foto from '../components/Foto.jsx';
import Estado from '../components/Estado.jsx';
import Guia from '../components/Guia.jsx';
import { confirmarBorrado, estadoSesion } from '../lib/registro.js';
import { obtenerDetalle } from '../lib/api.js';
import { useSolicitud } from '../lib/useSolicitud.js';
import { cambiarEstado } from '../lib/plan.js';
import { fechaLocal, rotulo } from '../lib/fechas.js';

function ContenidoDetalle({ entrenamiento, sesion, agregar, actualizar, desdePlan }) {
  const { state } = useLocation();
  const navegacion = useNavigationType();
  const detalle = useSolicitud(obtenerDetalle, entrenamiento.id);
  const datos = detalle.datos;
  const cambiar = accion => actualizar(plan => cambiarEstado(plan, sesion.sesionId, accion, sesion.version || 0));
  return <>
    <Link className="volver" to={desdePlan ? '/plan' + (sesion ? '?fecha=' + sesion.fecha : '') : '/'}><ArrowLeft size={18} aria-hidden="true" /> {desdePlan ? 'Volver a mi plan' : 'Volver al catálogo'}</Link>
    <section className="detalle-cabecera">
      <Foto foto={entrenamiento.foto} />
      <div className="detalle-intro">
        <span className="etiqueta">{entrenamiento.categoria} · {entrenamiento.nivel}</span>
        <h1>{entrenamiento.titulo}</h1><p>{entrenamiento.resumen}</p>
        <div className="metadatos"><span><Clock3 aria-hidden="true" size={18} /> {entrenamiento.duracion} min</span>
          {datos && <span><Flame aria-hidden="true" size={18} /> {datos.calorias} kcal estimadas</span>}</div>
        {sesion ? <>
          <span>{rotulo(sesion.fecha)} · {estadoSesion(sesion)}</span>
          <div className="acciones">
            <button className="boton secundario" disabled><Check size={18}/> En mi plan</button>
            {(sesion.completado || !sesion.guia) && <button className="boton principal" onClick={() => {
              if (!sesion.completado || confirmarBorrado(sesion)) cambiar(sesion.completado ? 'pendiente' : 'completar');
            }}>{sesion.completado ? 'Marcar pendiente' : 'Completar manualmente'}</button>}
          </div>
        </> : desdePlan ? <p>Esta sesión ya no está en tu plan.</p> :
          <button className="boton principal" onClick={() => agregar(entrenamiento)}><Plus size={18}/> Agregar a mi plan</button>}
        {!desdePlan && <Link className="programar-enlace" to={'/plan?rutina=' + entrenamiento.id}>Programar para otra fecha</Link>}
      </div>
    </section>
    <div className="practica">
      <section className="detalle-ejercicios" aria-labelledby="titulo-ejercicios">
        <h2 id="titulo-ejercicios">Ejercicios de la sesión</h2><Estado {...detalle} />
        {datos && <><p>Equipo: {datos.equipo}</p>
          <ol className="lista-ejercicios">{datos.ejercicios.map((e, i) => <li key={e.id}>
            <span className="numero">{String(i + 1).padStart(2, '0')}</span>
            <div><strong>{e.nombre}</strong><small>{e.tipo === 'repeticiones' ? 'Series × repeticiones' : e.tipo === 'tiempo' ? 'Duración' : 'Respiraciones'}
              {e.descanso > 0 && ' · Descanso entre series: ' + e.descanso + ' s'}</small></div>
            <span>{e.repeticiones}</span>
          </li>)}</ol>
          <p className="nota">Ejercicios, descansos y calorías son ejemplos orientativos. No son indicaciones personalizadas.</p></>}
      </section>
      {datos && sesion && !sesion.manual && <Guia key={sesion.sesionId} {...{ sesion, datos, actualizar }}
        iniciarAlEntrar={navegacion === 'PUSH' && state?.iniciar === sesion.sesionId}/>}
      {datos && !sesion && !desdePlan && <p className="panel">Agrega la sesión a tu plan para iniciar la guía paso a paso.</p>}
    </div>
  </>;
}

export default function Detalle({ catalogo, plan, sesiones, agregar, actualizar }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const clave = params.get('sesion');
  // Mantener la sesión abierta desde el catálogo al cruzar medianoche.
  const [diaEntrada] = useState(fechaLocal);
  if (catalogo.cargando || catalogo.error) return <><Link className="volver" to="/">Volver al catálogo</Link><Estado {...catalogo} /></>;
  const entrenamiento = catalogo.datos.find(item => item.id === id);
  if (!entrenamiento) return <div className="estado"><h1>Entrenamiento no encontrado</h1><Link to="/">Volver al catálogo</Link></div>;
  const sesion = clave ? sesiones.find(s => s.sesionId === clave && s.id === id) :
    sesiones.find(s => s.id === id && s.fecha === diaEntrada) || plan.find(s => s.id === id);
  return <ContenidoDetalle key={id + clave} {...{ entrenamiento, sesion, agregar, actualizar }} desdePlan={!!clave}/>;
}
