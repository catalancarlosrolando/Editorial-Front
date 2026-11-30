<script>
  import { useDeviceFeed } from "../hooks/useDeviceFeed.svelte.js";
  import Spinner from "../componentes/comunes/Spinner.svelte";
  import MensajeError from "../componentes/comunes/MensajeError.svelte";
  import Vacio from "../componentes/comunes/Vacio.svelte";
  import Icono from "../componentes/comunes/Icono.svelte";
  import Boton from "../componentes/comunes/Boton.svelte";
  import { navegacion } from "../navegacion.svelte.js";

  let { uid: uidProp = "" } = $props();

  // Extrae UID de props, hash, query params o path
  let uid = $state("");
  let inputUid = $state("");

  function sincronizarUid() {
    if (uidProp) {
      uid = uidProp;
      inputUid = uidProp;
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const qUid = params.get("uid");
    if (qUid) {
      uid = qUid;
      inputUid = qUid;
      return;
    }

    const path = window.location.pathname;
    const match = path.match(/\/dispositivo\/([^/]+)/);
    if (match && match[1]) {
      uid = decodeURIComponent(match[1]);
      inputUid = uid;
      return;
    }

    const hash = window.location.hash;
    const hashMatch = hash.match(/\/dispositivo\/([^/?]+)/);
    if (hashMatch && hashMatch[1]) {
      uid = decodeURIComponent(hashMatch[1]);
      inputUid = uid;
    }
  }

  sincronizarUid();

  const feed = useDeviceFeed(() => uid);

  $effect(() => {
    navegacion.seccion = "/dispositivo";
    sincronizarUid();
    if (uid) {
      feed.conectar();
    }
  });

  function cambiarUid(e) {
    e.preventDefault();
    if (inputUid.trim()) {
      uid = inputUid.trim();
      const url = new URL(window.location.href);
      url.searchParams.set("uid", uid);
      window.history.replaceState({}, "", url.toString());
      feed.conectar();
    }
  }

  function formatoFecha(valor) {
    if (!valor) return "—";
    return new Date(valor).toLocaleString("es-AR");
  }
</script>

<svelte:head>
  <title
    >{uid ? `Dispositivo ${uid}` : "Pantalla Dispositivo"} · Feed en vivo</title
  >
</svelte:head>

<div class="pantalla-dispositivo">
  <header class="barra-superior">
    <div class="info-dispositivo">
      <div class="icono-pantalla">
        <Icono nombre="dispositivos" tamano={24} />
      </div>
      <div>
        <h1 class="titulo">Feed de Dispositivo</h1>
        <p class="subtitulo">
          {#if uid}
            UID: <strong class="uid-tag">{uid}</strong>
          {:else}
            Sin dispositivo seleccionado
          {/if}
        </p>
      </div>
    </div>

    <div class="controles">
      <form onsubmit={cambiarUid} class="form-uid">
        <input
          type="text"
          placeholder="Ingresar UID (ej: DC123456)"
          bind:value={inputUid}
          class="input-uid"
        />
        <Boton variante="primario" tipo="submit">Conectar</Boton>
      </form>

      <div class="estado-conexion" class:activo={feed.conectado}>
        <span class="punto-conexion"></span>
        <span>{feed.conectado ? "En vivo" : "Desconectado"}</span>
      </div>
    </div>
  </header>

  <main class="contenido-feed">
    {#if !uid}
      <Vacio
        mensaje="Ingresá el UID de un dispositivo para ver sus publicaciones en tiempo real."
      />
    {:else if feed.cargando && feed.publicaciones.length === 0}
      <div class="centrado">
        <Spinner />
        <p class="cargando-texto">Cargando publicaciones del dispositivo...</p>
      </div>
    {:else if feed.error && feed.publicaciones.length === 0}
      <MensajeError
        mensaje={feed.error}
        onReintentar={() => feed.cargarFeed()}
      />
    {:else if feed.publicaciones.length === 0}
      <Vacio
        mensaje={`El dispositivo ${uid} no tiene publicaciones asignadas en este momento.`}
      />
    {:else}
      <div class="grilla-publicaciones">
        {#each feed.publicaciones as pub (pub.id || pub.uid || pub.name)}
          <article class="tarjeta-publicacion">
            <div class="tarjeta-cabecera">
              <span class="tipo-badge">{pub.type || "Publicación"}</span>
              {#if pub.scheduled_at}
                <span class="fecha-programada">
                  {formatoFecha(pub.scheduled_at)}
                </span>
              {/if}
            </div>

            <h2 class="tarjeta-titulo">{pub.name}</h2>

            {#if pub.content}
              <div class="tarjeta-cuerpo">
                {pub.content}
              </div>
            {/if}

            {#if pub.attachments && pub.attachments.length > 0}
              <div class="tarjeta-medios">
                {#each pub.attachments as media}
                  <div class="medio-item">
                    {#if media.path && (media.mime_type === "image" || media.path.match(/\.(jpeg|jpg|gif|png|webp)$/i))}
                      <img
                        src="http://localhost:8080/storage/{media.path}"
                        alt={media.name || "Imagen adjunta"}
                        loading="lazy"
                      />
                    {:else}
                      <span class="medio-archivo">
                        <Icono nombre="adjunto" tamano={16} />
                        {media.name || "Archivo adjunto"}
                      </span>
                    {/if}
                  </div>
                {/each}
              </div>
            {/if}

            <footer class="tarjeta-pie">
              {#if pub.channels && pub.channels.length > 0}
                <div class="canales-lista">
                  <Icono nombre="canales" tamano={14} />
                  <span>{pub.channels.map((c) => c.name).join(", ")}</span>
                </div>
              {/if}
              <span class="fecha-actualizacion">
                {formatoFecha(pub.updated_at || pub.created_at)}
              </span>
            </footer>
          </article>
        {/each}
      </div>
    {/if}
  </main>
</div>

<style>
  .pantalla-dispositivo {
    min-height: 100vh;
    background: var(--color-fondo);
    color: var(--color-texto);
    display: flex;
    flex-direction: column;
  }

  .barra-superior {
    background: var(--color-panel);
    border-bottom: 1px solid var(--color-borde);
    padding: 1rem 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
  }

  .info-dispositivo {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .icono-pantalla {
    background: var(--color-primario-suave);
    color: var(--color-primario);
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radio-campo);
  }

  .titulo {
    font-size: 1.25rem;
    font-weight: 700;
    line-height: 1.2;
  }

  .subtitulo {
    font-size: 0.875rem;
    color: var(--color-texto-medio);
    margin-top: 0.125rem;
  }

  .uid-tag {
    font-family: monospace;
    background: var(--color-gris-100);
    padding: 0.125rem 0.375rem;
    border-radius: 4px;
    color: var(--color-texto);
  }

  .controles {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .form-uid {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }

  .input-uid {
    font-family: monospace;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--color-borde-fuerte);
    border-radius: var(--radio-campo);
    background: var(--color-panel);
    color: var(--color-texto);
    font-size: 0.875rem;
  }

  .input-uid:focus {
    outline: none;
    border-color: var(--color-primario);
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

  .estado-conexion {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    padding: 0.375rem 0.75rem;
    border-radius: 9999px;
    background: #fef2f2;
    color: var(--color-peligro);
  }

  .estado-conexion.activo {
    background: #f0fdf4;
    color: var(--color-exito-texto);
  }

  .punto-conexion {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    display: inline-block;
  }

  .estado-conexion.activo .punto-conexion {
    animation: pulso 2s infinite;
  }

  @keyframes pulso {
    0% {
      transform: scale(0.95);
      opacity: 0.8;
    }
    50% {
      transform: scale(1.3);
      opacity: 1;
    }
    100% {
      transform: scale(0.95);
      opacity: 0.8;
    }
  }

  .contenido-feed {
    max-width: 1440px;
    margin: 0 auto;
    width: 100%;
    padding: 2rem 1.5rem;
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .centrado {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4rem 1rem;
    gap: 1rem;
  }

  .cargando-texto {
    color: var(--color-texto-suave);
    font-size: 0.95rem;
  }

  .grilla-publicaciones {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
    gap: 1.5rem;
  }

  .tarjeta-publicacion {
    background: var(--color-panel);
    border: 1px solid var(--color-borde);
    border-radius: var(--radio-panel);
    box-shadow: var(--sombra);
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
    transition:
      transform var(--transicion),
      box-shadow var(--transicion);
  }

  .tarjeta-publicacion:hover {
    transform: translateY(-2px);
    box-shadow:
      0 4px 6px -1px rgb(0 0 0 / 0.1),
      0 2px 4px -2px rgb(0 0 0 / 0.1);
  }

  .tarjeta-cabecera {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .tipo-badge {
    background: var(--color-primario-suave);
    color: var(--color-primario-hover);
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
  }

  .fecha-programada {
    font-size: 0.75rem;
    color: var(--color-texto-suave);
  }

  .tarjeta-titulo {
    font-size: 1.125rem;
    font-weight: 600;
    line-height: 1.4;
    color: var(--color-texto);
  }

  .tarjeta-cuerpo {
    font-size: 0.9375rem;
    color: var(--color-texto-medio);
    line-height: 1.6;
    white-space: pre-wrap;
    flex: 1;
  }

  .tarjeta-medios {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-top: 0.25rem;
  }

  .medio-item img {
    width: 100%;
    max-height: 240px;
    object-fit: cover;
    border-radius: var(--radio-campo);
    border: 1px solid var(--color-borde);
  }

  .medio-archivo {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8125rem;
    color: var(--color-texto-medio);
    background: var(--color-gris-100);
    padding: 0.375rem 0.625rem;
    border-radius: var(--radio-campo);
  }

  .tarjeta-pie {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.75rem;
    color: var(--color-texto-suave);
    border-top: 1px solid var(--color-borde);
    padding-top: 0.75rem;
    margin-top: auto;
  }

  .canales-lista {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }

  @media (max-width: 768px) {
    .barra-superior {
      flex-direction: column;
      align-items: stretch;
    }
    .controles {
      justify-content: space-between;
    }
    .form-uid {
      flex: 1;
    }
    .input-uid {
      flex: 1;
      width: 100%;
    }
    .grilla-publicaciones {
      grid-template-columns: 1fr;
    }
  }
</style>
