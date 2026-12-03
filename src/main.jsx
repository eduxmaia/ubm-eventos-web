import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'   // NOVO: o provedor de rotas
import { SessaoProvider } from './contexto/SessaoContext' // NOVO (Aula 12)
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode> {/* StrictMode: ativa checagens extras em desenvolvimento */}
    <BrowserRouter>        {/* ouve a URL e a compartilha com tudo dentro dele */}
      {/* NOVO (Aula 12): a sessão envolve o App inteiro — toda página e todo
          componente lá dentro podem perguntar "quem está logado?" */}
      <SessaoProvider>
        <App />
      </SessaoProvider>
    </BrowserRouter>
  </StrictMode>,
)
