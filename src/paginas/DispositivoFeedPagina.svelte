<script>
  import { onDestroy, onMount } from 'svelte'
  import { useDeviceFeed } from '../hooks/useDeviceFeed.svelte.js'
  import { createPlaybackEngine } from '../engine/playbackEngine.js'
  import { resolvePublicationRenderer } from '../engine/adaptiveEngine.js'
  import TextRenderer from '../componentes/player/TextRenderer.svelte'
  import ImageRenderer from '../componentes/player/ImageRenderer.svelte'
  import VideoRenderer from '../componentes/player/VideoRenderer.svelte'
  import EmptyState from '../componentes/player/EmptyState.svelte'
  import { navegacion } from '../navegacion.svelte.js'

  let { uid: uidProp = '' } = $props()
  // svelte-ignore state_referenced_locally
  let uid = $state(uidProp)
  let screenEl = $state(null)
  let isFullscreen = $state(false)
  let fullscreenSupported = $state(false)
  const feed = useDeviceFeed(() => uid)
  const playback = createPlaybackEngine(feed)

  function resolveUid() {
    const params = new URLSearchParams(window.location.search)
    const queryUid = params.get('uid')
    const pathMatch = window.location.pathname.match(/\/dispositivo\/([^/]+)/)
    const hashMatch = window.location.hash.match(/\/dispositivo\/([^/?]+)/)
    uid = uidProp || queryUid || (pathMatch ? decodeURIComponent(pathMatch[1]) : '') || (hashMatch ? decodeURIComponent(hashMatch[1]) : '')
  }

  resolveUid()

  $effect(() => {
    navegacion.seccion = '/dispositivo'
    if (uid) feed.conectar()
  })

  $effect(() => {
    feed.currentId
    playback.refresh()
  })

  onMount(() => {
    document.documentElement.classList.add('player-fullscreen')
    document.body.classList.add('player-fullscreen')

    fullscreenSupported = Boolean(
      document.fullscreenEnabled ||
        document.webkitFullscreenEnabled ||
        screenEl?.requestFullscreen ||
        screenEl?.webkitRequestFullscreen
    )

    const syncFullscreen = () => {
      isFullscreen = Boolean(document.fullscreenElement || document.webkitFullscreenElement)
    }

    syncFullscreen()
    document.addEventListener('fullscreenchange', syncFullscreen)
    document.addEventListener('webkitfullscreenchange', syncFullscreen)

    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen)
      document.removeEventListener('webkitfullscreenchange', syncFullscreen)
      document.documentElement.classList.remove('player-fullscreen')
      document.body.classList.remove('player-fullscreen')
    }
  })

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) {
          await document.exitFullscreen()
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen()
        }
      } else if (screenEl) {
        if (screenEl.requestFullscreen) {
          await screenEl.requestFullscreen()
        } else if (screenEl.webkitRequestFullscreen) {
          screenEl.webkitRequestFullscreen()
        }
      }
    } catch {
      // Ignorar si el navegador bloquea la transición a pantalla completa
    }
  }

  onDestroy(() => {
    playback.stop()
    feed.desconectar()
  })

  const renderer = $derived(feed.currentPublication ? resolvePublicationRenderer(feed.currentPublication) : 'empty')
</script>

<svelte:head>
  <title>{uid ? `Dispositivo ${uid}` : 'Pantalla Dispositivo'} · Reproductor</title>
</svelte:head>

<main class="player-screen" bind:this={screenEl}>
  {#if fullscreenSupported}
    <button
      type="button"
      class="fullscreen-btn"
      onclick={toggleFullscreen}
      aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
      title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
    >
      {#if isFullscreen}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
        </svg>
      {:else}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
        </svg>
      {/if}
    </button>
  {/if}
  {#if feed.currentPublication?.channels?.length}
    <div class="channel-badges" aria-label="Canales de la publicación">
      {#each feed.currentPublication.channels as channel (channel.id)}
        <span class="channel-badge">{channel.name}</span>
      {/each}
    </div>
  {/if}

  {#if renderer === 'empty'}
    <EmptyState />
  {:else if renderer === 'text'}
    <TextRenderer publication={feed.currentPublication} />
  {:else if renderer === 'image' || renderer === 'text-image'}
    <ImageRenderer publication={feed.currentPublication} />
  {:else if renderer === 'video' || renderer === 'text-video'}
    <VideoRenderer publication={feed.currentPublication} onComplete={() => playback.advance()} />
  {/if}
</main>

<style>
  :global(html.player-fullscreen),
  :global(body.player-fullscreen),
  :global(body.player-fullscreen #app) {
    width: 100%;
    height: 100%;
    margin: 0;
    overflow: hidden;
  }

  .player-screen {
    position: relative;
    width: 100vw;
    height: 100vh;
    background: #3d61af;
  }

  .channel-badges {
    position: absolute;
    z-index: 10;
    top: 2rem;
    left: 2rem;
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
    
  }

  .channel-badge {
    max-width: 20rem;
    overflow: hidden;
    padding: 0.55rem 0.9rem;
    border: 1px solid rgb(255 255 255 / 0.25);
    border-radius: 9999px;
    background: rgba(48, 77, 140, 0.78);
    color: white;
    font-size: clamp(0.75rem, 1vw, 1.1rem);
    font-weight: 700;
    line-height: 1;
    text-overflow: ellipsis;
    white-space: nowrap;
    backdrop-filter: blur(8px);
  }

  .fullscreen-btn {
    position: absolute;
    z-index: 10;
    top: 2rem;
    right: 2rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border: 1px solid rgb(255 255 255 / 0.25);
    border-radius: 9999px;
    background: rgba(48, 77, 140, 0.78);
    color: white;
    cursor: pointer;
    backdrop-filter: blur(8px);
    transition: background 0.15s ease, transform 0.15s ease;
  }

  .fullscreen-btn:hover {
    background: rgba(48, 77, 140, 0.95);
    transform: scale(1.05);
  }

  .fullscreen-btn svg {
    width: 1.25rem;
    height: 1.25rem;
  }
</style>
