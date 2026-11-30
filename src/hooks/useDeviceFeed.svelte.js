import { obtenerFeedDispositivo } from '../api/deviceFeed.api.js'
import { subscribeDeviceFeed } from '../services/echo.js'
import { mensajeDeError } from '../errores.js'

/**
 * Hook para gestionar las publicaciones de un dispositivo en tiempo real con Laravel Reverb.
 * 
 * @param {string|Function} getUid - UID del dispositivo o función getter para obtenerlo reactivamente.
 */
export function useDeviceFeed(getUid) {
  let publicaciones = $state([])
  let cargando = $state(false)
  let error = $state('')
  let conectado = $state(false)

  let timerDebounce = null
  let subscription = null
  let peticionEnCurso = false

  const resolveUid = () => {
    return typeof getUid === 'function' ? getUid() : getUid
  }

  /**
   * Ejecuta el GET del feed con control de peticiones simultáneas.
   */
  async function cargarFeed() {
    const currentUid = resolveUid()
    if (!currentUid) return

    if (peticionEnCurso) return
    peticionEnCurso = true
    cargando = true
    error = ''

    try {
      const data = await obtenerFeedDispositivo(currentUid)
      publicaciones = Array.isArray(data) ? data : (data?.publicaciones || data?.items || [])

    } catch (e) {
      error = mensajeDeError(e)
    } finally {
      cargando = false
      peticionEnCurso = false
    }
  }

  /**
   * Ejecuta carga con debounce para evitar múltiples llamadas ante ráfagas de eventos.
   */
  function sincronizarConDebounce(delay = 400) {
    if (timerDebounce) {
      clearTimeout(timerDebounce)
    }
    timerDebounce = setTimeout(() => {
      cargarFeed()
    }, delay)
  }

  /**
   * Conecta WebSocket y carga feed inicial.
   */
  function conectar() {
    desconectar()

    const currentUid = resolveUid()
    if (!currentUid) return

    // Carga inicial
    cargarFeed()

    // Suscripción WebSocket a Reverb
    subscription = subscribeDeviceFeed(
      currentUid,
      () => {
        // Evento .publication.updated recibido -> re-sincronizar
        sincronizarConDebounce(400)
      },
      () => {
        // Reconexión establecida -> sincronizar nuevamente feed
        sincronizarConDebounce(400)
      }
    )

    conectado = true
  }

  /**
   * Limpia conexiones y listeners.
   */
  function desconectar() {
    if (timerDebounce) {
      clearTimeout(timerDebounce)
      timerDebounce = null
    }
    if (subscription) {
      subscription.unsubscribe()
      subscription = null
    }
    conectado = false
  }

  return {
    get publicaciones() {
      return publicaciones
    },
    get cargando() {
      return cargando
    },
    get error() {
      return error
    },
    get conectado() {
      return conectado
    },
    cargarFeed,
    conectar,
    desconectar
  }
}
