import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

const q = new URLSearchParams(window.location.search)
const mode = q.get('mode')
if (mode === 'paper') document.documentElement.setAttribute('data-mode', 'paper')
else if (!mode && localStorage.getItem('mode') === 'paper') document.documentElement.setAttribute('data-mode', 'paper')
if (q.get('motion') === 'off') document.documentElement.setAttribute('data-motion', 'off')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
