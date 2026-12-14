import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Check, Play, Trash2 } from 'lucide-react';
import Actividad from '../components/Actividad.jsx';
import Estado from '../components/Estado.jsx';
import { actividad, energia, confirmarBorrado, estadoSesion, reloj, tieneRegistro } from '../lib/registro.js';
import { diaLocal, fechaLocal, rotulo, semana, sumarDias } from '../lib/fechas.js';
import { cambiarEstado, eliminar, mover, registrar, resumenPlan } from '../lib/plan.js';

function Calendario({ fecha, elegir, dias, plan }) {
  const hoy = fechaLocal();
  return <section className="panel calendario" aria-label="Calendario semanal">
    <div className="fila">
      <h2 aria-live="polite">{rotulo(dias[0], { day: 'numeric', month: 'short' })} – {rotulo(dias[6])}</h2>
      <div className="acciones">
        <input type="date" aria-label="Ir a fecha" value={fecha} onChange={e => e.target.value && elegir(e.target.value)} />
        <button className="boton compacto" aria-label="Semana anterior" onClick={() => elegir(sumarDias(fecha, -7))}><ChevronLeft size={18}/></button>
        <button className="boton compacto" onClick={() => elegir(hoy)}>Hoy</button>
        <button className="boton compacto" aria-label="Semana siguiente" onClick={() => elegir(sumarDias(fecha, 7))}><ChevronRight size={18}/></button>
      </div>
    </div>
    <div className="dias">{dias.map(dia => {
      const total = plan.filter(s => s.fecha === dia).length;
      return <button key={dia} aria-pressed={dia === fecha} aria-current={dia === hoy ? 'date' : undefined}
        aria-label={rotulo(dia) + ', ' + total + (total === 1 ? ' sesión' : ' sesiones')} onClick={() => elegir(dia)}>
        <span>{rotulo(dia, { weekday: 'short' })}</span>
        <strong>{diaLocal(dia).getDate()}</strong>
        <small>{total || '–'}</small>
      </button>;
    })}</div>
  </section>;
}

const fechaRegistro = s => s.realizada || s.fecha;

function Grafico({ dias, registros }) {
  const valores = dias.map(d => actividad(registros, [d]).activo);
  const maximo = Math.max(1, ...valores);
  return <figure className="grafico">
    <figcaption>Actividad semanal · minutos y segundos</figcaption>
    <div>{dias.map((dia, i) => <span key={dia}>
      {reloj(valores[i])}
      <i style={{ height: (valores[i] / maximo * 44) + 'px' }}/>
      {rotulo(dia, { weekday: 'short' })}
    </span>)}</div>
  </figure>;
}

function Registro({ sesion: s, actualizar }) {
  const g = s.guia;
  function borrar() {
    if (confirmarBorrado(s)) actualizar(plan => cambiarEstado(plan, s.sesionId, 'pendiente', s.version || 0));
  }
  return <details>
    <summary>{s.titulo} · {estadoSesion(s)}
      <small>{rotulo(fechaRegistro(s))} · {g ? reloj(g.activo) + ' de actividad' : 'Registro manual sin cronómetro'}</small>
    </summary>
    <p>Programación · {rotulo(s.fecha)} · {s.duracion} min previstos</p>
    <p>{Object.keys(g?.dias || {}).length > 1 ? 'Última actividad' : 'Realización'} · {s.realizada ? rotulo(s.realizada) : 'Sin fecha registrada'}</p>
    {g && <p>{g.indice} {g.indice === 1 ? 'etapa completada' : 'etapas completadas'} · {reloj(g.descanso)} de descanso · {energia(s.kcal)}</p>}
    {g?.estado !== 'En curso' && <button className="boton compacto eliminar" onClick={borrar}><Trash2 size={15}/>Eliminar registro</button>}
  </details>;
}

