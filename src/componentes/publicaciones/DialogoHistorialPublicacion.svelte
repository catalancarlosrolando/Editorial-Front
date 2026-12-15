<script>
  import DialogoBase from "../comunes/DialogoBase.svelte";
  import HistorialPublicacion from "./HistorialPublicacion.svelte";

  let { historial, onCerrar, onRestaurado } = $props();
</script>

<DialogoBase
  abierto={Boolean(historial?.post)}
  {onCerrar}
  clase="dialogo-historial-publicacion"
>
  {#snippet children({ cerrar })}
    <div class="contenido-historial">
      <HistorialPublicacion
        {historial}
        onCerrar={cerrar}
        {onRestaurado}
      />
    </div>
  {/snippet}
</DialogoBase>

<style>
  :global(.dialogo-historial-publicacion) {
    --dialogo-ancho: 56rem;
    max-height: 90dvh;
  }

  .contenido-historial {
    padding: 0.25rem;
  }
</style>
