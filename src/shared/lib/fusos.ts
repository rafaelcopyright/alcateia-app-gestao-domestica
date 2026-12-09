export function normalizarFuso(valor: string): string {
  const fuso = valor.trim()
  if (!fuso || /^(posix\/|right\/|Factory$)/.test(fuso)) throw new Error('entrada_invalida')
  try { return new Intl.DateTimeFormat('pt-BR', { timeZone: fuso }).resolvedOptions().timeZone }
  catch { throw new Error('entrada_invalida') }
}
