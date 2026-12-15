<script>
  // Cáscara reutilizable para modales con <dialog> nativo.
  // Sincroniza apertura/cierre con `abierto`, bloquea el scroll del body
  // mientras está abierto y unifica el cierre (Escape, clic en el velo, close())
  // en `onCerrar`.
  let {
    abierto = false,
    onCerrar,
    ariaLabelledby = undefined,
    clase = "",
    children,
  } = $props();

  let dialogo = $state(null);

  $effect(() => {
    const el = dialogo;
    if (!el) return;
    if (abierto) {
      if (!el.open) el.showModal();
      const overflowPrevio = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = overflowPrevio;
      };
    }
    if (el.open) el.close();
  });

  function clicEnVelo(evento) {
    if (evento.target === dialogo) dialogo.close();
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
<dialog
  bind:this={dialogo}
  class={`dialogo-base ${clase}`.trim()}
  aria-labelledby={ariaLabelledby}
  onclick={clicEnVelo}
  onclose={onCerrar}
>
  {#if abierto}
    {@render children?.({ cerrar: () => dialogo?.close() })}
  {/if}
</dialog>

<style>
  .dialogo-base {
    width: min(var(--dialogo-ancho, 36rem), calc(100vw - 2rem));
    max-height: calc(100vh - 2rem);
    margin: auto;
    padding: 0;
    border: 1px solid var(--color-borde);
    border-radius: var(--radio-panel);
    background: var(--color-panel);
    color: var(--color-texto);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.16);
    overflow: auto;
  }

  .dialogo-base::backdrop {
    background: rgba(15, 23, 42, 0.45);
  }
</style>
