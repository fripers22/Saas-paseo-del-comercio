import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Log para verificar que el CSS se está cargando
console.log('🎨 CSS cargado - Versión actualizada');

// Verificar encoding UTF-8
const metaCharset = document.querySelector('meta[charset]');
if (metaCharset && metaCharset.getAttribute('charset') !== 'UTF-8') {
  metaCharset.setAttribute('charset', 'UTF-8');
  console.log('Charset corregido a UTF-8');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)