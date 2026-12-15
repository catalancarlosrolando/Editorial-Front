import {
  listarHistorial,
  compararHistorial,
  restaurarHistorial,
  exportarHistorialCsv
} from '../api/publicaciones.api.js'
import { sesion, cerrarSesion } from '../sesion.svelte.js'
import { navigate } from '../router.js'
import { mensajeDeError } from '../errores.js'

export function useHistorialPublicacion() {
  let post = $state(null)
  let items = $state([])
  let paginaActual = $state(1)
  let ultimaPagina = $state(1)
  let total = $state(0)
  let cargando = $state(false)
  let error = $state('')
  let filtros = $state({ action: '', date_from: '', date_to: '' })

  let comparacion = $state(null)
  let comparando = $state(false)
  let errorComparacion = $state('')

  let restaurando = $state(false)
  let errorRestauracion = $state('')

  let exportando = $state(false)
  let errorExportacion = $state('')

  let pedido = 0

  function manejarSesion(e) {
    if (e.message !== 'SESION_INVALIDA') return false
    cerrarSesion()
    navigate('/login')
    return true
  }

  async function cargar(postObjetivo, pagina = 1, nuevosFiltros = filtros) {
    if (!postObjetivo) return
    post = postObjetivo
    filtros = { ...nuevosFiltros }
    const actual = ++pedido
    cargando = true
    error = ''
    try {
      const res = await listarHistorial(sesion.token, postObjetivo.id, pagina, filtros)
      if (actual !== pedido) return
      items = res.items
      paginaActual = res.paginaActual
      ultimaPagina = res.ultimaPagina
      total = res.total
    } catch (e) {
      if (actual !== pedido || manejarSesion(e)) return
      error = e.message?.startsWith('HTTP ') ? mensajeDeError(e) : e.message
    } finally {
      if (actual === pedido) cargando = false
    }
  }

  async function comparar(versionA, versionB) {
    if (!post || !versionA || !versionB) return
    comparando = true
    errorComparacion = ''
    comparacion = null
    try {
      const res = await compararHistorial(sesion.token, post.id, versionA, versionB)
      if (res.error) {
        errorComparacion = res.error
      } else {
        comparacion = res.datos
      }
    } catch (e) {
      if (manejarSesion(e)) return
      errorComparacion = mensajeDeError(e)
    } finally {
      comparando = false
    }
  }

  function limpiarComparacion() {
    comparacion = null
    errorComparacion = ''
  }

  async function restaurar(historyId, confirm = false) {
    if (!post || !historyId) return null
    restaurando = true
    errorRestauracion = ''
    try {
      const res = await restaurarHistorial(sesion.token, post.id, historyId, confirm)
      if (res.error) {
        errorRestauracion = res.error
        return null
      }
      post = res.post
      await cargar(res.post, 1, filtros)
      return res
    } catch (e) {
      if (manejarSesion(e)) return null
      errorRestauracion = mensajeDeError(e)
      return null
    } finally {
      restaurando = false
    }
  }

  async function exportarCsv() {
    if (!post) return
    exportando = true
    errorExportacion = ''
    try {
      const { blob, nombreArchivo } = await exportarHistorialCsv(sesion.token, post.id)
      const url = URL.createObjectURL(blob)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = nombreArchivo
      document.body.appendChild(enlace)
      enlace.click()
      enlace.remove()
      URL.revokeObjectURL(url)
    } catch (e) {
      if (manejarSesion(e)) return
      errorExportacion = e.message?.startsWith('HTTP ') ? mensajeDeError(e) : e.message
    } finally {
      exportando = false
    }
  }

  function limpiar() {
    post = null
    items = []
    paginaActual = 1
    ultimaPagina = 1
    total = 0
    error = ''
    comparacion = null
    errorComparacion = ''
    errorRestauracion = ''
    errorExportacion = ''
  }

  return {
    get post() { return post },
    get items() { return items },
    get paginaActual() { return paginaActual },
    get ultimaPagina() { return ultimaPagina },
    get total() { return total },
    get cargando() { return cargando },
    get error() { return error },
    get filtros() { return filtros },
    get comparacion() { return comparacion },
    get comparando() { return comparando },
    get errorComparacion() { return errorComparacion },
    get restaurando() { return restaurando },
    get errorRestauracion() { return errorRestauracion },
    get exportando() { return exportando },
    get errorExportacion() { return errorExportacion },
    cargar,
    comparar,
    limpiarComparacion,
    restaurar,
    exportarCsv,
    limpiar
  }
}
