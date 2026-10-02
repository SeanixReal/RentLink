import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/glass.css'
import './styles/ui.css'
import './styles/shell.css'
import './styles/panes.css'
import './styles/pages.css'
import './styles/modes.css'
import './styles/print.css'
import App from './App'
import { initGlassPointer } from './ui/glassPointer'

initGlassPointer()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
