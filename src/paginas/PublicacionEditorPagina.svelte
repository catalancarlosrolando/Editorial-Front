<script>
  import { fade } from 'svelte/transition'
  import { navigate } from '../router.js'
  import { sesion, tienePermiso, cerrarSesion } from '../sesion.svelte.js'
  import { navegacion } from '../navegacion.svelte.js'
  import { usePublicaciones } from '../hooks/usePublicaciones.svelte.js'
  import { detalle as detalleApi } from '../api/publicaciones.api.js'
  import { mensajeDeError } from '../errores.js'
  import Spinner from '../componentes/comunes/Spinner.svelte'
  import MensajeError from '../componentes/comunes/MensajeError.svelte'
  import Boton from '../componentes/comunes/Boton.svelte'
  import PublicacionForm from '../componentes/publicaciones/PublicacionForm.svelte'
  import { TIPOS_POST } from '../componentes/publicaciones/estados-publicacion.js'

  let { id: idProp = '' } = $props()

  const publicaciones = usePublicaciones()
  const puedeVer = $derived(sesion.token && tienePermiso('editar-contenido'))

  // sv-router pasa params como prop (id), pero también se soporta lectura
  // por URL para entornos donde la navegación pase por hash/query.
  let idEdicion = $state('')
  let editando = $state(null)
  let cargandoEdicion = $state(false)
  let errorEdicion = $state('')
  let cargaHecha = $state('')

  const esEdicion = $derived(idEdicion !== '')

  function resolverIdEdicion() {
    const pathMatch = window.location.pathname.match(/\/publicaciones\/([^/]+)\/editar/)
    const hashMatch = window.location.hash.match(/\/publicaciones\/([^/?]+)\/editar/)
    idEdicion =
      idProp ||
      (pathMatch ? decodeURIComponent(pathMatch[1]) : '') ||
      (hashMatch ? decodeURIComponent(hashMatch[1]) : '')
  }

  resolverIdEdicion()

  $effect(() => {
    if (!sesion.token) {
      navigate('/login')
      return
    }
    navegacion.seccion = '/publicaciones'
    if (!puedeVer) return

    const marca = esEdicion ? `edit:${idEdicion}` : 'new'
    if (cargaHecha === marca) return
    cargaHecha = marca
    prepararFormulario()
  })

  async function prepararFormulario() {
    publicaciones.quitarMensaje()
    publicaciones.limpiarErroresFormulario()
    errorEdicion = ''
    editando = null
    if (esEdicion) {
      await cargarEdicion(idEdicion)
      return
    }
    publicaciones.cargarCanales()
    publicaciones.cargarMedios([])
  }

  async function cargarEdicion(id) {
    cargandoEdicion = true
    try {
      const post = await detalleApi(sesion.token, id)
      editando = post
      await publicaciones.cargarCanales()
      await publicaciones.cargarMedios((post.channels ?? []).map((c) => c.id))
    } catch (e) {
      if (e.message === 'SESION_INVALIDA') {
        cerrarSesion()
        navigate('/login')
        return
      }
      errorEdicion = mensajeDeError(e)
    } finally {
      cargandoEdicion = false
    }
  }

  async function guardar(datos, adjuntos) {
    const guardado = await publicaciones.guardar(editando, datos, adjuntos)
    if (guardado) navigate('/publicaciones')
  }

  function canalesCambian(ids) {
    publicaciones.cargarMedios(ids)
  }

  function volver() {
    navigate('/publicaciones')
  }

  function reintentar() {
    if (esEdicion) cargarEdicion(idEdicion)
    else prepararFormulario()
  }
</script>

<svelte:head>
  <title>{esEdicion ? 'Editar publicación' : 'Nueva publicación'} · Editorial Admin</title>
</svelte:head>

<div class="pagina">
  {#if !sesion.token}
    <!-- sin sesión: el $effect ya redirigió al login -->
  {:else if !puedeVer}
    <div class="cabecera">
      <h1>{esEdicion ? 'Editar publicación' : 'Nueva publicación'}</h1>
    </div>
    <div class="panel-error" role="alert">
      <p>⚠️ No tenés permiso para gestionar publicaciones (se requiere el permiso «editar-contenido»).</p>
      <Boton variante="neutra" onclick={() => navigate('/inicio')}>Ir al inicio</Boton>
    </div>
  {:else}
    <div class="cabecera">
      <h1>{esEdicion ? 'Editar publicación' : 'Nueva publicación'}</h1>
      <Boton variante="neutra" onclick={volver}>Volver al listado</Boton>
    </div>

    {#if publicaciones.mensaje}
      <p class="aviso" role="status" transition:fade>{publicaciones.mensaje}</p>
    {/if}

    {#if publicaciones.errorOperacion}
      <p class="aviso-error" role="alert" transition:fade>{publicaciones.errorOperacion}</p>
    {/if}

    {#if cargandoEdicion}
      <div class="centrado">
        <Spinner />
      </div>
    {:else if errorEdicion}
      <MensajeError mensaje={errorEdicion} onReintentar={reintentar} />
    {:else}
      {#key editando?.id ?? 'nueva'}
        <PublicacionForm
          inicial={editando}
          tipos={TIPOS_POST}
          canales={publicaciones.canalesUsuario}
          medios={publicaciones.mediasDisponibles}
          adjuntosExistentes={editando?.attachments ?? []}
          cargandoCanales={publicaciones.cargandoCanales}
          cargandoMedios={publicaciones.cargandoMedios}
          errorCanales={publicaciones.errorCanales}
          errorMedios={publicaciones.errorMedios}
          errores={publicaciones.erroresFormulario}
          error={publicaciones.errorFormulario}
          guardando={publicaciones.guardando}
          onGuardar={guardar}
          onCancelar={volver}
          onCanalesCambian={canalesCambian}
        />
      {/key}
    {/if}
  {/if}
</div>

<style>
  .panel-error {
    background: #fef2f2; /* danger-50 */
    border: 1px solid #fecaca; /* danger-200 */
    border-radius: var(--radio-panel);
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    color: #b91c1c; /* danger-700 */
    font-size: 0.875rem;
  }

  .aviso {
    background: #f0fdf4; /* success-50 */
    border: 1px solid #bbf7d0; /* success-200 */
    color: var(--color-exito-texto);
    border-radius: var(--radio-panel);
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }

  .aviso-error {
    background: #fef2f2; /* danger-50 */
    border: 1px solid #fecaca; /* danger-200 */
    color: #b91c1c; /* danger-700 */
    border-radius: var(--radio-panel);
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }
</style>
