<script>
  import DialogoBase from '../comunes/DialogoBase.svelte'
  import Icono from '../comunes/Icono.svelte'
  import DetallePublicacion from './DetallePublicacion.svelte'

  // Ventana de diálogo modal con el detalle de una publicación (etapa D).
  let { detalle, cargandoDetalle, errorDetalle, onCerrar, onReintentar } = $props()
</script>

<DialogoBase
  abierto={Boolean(detalle)}
  {onCerrar}
  ariaLabelledby="titulo-dialogo-publicacion"
  clase="dialogo-publicacion"
>
  {#snippet children({ cerrar })}
    <header class="cabecera">
      <h2 id="titulo-dialogo-publicacion">{detalle.resumen.name}</h2>
      <button
        type="button"
        class="cerrar"
        aria-label="Cerrar"
        onclick={cerrar}
      >
        <Icono nombre="cruzar" tamano={18} />
      </button>
    </header>
    <div class="cuerpo">
      <DetallePublicacion
        resumen={detalle.resumen}
        datos={detalle.datos}
        cargando={cargandoDetalle}
        error={errorDetalle}
        onReintentar={onReintentar}
      />
    </div>
  {/snippet}
</DialogoBase>

<style>
  :global(.dialogo-publicacion) {
    --dialogo-ancho: 48rem;
    max-height: 90dvh;
  }

  :global(.dialogo-publicacion[open]) {
    display: flex;
    flex-direction: column;
  }

  /* Encabezado fijo arriba: título + botón de cerrar. */
  .cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid var(--color-borde);
    flex-shrink: 0;
  }

  .cerrar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    flex-shrink: 0;
    border: none;
    border-radius: var(--radio-boton);
    background: transparent;
    color: var(--color-texto-suave);
    cursor: pointer;
    transition:
      background-color var(--transicion),
      color var(--transicion);
  }

  .cerrar:hover {
    background: var(--color-gris-100);
    color: var(--color-texto);
  }

  .cerrar:focus-visible {
    outline: 2px solid var(--color-primario);
    outline-offset: 1px;
  }

  /* El cuerpo desplaza SU contenido: al llegar al max-height del diálogo,
     min-height: 0 deja que el item de flex encoja y habilite su scroll. */
  .cuerpo {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    padding: 1rem 1.25rem;
  }

  /* Entrada suave, solo para quien no pidió movimiento reducido. */
  @media (prefers-reduced-motion: no-preference) {
    .dialogo-publicacion[open] {
      animation: dialogo-entra var(--transicion);
    }

    .dialogo-publicacion[open]::backdrop {
      animation: velo-entra var(--transicion);
    }
  }

  @keyframes dialogo-entra {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes velo-entra {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  /* Móvil: ocupa casi toda la pantalla y el contenido largo desplaza adentro
     (la página de fondo queda quieta por el bloqueo del scroll del body). */
  @media (width < 40rem) {
    .dialogo-publicacion[open] {
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      border-radius: 0;
    }
  }
</style>
