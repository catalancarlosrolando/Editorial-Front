import { BASE_URL } from '../config.js'

/**
 * Obtiene el feed público de publicaciones de un dispositivo por su UID.
 * Endpoint público: GET /api/device/feed/{uid}
 * No requiere autenticación.
 * 
 * @param {string} uid
 * @returns {Promise<any>}
 */
export async function obtenerFeedDispositivo(uid) {
  if (!uid) {
    throw new Error('UID de dispositivo requerido')
  }

  const res = await fetch(`${BASE_URL}/device/feed/${encodeURIComponent(uid)}`, {
    headers: {
      'Accept': 'application/json'
    }
  })

  if (!res.ok) {
    throw new Error('HTTP ' + res.status)
  }

  const cuerpo = await res.json()
  return cuerpo.data ?? cuerpo
}
