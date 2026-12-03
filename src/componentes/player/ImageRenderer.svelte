<script>
  import { publicationMedia } from '../../engine/adaptiveEngine.js'
  let { publication } = $props()
  const url = $derived(publicationMedia(publication))
  const text = $derived(publication?.content ? publication.content : '')
</script>

<section class="renderer" class:split={Boolean(text)}>
  {#if text}
    <article class="text-panel">
      {#if publication?.name}<h1>{publication.name}</h1>{/if}
      <p>{text}</p>
    </article>
  {/if}
  {#if url}<img src={url} alt={publication?.name || 'Imagen de la publicación'} />{/if}
</section>

<style>
  .renderer {
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: #111827;
  }

  .renderer.split {
    grid-template-columns: minmax(0, 44%) minmax(0, 56%);
  }

  img {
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
    padding: 5vw;
    color: white;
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

  @media (aspect-ratio < 16/9) {
    .renderer.split {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr;
    }
  }
</style>