function Indicador({ titulo, sesiones, registros, fechas, principal }) {
  const a = actividad(registros, fechas);
  const r = resumenPlan(sesiones);
  return <div className="indicador">
    <div className="fila"><strong>{titulo}</strong><b>{r.progreso}%</b></div>
    {principal && <progress aria-label="Progreso del día" max="100" value={r.progreso} />}
    <span>{r.completados} de {r.total} · {r.pendientes} {r.pendientes === 1 ? 'pendiente' : 'pendientes'}</span>
    <span>{r.previstos} min previstos · {reloj(a.activo)} de actividad</span>
    <span>{reloj(a.descanso)} de descanso · {energia(a.kcal)}</span>
    <span>Completadas: {a.completas} · Parciales: {a.parciales}</span>
  </div>;
}

function Programar({ catalogo, fecha, actualizar, informar }) {
  const [params] = useSearchParams();
  const [repetir, setRepetir] = useState(false);
  async function guardar(evento) {
    evento.preventDefault();
    const { rutina: opcion, semanas: cantidad } = evento.currentTarget.elements;
    const rutina = catalogo.datos.find(e => e.id === opcion.value);
    const semanas = Number(cantidad?.value || 1);
    const nuevas = await actualizar(plan => registrar(plan, rutina, fecha, semanas));
    informar(!nuevas ? 'Ya tienes ese entrenamiento en las fechas elegidas.' :
      (nuevas === 1 ? 'Se programó una sesión.' : `Se programaron ${nuevas} sesiones.`) +
      (nuevas < semanas ? ' Se omitieron las fechas ya ocupadas.' : ''));
  }
  return <section className="panel programar">
    <h2>Programar sesión</h2>
    <p>Desde el {rotulo(fecha)}</p>
    <Estado {...catalogo} />
    {catalogo.datos?.length > 0 && <form onSubmit={guardar}>
      <label>Entrenamiento<select name="rutina" defaultValue={params.get('rutina') || catalogo.datos[0].id}>{catalogo.datos.map(e => <option value={e.id} key={e.id}>{e.titulo}</option>)}</select></label>
      <label>Frecuencia<select value={repetir ? 'semanal' : 'unica'} onChange={e => setRepetir(e.target.value === 'semanal')}>
        <option value="unica">Una vez</option><option value="semanal">Cada semana</option>
      </select></label>
      {repetir && <label>Semanas (incluye la primera)<input name="semanas" type="number" min="2" max="52" required defaultValue="4"/></label>}
      <button className="boton principal"><Plus size={18}/> Programar</button>
    </form>}
  </section>;
}

function Sesion({ sesion, actualizar, elegir, informar }) {
  const { titulo, sesionId, fecha, id, completado, iniciada } = sesion;
  const [editar, setEditar] = useState(false);
  const ruta = '/entrenamiento/' + id + '?sesion=' + sesionId;
  const estado = estadoSesion(sesion);
  const cambiar = accion => actualizar(plan => cambiarEstado(plan, sesionId, accion, sesion.version || 0));
  async function reprogramar(evento) {
    evento.preventDefault();
    const destino = evento.currentTarget.elements.destino.value;
    const resultado = await actualizar(plan => mover(plan, sesionId, destino));
    if (resultado === false) return informar('Elige otra fecha. Ya hay una sesión de este entrenamiento ese día.');
    elegir(destino);
    informar('Sesión reprogramada para el ' + rotulo(destino) + '.');
  }
  return <li className={completado ? 'completado' : ''}>
    <div className="plan-info"><Link to={ruta}>{titulo}</Link><span>{sesion.categoria} · {sesion.duracion} min · {estado}</span></div>
    <div className="acciones">
      {!completado && <Link to={ruta} className="boton compacto iniciar" state={{ iniciar: sesionId }}><Play size={14}/>{iniciada ? 'Continuar' : 'Iniciar entrenamiento'}</Link>}
      {(!sesion.guia || completado) && <button className="boton compacto" aria-label={(completado ? 'Marcar pendiente: ' : 'Completar manualmente: ') + titulo}
        onClick={() => { if (!completado || confirmarBorrado(sesion)) cambiar(completado ? 'pendiente' : 'completar'); }}><Check size={16}/>{completado ? 'Marcar pendiente' : 'Completar manualmente'}</button>}
      <Link className="boton compacto" to={ruta}>Ver detalle</Link>
      {!completado && estado !== 'En curso' && <button className="boton compacto" aria-expanded={editar} onClick={() => setEditar(!editar)}>{editar ? 'Cancelar' : 'Reprogramar'}</button>}
      <button disabled={estado === 'En curso'} className="boton compacto eliminar" aria-label={'Quitar ' + titulo + ' del plan'} onClick={() => { if (confirmarBorrado(sesion)) actualizar(plan => eliminar(plan, sesionId, sesion.version || 0)); }}><Trash2 size={15}/> Quitar</button>
    </div>
    {editar && !completado && <form className="acciones" onSubmit={reprogramar}>
      <label>Nueva fecha<input type="date" name="destino" required defaultValue={fecha}/></label>
      <button className="boton secundario">Guardar fecha</button>
    </form>}
  </li>;
}

