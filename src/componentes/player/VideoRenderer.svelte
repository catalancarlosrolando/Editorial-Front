<script>
  import { publicationMedia } from '../../engine/adaptiveEngine.js'
  import { leerContenidoPublicacion } from '../../engine/publicationContent.js'
  let { publication, onComplete } = $props()
  const url = $derived(publicationMedia(publication))
  const content = $derived(leerContenidoPublicacion(publication))

  function ended() {
    onComplete?.()
  }

  function error() {
    onComplete?.()
  }
</script>

<section
  class="renderer"
  class:split={Boolean(content.text)}
  style:background={content.backgroundColor}
>
  {#if content.text}
    <article class="text-panel" style:color={content.fontColor}>
      {#if publication?.name}<h1>{publication.name}</h1>{/if}
      <p>{content.text}</p>
    </article>
  {/if}
  {#if url}
    <video src={url} autoplay muted playsinline onended={ended} onerror={error}></video>
  {:else}
    <div class="missing">El video no pudo cargarse.</div>
  {/if}
</section>

<style>
  .renderer {
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
    overflow: hidden;
  }

  .renderer.split {
    grid-template-columns: minmax(0, 44%) minmax(0, 56%);
  }

  video {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .text-panel {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    display: grid;
    align-content: center;
    padding: 1vw;
  }

  h1 {
    margin: 0 0 1.5rem;
    font-size: clamp(2.25rem, 4vw, 5rem);
  }

  p {
    margin: 0;
    font-size: clamp(1.5rem, 2.5vw, 3rem);
    line-height: 1.35;
    white-space: pre-wrap;
  }

  .missing {
    font-size: 2rem;
    color: white;
  }

  @media (aspect-ratio < 16/9) {
    .renderer.split {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr;
    }
  }
</style>
