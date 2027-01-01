const chave = 'alcateia-convite'
const validade = 24 * 60 * 60 * 1000
let temporario = ''

export function extrairCodigo(valor: string): string {
  const texto = valor.trim()
  if (!texto.includes('://')) return texto.toUpperCase()
  if (!URL.canParse(texto)) return ''
  const url = new URL(texto)
  if (url.origin !== location.origin || url.pathname !== '/convite') return ''
  return new URLSearchParams(url.hash.slice(1)).get('codigo')?.trim().toUpperCase() ?? ''
}

function guardar(codigo: string, usuario?: string) {
  temporario = codigo
  try {
    const destino = usuario ? localStorage : sessionStorage
    destino.setItem(chave, JSON.stringify({ codigo, usuario, ate: Date.now() + validade }))
    if (usuario) sessionStorage.removeItem(chave)
  } catch { /* Navegação privada pode permitir apenas a cópia em memória. */ }
}

export function capturarConvite() {
  if (location.pathname !== '/convite' || !location.hash.startsWith('#codigo=')) return
  const codigo = extrairCodigo(location.href)
  history.replaceState(history.state, '', location.pathname + location.search)
  if (/^[A-Z0-9-]{10,30}$/.test(codigo)) guardar(codigo)
}

function ler(destino: Storage, usuario?: string): string {
  const registro: unknown = JSON.parse(destino.getItem(chave) ?? 'null')
  if (!registro || typeof registro !== 'object' || !('ate' in registro) || typeof registro.ate !== 'number' || registro.ate <= Date.now()) {
    destino.removeItem(chave)
    return ''
  }
  if (('usuario' in registro ? registro.usuario : undefined) !== usuario) return ''
  return 'codigo' in registro && typeof registro.codigo === 'string' ? registro.codigo : ''
}

export function convitePendente(usuario?: string) {
  try { return ler(sessionStorage) || (usuario && ler(localStorage, usuario)) || '' }
  catch { return temporario }
}

export function vincularConvite(usuario: string) {
  const codigo = convitePendente()
  if (codigo) guardar(codigo, usuario)
}

export function limparConvite() {
  temporario = ''
  try {
    sessionStorage.removeItem(chave)
    localStorage.removeItem(chave)
  } catch { /* Sem armazenamento, a cópia em memória já foi descartada. */ }
}