export default function Plan({ plan, actualizar, catalogo }) {
  const [params] = useSearchParams();
  const [fecha, setFecha] = useState(() => {
    const dia = params.get('fecha');
    return dia && sumarDias(dia, 0) === dia ? dia : fechaLocal();
  });
  const [mensaje, informar] = useState('');
  const dias = semana(fecha);
  const diarias = plan.filter(s => s.fecha === fecha);
  const semanales = plan.filter(s => dias.includes(s.fecha));
  const historial = plan.filter(tieneRegistro).sort((a,b) => (b.realizada || b.fecha).localeCompare(a.realizada || a.fecha));
  function elegir(dia) {
    setFecha(dia);
    informar('');
  }
  return <section className="plan" aria-labelledby="titulo-plan">
    <div className="encabezado-seccion"><div><span className="sobrelinea">TU PROGRESO</span><h1 id="titulo-plan">Mi plan</h1></div>
      <Link className="boton secundario" to="/">Explorar entrenamientos</Link></div>
    <Calendario {...{ fecha, elegir, dias, plan }} />
    <section className="balance" aria-label="Progreso por fecha programada">
      <div className="indicadores">
        <Indicador titulo="Día seleccionado" sesiones={diarias} registros={historial} fechas={[fecha]} principal/>
        <Indicador titulo="Semana" sesiones={semanales} registros={historial} fechas={dias}/>
        <Indicador titulo="Acumulado" sesiones={plan} registros={historial}/>
      </div>
      <Grafico dias={dias} registros={historial}/>
      <p>El porcentaje sigue la fecha programada. El tiempo se distribuye por día y cada sesión cuenta en su última fecha de actividad. El avance guardado sin finalizar cuenta como parcial.</p>
    </section>
    <div className="agenda">
      <div>
        <div className="fila"><h2>{rotulo(fecha, { weekday: 'long', day: 'numeric', month: 'long' })}</h2></div>
        <p>{resumenPlan(diarias).minutos} minutos previstos en sesiones completadas</p>
        {diarias.length ? <ul className="lista-plan">{diarias.map(s => <Sesion key={s.sesionId} sesion={s} {...{ actualizar, elegir, informar }} />)}</ul>
          : <div className="estado vacio"><CalendarDays size={32}/><h3>{plan.length ? 'Sin sesiones para este día' : 'Tu plan está vacío'}</h3><p>Elige un entrenamiento y pulsa Programar.</p></div>}
      </div>
      <div><Programar {...{ catalogo, fecha, actualizar, informar }}/>
        <p className="mensaje" role="status">{mensaje}</p>
      </div>
    </div>
    <div className="complementos"><section className="panel historial"><h2>Historial</h2>
      {historial.length ? historial.map(s => <Registro key={s.sesionId} sesion={s} actualizar={actualizar}/>) : <p>Aún no hay actividad registrada.</p>}
    </section><Actividad/></div>
  </section>;
}
