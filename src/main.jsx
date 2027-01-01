import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { sanitizeProfileStorage } from './utils/profiles.js'

// Remove legacy plaintext credentials before rendering or loading app content.
sanitizeProfileStorage(localStorage)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
