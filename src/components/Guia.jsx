import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Check, Square, Save } from 'lucide-react';
import { secuencia } from '../lib/secuencia.js';
import { reloj } from '../lib/registro.js';
import { useGuia } from '../lib/useGuia.js';

export default function Guia({ sesion, datos, actualizar, iniciarAlEntrar }) {
  const etapas = useMemo(() => secuencia(datos.ejercicios), [datos]);
  const { guia, activa, iniciar, registrar, reiniciar, mensaje } = useGuia(sesion, etapas, datos.calorias, actualizar);
  const [detenida, detener] = useState(false);
  const entrada = useRef(iniciarAlEntrar);
  const panel = useRef(null);
  useEffect(() => {
    if (entrada.current) {
      entrada.current = false;
      iniciar();
      panel.current.focus();
    }
  }, [iniciar]);

  const etapa = etapas[guia.indice];
  const siguiente = etapas[guia.indice + 1];
  const terminada = sesion.completado;
  const externa = !activa && guia.estado === 'En curso';
  const fraccion = etapa?.limite ? guia.transcurrido / etapa.limite : 0;
  const porcentaje = Math.floor(100 * (guia.indice + fraccion) / etapas.length);
  const nombre = e => e.nombre + (e.lado ? ' · Lado ' + e.lado.toLowerCase() : '');
  const puedeFinalizar = !detenida && (activa || guia.estado === 'En pausa');
  const finalizar = () => {
    registrar('Parcial');
    detener(false);
  };
  const detenerSesion = () => {
    registrar('En pausa');
    detener(true);
  };
  return <section ref={panel} tabIndex={-1} aria-label="Entrenamiento guiado"
    className={'guia panel ' + (terminada ? 'lista' : !activa ? 'pausada' : etapa.descanso ? 'recuperacion' : 'activa')}>
    <div className="fila">
      <span className="sobrelinea">{terminada ? 'Completado' : externa ? 'Sesión abierta' : guia.estado}</span>
      <span>{guia.indice} de {etapas.length} etapas completadas</span>
    </div>
    <progress aria-label="Avance de la rutina" max="100" value={porcentaje}/>
    {terminada ? <h2>Entrenamiento finalizado</h2> : <>
      <p>Etapa {guia.indice + 1} de {etapas.length} · Serie {etapa.serie} de {etapa.series}</p>
      <h2 aria-live="polite">{nombre(etapa)}</h2>
      <strong className="tiempo" role="timer">{reloj(etapa.limite ? Math.ceil((etapa.limite - guia.transcurrido) / 1000) * 1000 : guia.transcurrido)}</strong>
      <p>{etapa.limite ? (etapa.descanso ? 'Descanso restante' : 'Tiempo restante') :
        etapa.cantidad + (etapa.tipo === 'repeticiones' ? ' repeticiones' : '') + ' · Sin límite de tiempo'}</p>
      <p className="siguiente">{siguiente ? 'Después: ' + nombre(siguiente) : 'Última etapa'}</p>
    </>}
    <div className="contadores"><span>Actividad <b>{reloj(guia.activo)}</b></span><span>Descanso <b>{reloj(guia.descanso)}</b></span></div>
    {externa && <p>Si cerraste la otra pestaña, puedes continuar desde el último guardado.</p>}
    {mensaje && <p role="alert">{mensaje}</p>}
    {!terminada && <div className="acciones">
      {detenida && !externa ? <>
        <button className="boton principal" onClick={() => { registrar('Parcial'); detener(false); }}>Guardar como parcial</button>
        <button className="boton secundario" onClick={() => detener(false)}>Volver a la pausa</button>
      </> : activa ? <>
        {!etapa.limite && <button className="boton principal" onClick={() => registrar('serie')}><Check size={16}/>{etapa.lado ? 'Completar lado' : 'Completar serie'}</button>}
        <button className="boton secundario" onClick={() => registrar('En pausa')}><Pause size={15}/> Pausar</button>
        <button className="boton secundario" onClick={() => registrar('En pausa')}><Save size={15}/> Guardar progreso</button>
        <button className="boton secundario" onClick={detenerSesion}><Square size={14}/> Detener</button>
      </> : <button className="boton principal" onClick={iniciar}><Play size={16}/>{sesion.guia || sesion.iniciada ? 'Continuar' : 'Iniciar entrenamiento'}</button>}
      {!externa && (activa || sesion.guia) && <>
        <button className="boton secundario" onClick={() => { reiniciar(); detener(false); }}><RotateCcw size={15}/> Reiniciar</button>
        {puedeFinalizar && <button className="boton secundario" onClick={finalizar}>Finalizar entrenamiento</button>}
        {puedeFinalizar && <small>Si finalizas antes de la última etapa, se guardará como parcial.</small>}
      </>}
    </div>}
  </section>;
}
