import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { PatientProfileProvider } from './context/PatientProfileContext.jsx'
import { installaBloccoWheelNumerico } from './lib/bloccoWheelNumerico.js'
import { installazione } from './lib/installazione.js'

installaBloccoWheelNumerico()
installazione.ascolta(window)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PatientProfileProvider>
      <App />
    </PatientProfileProvider>
  </StrictMode>,
)
