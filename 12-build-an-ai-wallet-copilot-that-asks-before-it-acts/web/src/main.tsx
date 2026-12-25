import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Copilot from './Copilot.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.pathname === '/copilot' ? <Copilot /> : <App />}
  </StrictMode>,
)
