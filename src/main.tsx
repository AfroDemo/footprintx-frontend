import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App'
import { InvestigationsProvider } from '@/context/InvestigationsProvider'
import { SettingsProvider } from '@/context/SettingsProvider'
import { ToastProvider } from '@/context/ToastProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SettingsProvider>
        <InvestigationsProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </InvestigationsProvider>
      </SettingsProvider>
    </BrowserRouter>
  </StrictMode>,
)
