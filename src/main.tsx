import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './index.css'

const elementoRaiz = document.getElementById('root')

if (!elementoRaiz) {
  throw new Error('O elemento raiz da aplicação não foi encontrado.')
}

createRoot(elementoRaiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
