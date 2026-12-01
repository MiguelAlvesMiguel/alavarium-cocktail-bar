import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/playfair-display/wght-italic.css'
import '@fontsource-variable/instrument-sans'
import './index.css'
import App from './App'
import { I18n } from './i18n'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18n>
      <App />
    </I18n>
  </StrictMode>,
)
