import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './index.css'

import { capturarConvite } from './features/alcateia/convite-pendente'

capturarConvite()
const elementoRaiz = document.getElementById('root')

if (!elementoRaiz) {
  throw new Error('O elemento raiz da aplicação não foi encontrado.')
}

createRoot(elementoRaiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
