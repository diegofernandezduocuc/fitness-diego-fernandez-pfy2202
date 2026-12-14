import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { worker } from './mocks/browser.js';
import './styles.css';

const root = createRoot(document.getElementById('root'));

async function iniciar() {
  root.render(<main className="contenedor estado" role="status">Preparando los entrenamientos…</main>);
  try {
    await worker.start({ serviceWorker: { url: new URL('mockServiceWorker.js', document.baseURI).href }, onUnhandledRequest: 'bypass' });
    root.render(<HashRouter><App /></HashRouter>);
  } catch {
    root.render(<main className="contenedor estado"><h1>No pudimos iniciar los servicios simulados.</h1><p>Abre la aplicación desde localhost o HTTPS y vuelve a cargar la página.</p><button className="boton secundario" onClick={() => window.location.reload()}>Reintentar</button></main>);
  }
}

iniciar();
