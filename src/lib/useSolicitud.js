import { useEffect, useState } from 'react';

// Cancela peticiones anteriores al cambiar de vista o reintentar.
export function useSolicitud(cargar, id) {
  const [intento, setIntento] = useState(0);
  const [estado, setEstado] = useState({ id, intento, datos: null, error: '' });
  const vigente = estado.id === id && estado.intento === intento;

  useEffect(() => {
    const controlador = new AbortController();
    cargar(id, controlador.signal).then(datos => {
      if (!controlador.signal.aborted) setEstado({ id, intento, datos, error: '' });
    }).catch(() => {
      if (!controlador.signal.aborted) setEstado({ id, intento, datos: null, error: 'No se pudo cargar la información.' });
    });
    return () => controlador.abort();
  }, [cargar, id, intento]);

  return {
    datos: vigente ? estado.datos : null,
    error: vigente ? estado.error : '',
    cargando: !vigente || (!estado.datos && !estado.error),
    reintentar: () => setIntento(valor => valor + 1),
  };
}
