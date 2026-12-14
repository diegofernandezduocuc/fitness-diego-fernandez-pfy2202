import { useEffect, useRef, useState } from 'react';
import { Watch, RefreshCw } from 'lucide-react';
import { obtenerActividad } from '../lib/api.js';

const clave = 'ritmo-actividad-v1';

function leerActividad() {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    if (valor && Number.isFinite(valor.fecha) && [valor.pasos, valor.minutos, valor.calorias].every(Number.isFinite)) return valor;
  } catch {
    return null;
  }
  return null;
}

export default function Actividad() {
  const [datos, setDatos] = useState(leerActividad);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const solicitud = useRef(null);

  useEffect(() => {
    function recibir(e) {
      if (e.key === clave || e.key === null) setDatos(leerActividad());
    }
    window.addEventListener('storage', recibir);
    return () => {
      solicitud.current?.abort();
      window.removeEventListener('storage', recibir);
    };
  }, []);

  async function sincronizar() {
    const control = new AbortController();
    solicitud.current = control;
    setCargando(true);
    setError('');
    try {
      const actividad = await obtenerActividad(control.signal);
      const nueva = { ...actividad, fecha: Date.now() };
      setDatos(nueva);
      try {
        localStorage.setItem(clave, JSON.stringify(nueva));
      } catch {
        setError('La actividad simulada no se pudo guardar en el navegador.');
      }
    } catch {
      if (!control.signal.aborted) setError('No se pudo sincronizar. Vuelve a intentarlo.');
    } finally {
      if (!control.signal.aborted) setCargando(false);
    }
  }

  return <section className="panel actividad" aria-label="Actividad simulada">
    <span className="sobrelinea"><Watch size={19}/> Reloj simulado</span>
    <h2>Actividad física</h2>
    <p>Datos de demostración, independientes del progreso de tu plan.</p>
    {datos && <><dl>
      <div><dt>Pasos</dt><dd>{datos.pasos}</dd></div>
      <div><dt>Actividad</dt><dd>{datos.minutos} min</dd></div>
      <div><dt>Estimación</dt><dd>{datos.calorias} kcal</dd></div>
    </dl><p role="status">Última sincronización simulada: {new Date(datos.fecha).toLocaleString('es-CL')}</p></>}
    {error && <p role="alert">{error}</p>}
    <button className="boton secundario" disabled={cargando} onClick={sincronizar}>
      <RefreshCw size={16}/>{cargando ? 'Sincronizando…' : 'Simular sincronización'}
    </button>
  </section>;
}
