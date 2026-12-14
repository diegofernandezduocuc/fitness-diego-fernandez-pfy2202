import { useCallback, useEffect, useRef, useState } from 'react';
import { CLAVE_PLAN, CLAVE_SALIDA, guardarPlan, guardarSalida, leerPlan } from './plan.js';

function conPlan(accion) {
  return navigator.locks ? navigator.locks.request(CLAVE_PLAN, accion) : accion();
}

// Si falla una escritura, conservar solo las sesiones cambiadas en esta pestaña.
function combinar(pendientes) {
  const datos = new Map(leerPlan().map(s => [s.sesionId, s]));
  pendientes.forEach((sesion, id) => sesion ? datos.set(id, sesion) : datos.delete(id));
  return [...datos.values()];
}

export function usePlan() {
  const [plan, setPlan] = useState(() => leerPlan());
  const [guardado, setGuardado] = useState(true);
  const cambios = useRef(new Map());

  useEffect(() => {
    function recibir(evento) {
      if (evento.key === CLAVE_PLAN || evento.key === null || evento.key.startsWith(CLAVE_SALIDA)) setPlan(combinar(cambios.current));
    }
    window.addEventListener('storage', recibir);
    conPlan(() => {
      const datos = leerPlan();
      if (datos.some(s => String(s.sesionId).startsWith('original-')) && !localStorage.getItem(CLAVE_PLAN)) {
        setGuardado(guardarPlan(datos));
      }
      setPlan(datos);
    });
    return () => window.removeEventListener('storage', recibir);
  }, []);

  const actualizar = useCallback((aplicar, salida = false) => {
    function aplicarCambio() {
      const pendientes = cambios.current;
      const base = combinar(pendientes);
      const siguiente = aplicar(base);
      if (siguiente === base) { setPlan(base); return false; }
      const ok = salida ? guardarSalida(siguiente.find(s => !base.includes(s))) : guardarPlan(siguiente, base);
      if (ok) {
        if (!salida) pendientes.clear();
      }
      else {
        for (const s of base) if (!siguiente.includes(s)) pendientes.set(s.sesionId, null);
        for (const s of siguiente) if (!base.includes(s)) pendientes.set(s.sesionId, s);
      }
      setGuardado(ok);
      setPlan(siguiente);
      return siguiente.length - base.length;
    }
    // pagehide no permite esperar una adquisición asíncrona antes de cerrar.
    return salida ? aplicarCambio() : conPlan(aplicarCambio);
  }, []);
  return { plan, guardado, actualizar };
}
