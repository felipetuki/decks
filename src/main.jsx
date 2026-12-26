import { render } from 'preact';
import '@fontsource/league-gothic/latin-400.css';
import '@fontsource/league-gothic/latin-ext-400.css';
import '@fontsource/sometype-mono/latin-400.css';
import '@fontsource/sometype-mono/latin-700.css';
import './estilo.css';
import { App } from './App.jsx';

render(<App />, document.getElementById('app'));

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
  // pede ao navegador para não apagar os decks quando faltar espaço
  navigator.storage?.persist?.().catch(() => {});
}
