<script>
  import { leerContenidoPublicacion } from '../../engine/publicationContent.js'
  let { publication } = $props()
  const content = $derived(leerContenidoPublicacion(publication))
</script>

<section
  class="renderer text-only"
  style:background={content.backgroundColor}
  style:color={content.fontColor}
>
  {#if publication?.name}<h1>{publication.name}</h1>{/if}
  {#if content.text}<p>{content.text}</p>{/if}
</section>

<style>
  .renderer {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
  }

  .text-only {
    display: grid;
    place-content: center;
    padding: 8vw;
    text-align: center;
  }

  h1 {
    margin: 0 0 2rem;
    font-size: clamp(3rem, 6vw, 7rem);
  }

  p {
    max-width: 24em;
    margin: 0 auto;
    font-size: clamp(1.75rem, 3vw, 4rem);
    line-height: 1.35;
    white-space: pre-wrap;
  }
</style>
