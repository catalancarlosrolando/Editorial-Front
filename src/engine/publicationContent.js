const DEFAULT_BACKGROUND_COLOR = '#111827'
const DEFAULT_FONT_COLOR = '#ffffff'

function colorHexValido(valor) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(valor ?? '').trim())
}

function colorNormalizado(valor, fallback) {
  const limpio = String(valor ?? '').trim()
  return colorHexValido(limpio) ? limpio : fallback
}

function contenidoRaw(valor) {
  if (valor && typeof valor === 'object' && !Array.isArray(valor)) return valor
  if (typeof valor !== 'string') return { text: '' }

  const texto = valor
  const recortado = texto.trim()
  if (!(recortado.startsWith('{') && recortado.endsWith('}'))) return { text: texto }

  try {
    const parseado = JSON.parse(recortado)
    if (parseado && typeof parseado === 'object' && !Array.isArray(parseado)) return parseado
  } catch {
    // Si no viene JSON válido, se toma como texto plano legado.
  }
  return { text: texto }
}

export function leerContenidoPublicacion(publication) {
  const raw = contenidoRaw(publication?.content)
  const text = typeof raw.text === 'string' ? raw.text : ''
  return {
    text,
    backgroundColor: colorNormalizado(raw.backgroundColor, DEFAULT_BACKGROUND_COLOR),
    fontColor: colorNormalizado(raw.fontColor, DEFAULT_FONT_COLOR)
  }
}

export function firmaContenidoPublicacion(publication) {
  const contenido = leerContenidoPublicacion(publication)
  return `${contenido.text}::${contenido.backgroundColor}::${contenido.fontColor}`
}
