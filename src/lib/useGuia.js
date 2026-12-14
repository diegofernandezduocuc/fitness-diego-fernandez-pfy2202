import { useCallback, useEffect, useRef, useState } from 'react';
import { avanzarPorFecha, inicio } from './secuencia.js';
import { registrarAvance } from './registro.js';
import { cambiarEstado } from './plan.js';

export function useGuia(sesion, etapas, calorias, actualizar) {
  const [visible, mostrar] = useState(null);
  const [mensaje, avisar] = useState('');
  const motor = useRef(null);
  const montado = useRef(true);
  const id = sesion.sesionId;

  // Cada guardado se aplica al plan fresco y solo a la versión que se leyó.
  const escribir = useCallback((g, version, salida = false) => {
    return actualizar(plan => {
      const s = plan.find(item => item.sesionId === id);
      if (!s || (s.version || 0) !== version) return plan;
      if (!g) return cambiarEstado(plan, id, 'pendiente');
      const nueva = registrarAvance(s, g, calorias, etapas);
      return plan.map(item => item === s ? { ...nueva, version: version + 1 } : item);
    }, salida);
  }, [actualizar, calorias, etapas, id]);

  const liberar = useCallback(() => {
    const m = motor.current;
    if (!m) return;
    clearInterval(m.intervalo);
    motor.current = null;
    m.soltar();
    mostrar(null);
  }, []);

  const paso = useCallback((accion = '', salida = false) => {
    const m = motor.current;
    if (!m) return;
    const ahora = Date.now();
    const previo = m.guia;
    const g = avanzarPorFecha(previo, etapas, m.marca, ahora, accion === 'serie');
    m.marca = ahora;
    if (g.estado !== 'Completado' && accion && accion !== 'serie') g.estado = accion;
    m.guia = g;
    mostrar(g);
    if (!accion && g.indice === previo.indice && ahora - m.ultimo < 10000) return;
    m.ultimo = ahora;
    const resultado = escribir(g, m.version++, salida);
    if (g.estado !== 'En curso') liberar();
    Promise.resolve(resultado).then(ok => {
      if (ok === false && motor.current === m) liberar();
    });
  }, [escribir, etapas, liberar]);

  useEffect(() => {
    montado.current = true;
    const salir = () => paso('En pausa', true);
    window.addEventListener('pagehide', salir);
    return () => {
      montado.current = false;
      window.removeEventListener('pagehide', salir);
      paso('En pausa');
    };
  }, [paso]);

  function iniciar() {
    if (motor.current || sesion.completado) return;
    avisar('');
    function ejecutar(lock) {
      if (!montado.current) return;
      if (!lock) {
        avisar('Esta sesión se está realizando en otra pestaña.');
        return;
      }
      // Mantener el bloqueo exclusivo hasta pausar, terminar o salir.
      return new Promise(soltar => {
        const ahora = Date.now();
        const guia = { ...(sesion.guia || inicio), estado: 'En curso' };
        motor.current = { guia, soltar, marca: ahora, ultimo: ahora, version: sesion.version || 0 };
        motor.current.intervalo = setInterval(() => paso(), 250);
        mostrar(guia);
        Promise.resolve(escribir(guia, motor.current.version++)).then(ok => {
          if (ok === false) liberar();
        });
      });
    }
    if (navigator.locks) navigator.locks.request('ritmo-guia-' + id, { ifAvailable: true }, ejecutar);
    else ejecutar(true);
  }

  function registrar(estado) {
    if (motor.current) paso(estado);
    else if (sesion.guia && sesion.guia.estado !== estado) {
      escribir({ ...sesion.guia, estado }, sesion.version || 0);
    }
  }

  function reiniciar() {
    if (!window.confirm('¿Reiniciar esta sesión? Se eliminará el progreso registrado.')) return;
    const version = motor.current?.version ?? sesion.version ?? 0;
    liberar();
    escribir(null, version);
    avisar('');
  }

  return { guia: visible || sesion.guia || inicio, activa: !!visible, mensaje, iniciar, registrar, reiniciar };
}
