import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

window.Pusher = Pusher

let echoInstance = null

/**
 * Obtiene instancia singleton de Laravel Echo para Reverb.
 */
export function getDeviceEcho() {
  if (echoInstance) {
    return echoInstance
  }

  const appKey = import.meta.env.VITE_REVERB_APP_KEY || 'whqdekxmauwyxyzgufvq'
  const wsHost = import.meta.env.VITE_REVERB_HOST || window.location.hostname
  const wsPort = import.meta.env.VITE_REVERB_PORT ? Number(import.meta.env.VITE_REVERB_PORT) : 8081
  const forceTLS = import.meta.env.VITE_REVERB_SCHEME === 'https'

  echoInstance = new Echo({
    broadcaster: 'reverb',
    key: appKey,
    wsHost: wsHost,
    wsPort: wsPort,
    wssPort: wsPort,
    forceTLS: forceTLS,
    enabledTransports: ['ws', 'wss']
  })

  return echoInstance
}

/**
 * Suscribe un dispositivo por su UID para escuchar actualizaciones en tiempo real.
 * 
 * @param {string} uid - Identificador único del dispositivo.
 * @param {Function} onUpdate - Callback disparado al recibir '.publication.updated'.
 * @param {Function} [onReconnect] - Callback opcional disparado al reconectar.
 * @returns {{ echo: Echo, channel: any, unsubscribe: Function }}
 */
export function subscribeDeviceFeed(uid, onUpdate, onReconnect) {
  if (!uid) {
    throw new Error('UID de dispositivo requerido para suscribir WebSocket')
  }

  const echo = getDeviceEcho()
  const channelName = `devices.${uid}`
  const channel = echo.channel(channelName)

  // Escuchar el evento de broadcast con prefijo punto
  channel.listen('.publication.updated', (event) => {
    if (typeof onUpdate === 'function') {
      onUpdate(event)
    }
  })

  // Escuchar reconexión del socket subyacente para re-sincronizar feed
  let onConnectedHandler = null
  if (typeof onReconnect === 'function' && echo.connector?.pusher?.connection) {
    onConnectedHandler = () => {
      onReconnect()
    }
    echo.connector.pusher.connection.bind('connected', onConnectedHandler)
  }

  function unsubscribe() {
    if (onConnectedHandler && echo.connector?.pusher?.connection) {
      echo.connector.pusher.connection.unbind('connected', onConnectedHandler)
    }
    const pusherState = echo.connector?.pusher?.connection?.state
    if (pusherState && pusherState !== 'closed' && pusherState !== 'closing') {
      try {
        echo.leaveChannel(channelName)
      } catch (_) {}
    }
  }

  return {
    echo,
    channel,
    unsubscribe
  }
}
