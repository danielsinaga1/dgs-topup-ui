import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './scss/topup-theme.scss'

import App from './App.tsx'
import { SidebarContextProvider } from './store/sidebarContext.tsx'
import { LangContextProvider } from './store/langContext.tsx'
import { ThemeContextProvider } from './store/themeContext.tsx'
import { LoginProvider } from './store/loginContext.tsx'
import { NotificationsProvider } from './store/notificationsContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LoginProvider>
      <SidebarContextProvider>
        <LangContextProvider>
          <ThemeContextProvider>
            <NotificationsProvider>
              <App />
            </NotificationsProvider>
          </ThemeContextProvider>
        </LangContextProvider>
      </SidebarContextProvider>
    </LoginProvider>
  </StrictMode>,
)