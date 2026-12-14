<script>
  import Icono from '../comunes/Icono.svelte'

  // Modal con el contenido completo de una notificación.
  // Usa <dialog> nativo: showModal() atrapa el foco y close() lo devuelve al
  // botón que lo abrió. Todo cierre (Escape, botón X, clic en el velo) termina
  // en onclose, que sincroniza con el estado del listado.
  let { notificacion = null, onCerrar } = $props()

  let dialogo = $state(null)

  $effect(() => {
    const el = dialogo
    if (!el) return
    if (notificacion) {
      if (!el.open) el.showModal()
      const overflowPrevio = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = overflowPrevio
      }
    }
    if (el.open) el.close()
  })

  function clicEnVelo(evento) {
    if (evento.target === dialogo) dialogo.close()
  }

  function formatoFecha(valor) {
    if (!valor) return '—'
    return new Date(valor).toLocaleString()
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
<dialog
  bind:this={dialogo}
  class="dialogo-notificacion"
  aria-labelledby="titulo-dialogo-notificacion"
  onclick={clicEnVelo}
  onclose={onCerrar}
>
  {#if notificacion}
    <div class="cabecera-dialogo">
      <div class="titulo-grupo">
        <h2 id="titulo-dialogo-notificacion">{notificacion.titulo}</h2>
        <div class="meta">
          <span class="badge" class:si={notificacion.leida} class:neutra={!notificacion.leida}>
            {notificacion.leida ? 'Leída' : 'Sin leer'}
          </span>
          <span class="fecha">{formatoFecha(notificacion.fecha)}</span>
        </div>
      </div>
      <button
        type="button"
        class="cerrar"
        aria-label="Cerrar detalle"
        onclick={() => dialogo.close()}
      >
        <Icono nombre="cerrar" tamano={18} />
      </button>
    </div>

    <div class="cuerpo-dialogo">
      <p class="mensaje">{notificacion.mensaje || '—'}</p>
    </div>
  {/if}
</dialog>

<style>
  .dialogo-notificacion {
    width: min(36rem, calc(100vw - 2rem));
    max-height: calc(100vh - 2rem);
    margin: auto;
    padding: 0;
    border: 1px solid var(--color-borde);
    border-radius: var(--radio-panel);
    background: var(--color-superficie);
    color: var(--color-texto);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
    overflow: auto;
  }

  .dialogo-notificacion::backdrop {
    background: rgba(15, 23, 42, 0.45);
  }

  .cabecera-dialogo {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid var(--color-borde);
  }

  .titulo-grupo {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    min-width: 0;
  }

  .titulo-grupo h2 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
  }

  .fecha {
    font-size: 0.82rem;
    color: var(--color-texto-suave);
  }

  .cerrar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    flex-shrink: 0;
    border: none;
    border-radius: var(--radio-boton);
    background: transparent;
    color: var(--color-texto-suave);
    cursor: pointer;
    transition: background-color var(--transicion);
  }

  .cerrar:hover {
    background: var(--color-gris-100);
    color: var(--color-texto);
  }

  .cerrar:focus-visible {
    outline: 2px solid var(--color-primario);
    outline-offset: 1px;
  }

  .cuerpo-dialogo {
    padding: 1.25rem;
  }

  .mensaje {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    line-height: 1.5;
  }
</style>
