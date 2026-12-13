import { leerContenidoPublicacion } from './publicationContent.js'

export function mediaUrl(path) {
  if (!path) return ''
  
  if (/^https?:\/\//i.test(path) || /^data:/i.test(path)) return path
  
  if (typeof window !== 'undefined' && /^\//.test(path)) 
    return `${window.location.origin}${path}`

  const apiUrl = typeof window !== 'undefined'
    ? 'http://localhost:8080/api'
    : '/api'
  
    const backendOrigin = apiUrl.replace(/\/api$/, '')
  return `${backendOrigin}/storage/${String(path).replace(/^\/+/, '')}`
}

export function attachmentKind(attachment) {
  const mime = String(attachment?.mime_type ?? '').toLowerCase()
  const path = String(attachment?.path ?? '').toLowerCase()

  if (mime.startsWith('video/') || /\.(mp4|mov|avi|webm)$/.test(path)) return 'video'
  if (mime.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp)$/.test(path)) return 'image'
  return 'other'
}

export function resolvePublicationRenderer(publication) {
  const { text } = leerContenidoPublicacion(publication)
  const textoNormalizado = String(text ?? publication?.name ?? '').trim()
  
  const attachments = Array.isArray(publication?.attachments) ? publication.attachments : []
  
  const media = attachments.find((attachment) => attachmentKind(attachment) === 'video')
    ?? attachments.find((attachment) => attachmentKind(attachment) === 'image')
  
    const kind = attachmentKind(media)

  if (textoNormalizado && kind === 'image') return 'text-image'
  if (textoNormalizado && kind === 'video') return 'text-video'
  if (kind === 'image') return 'image'
  if (kind === 'video') return 'video'
  return 'text'
}

export function publicationMedia(publication) {
  const attachments = Array.isArray(publication?.attachments) ? publication.attachments : []
  const preferred = resolvePublicationRenderer(publication)
  const kind = preferred === 'text-video' || preferred === 'video'
    ? 'video'
    : 'image'
  const attachment = attachments.find((item) => attachmentKind(item) === kind)
  return attachment ? mediaUrl(attachment.path) : ''
}
