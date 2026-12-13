import { sesion, cerrarSesion, tieneRol } from '../sesion.svelte.js'
import { navigate } from '../router.js'
import * as publicacionesApi from '../api/publicaciones.api.js'
import * as moderacionApi from '../api/moderacion.api.js'
import * as usuariosApi from '../api/usuarios.api.js'
import * as dispositivosApi from '../api/dispositivos.api.js'

export function useInicio() {
  let cargando = $state(false)
  let error = $state('')

  // Métricas compartidas / por rol
  let totalPublicaciones = $state(0)
  let publicadas = $state(0)
  let pendientes = $state(0)
  let rechazadasOBorradores = $state(0)
  let ultimaPublicacion = $state(null)

  // Métricas de admin
  let totalUsuarios = $state(0)
  let totalDispositivos = $state(0)

  // Cola de moderador (últimas 5 pendientes)
  let pendientesModeracion = $state([])

  function manejarError(err) {
    if (err?.message === 'SESION_INVALIDA') {
      cerrarSesion()
      navigate('/login')
      return true
    }
    return false
  }

  async function cargar() {
    const token = sesion.token
    if (!token) return

    cargando = true
    error = ''

    const esAdmin = tieneRol('admin')
    const esModerador = tieneRol('moderador')

    try {
      if (esAdmin) {
        const [
          resTotal,
          resPub,
          resPend,
          resDraft,
          resUsers,
          resDevices
        ] = await Promise.allSettled([
          publicacionesApi.listar(token, 1, {}),
          publicacionesApi.listar(token, 1, { status: 'published' }),
          publicacionesApi.listar(token, 1, { status: 'pending_review' }),
          publicacionesApi.listar(token, 1, { status: 'draft' }),
          usuariosApi.listar(token, 1, {}),
          dispositivosApi.listar(token, 1)
        ])

        for (const r of [resTotal, resPub, resPend, resDraft, resUsers, resDevices]) {
          if (r.status === 'rejected' && manejarError(r.reason)) return
        }

        if (resTotal.status === 'fulfilled') totalPublicaciones = resTotal.value.total
        if (resPub.status === 'fulfilled') publicadas = resPub.value.total
        if (resPend.status === 'fulfilled') pendientes = resPend.value.total
        if (resDraft.status === 'fulfilled') rechazadasOBorradores = resDraft.value.total
        if (resUsers.status === 'fulfilled') totalUsuarios = resUsers.value.total
        if (resDevices.status === 'fulfilled') totalDispositivos = resDevices.value.total ?? 0
      } else if (esModerador) {
        const [resMod, resPub, resDraft] = await Promise.allSettled([
          moderacionApi.listar(token, 1),
          publicacionesApi.listar(token, 1, { per_page: 1, status: 'published' }),
          publicacionesApi.listar(token, 1, { per_page: 1, status: 'draft' })
        ])

        for (const r of [resMod, resPub, resDraft]) {
          if (r.status === 'rejected' && manejarError(r.reason)) return
        }

        if (resMod.status === 'fulfilled') {
          pendientes = resMod.value.total
          pendientesModeracion = resMod.value.items.slice(0, 5)
        }
        if (resPub.status === 'fulfilled') publicadas = resPub.value.total
        if (resDraft.status === 'fulfilled') rechazadasOBorradores = resDraft.value.total
      } else {
        const [resUltima, resPub, resPend, resDraft] = await Promise.allSettled([
          publicacionesApi.listar(token, 1, {
            sort_by: 'created_at',
            sort_order: 'desc'
          }),
          publicacionesApi.listar(token, 1, { status: 'published' }),
          publicacionesApi.listar(token, 1, { status: 'pending_review' }),
          publicacionesApi.listar(token, 1, { status: 'draft' })
        ])

        for (const r of [resUltima, resPub, resPend, resDraft]) {
          if (r.status === 'rejected' && manejarError(r.reason)) return
        }

        if (resUltima.status === 'fulfilled') {
          totalPublicaciones = resUltima.value.total
          ultimaPublicacion = resUltima.value.items[0] ?? null
        }
        if (resPub.status === 'fulfilled') publicadas = resPub.value.total
        if (resPend.status === 'fulfilled') pendientes = resPend.value.total
        if (resDraft.status === 'fulfilled') rechazadasOBorradores = resDraft.value.total
      }
    } catch (err) {
      if (!manejarError(err)) {
        error = 'No se pudieron cargar algunas métricas del panel.'
      }
    } finally {
      cargando = false
    }
  }

  return {
    get cargando() { return cargando },
    get error() { return error },
    get totalPublicaciones() { return totalPublicaciones },
    get publicadas() { return publicadas },
    get pendientes() { return pendientes },
    get rechazadasOBorradores() { return rechazadasOBorradores },
    get ultimaPublicacion() { return ultimaPublicacion },
    get totalUsuarios() { return totalUsuarios },
    get totalDispositivos() { return totalDispositivos },
    get pendientesModeracion() { return pendientesModeracion },
    cargar
  }
}
