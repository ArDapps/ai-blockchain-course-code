import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Copilot from './Copilot.tsx'
import Passport from './Passport.tsx'

const pages: Record<string, ReactNode> = {
  '/copilot': <Copilot />,
  '/passport': <Passport />,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {pages[location.pathname] ?? <App />}
  </StrictMode>,
)
