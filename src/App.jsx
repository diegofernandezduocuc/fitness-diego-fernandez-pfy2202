import { useLayoutEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { Activity, LayoutGrid, CalendarDays } from 'lucide-react';
import Catalogo from './pages/Catalogo.jsx';
import Detalle from './pages/Detalle.jsx';
import Plan from './pages/Plan.jsx';
import { listarEntrenamientos } from './lib/api.js';
import { useSolicitud } from './lib/useSolicitud.js';
import { registrar } from './lib/plan.js';

import { usePlan } from './lib/usePlan.js';
import { fechaLocal } from './lib/fechas.js';

const cargarCatalogo = (_, signal) => listarEntrenamientos(signal);

export default function App() {
  const { plan, guardado, actualizar } = usePlan();
  const [aviso, setAviso] = useState('');
  const deHoy = plan.filter(s => s.fecha === fechaLocal());
  const catalogo = useSolicitud(cargarCatalogo, 'catalogo');
  const { pathname } = useLocation();
  const navegacion = useNavigationType();
  useLayoutEffect(() => {
    if (navegacion === 'PUSH') {
      document.documentElement.scrollTop = 0;
      document.getElementById('contenido').focus({ preventScroll: true });
    }
  }, [pathname, navegacion]);

  function agregar(entrenamiento) {
    actualizar(actual => registrar(actual, entrenamiento));
    setAviso(`${entrenamiento.titulo} está en tu plan de hoy.`);
  }

  return <div className="app"><a className="saltar" href="#contenido" onClick={evento => { evento.preventDefault(); document.getElementById('contenido').focus(); }}>Saltar al contenido</a><header className="cabecera"><div className="barra contenedor"><Link className="marca" to="/" aria-label="Ritmo, inicio"><span className="marca-icono"><Activity size={25} aria-hidden="true" /></span><span>ritmo<span className="punto">.</span><small>FITNESS TRACKER</small></span></Link><nav aria-label="Navegación principal"><NavLink to="/" end><LayoutGrid size={18} aria-hidden="true" /> Explorar</NavLink><NavLink to="/plan"><CalendarDays size={18} aria-hidden="true" /> Mi plan <span className="cantidad">{plan.length}</span></NavLink></nav></div></header>
    <main className="contenedor contenido" id="contenido" tabIndex={-1}><p className="sr-only" role="status">{aviso}</p>{!guardado && <p role="alert" className="nota">No se pudo guardar el plan en este navegador. Los cambios se mantienen durante la sesión.</p>}<Routes><Route path="/" element={<Catalogo registros={plan} hoy={fechaLocal()} catalogo={catalogo} plan={deHoy} agregar={agregar} />} /><Route path="/entrenamiento/:id" element={<Detalle sesiones={plan} actualizar={actualizar} catalogo={catalogo} plan={deHoy} agregar={agregar} />} /><Route path="/plan" element={<Plan plan={plan} catalogo={catalogo} actualizar={actualizar} />} /><Route path="*" element={<div className="estado"><h1>Página no encontrada</h1><Link to="/">Volver al catálogo</Link></div>} /></Routes></main>
    <footer className="pie contenedor"><span><strong>ritmo.</strong> · Tu entrenamiento, tu progreso.</span><span>Datos simulados</span><a href="./creditos.html">Créditos y licencias</a></footer></div>;
}
