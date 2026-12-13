<script>
  let { nombre = '', rolPrincipal = 'publicador', descripcion = '' } = $props()

  const etiquetasRol = {
    admin: 'Administrador',
    moderador: 'Moderador',
    publicador: 'Publicador'
  }
</script>

<section class="banner">
  <div class="banner-contenido">
    <div class="banner-etiquetas">
      <span class="badge-rol">{etiquetasRol[rolPrincipal] ?? 'Usuario'}</span>
      <span class="banner-fecha">
        {new Date().toLocaleDateString('es-AR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long'
        })}
      </span>
    </div>
    <h1>Hola{nombre ? `, ${nombre}` : ''}</h1>
    <p class="banner-descripcion">{descripcion}</p>
  </div>

  <div class="banner-acciones">
    {#if rolPrincipal === 'admin'}
      <a href="/publicaciones" class="btn-banner btn-primario">Ver publicaciones</a>
      <a href="/usuarios" class="btn-banner btn-secundario">Gestionar usuarios</a>
    {:else if rolPrincipal === 'moderador'}
      <a href="/moderacion" class="btn-banner btn-primario">Ir a moderación</a>
      <a href="/publicaciones" class="btn-banner btn-secundario">Explorar publicaciones</a>
    {:else}
      <a href="/publicaciones" class="btn-banner btn-primario">Mis publicaciones</a>
    {/if}
  </div>
</section>

<style>
  .banner {
    background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #3b82f6 100%);
    color: #ffffff;
    border-radius: var(--radio-panel);
    padding: 1.5rem 1.75rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1.25rem;
    box-shadow: var(--sombra);
  }

  .banner-contenido {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    max-width: 42rem;
  }

  .banner-etiquetas {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .badge-rol {
    background: rgb(255 255 255 / 0.18);
    border: 1px solid rgb(255 255 255 / 0.28);
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.15rem 0.6rem;
    border-radius: 999px;
    letter-spacing: 0.02em;
  }

  .banner-fecha {
    font-size: 0.8125rem;
    color: rgb(255 255 255 / 0.82);
    text-transform: capitalize;
  }

  .banner h1 {
    color: #ffffff;
    font-size: 1.625rem;
    line-height: 2rem;
  }

  .banner-descripcion {
    color: rgb(255 255 255 / 0.9);
    font-size: 0.9375rem;
  }

  .banner-acciones {
    display: flex;
    flex-wrap: wrap;
    gap: 0.625rem;
  }

  .btn-banner {
    text-decoration: none;
    font-size: 0.875rem;
    font-weight: 600;
    padding: 0.55rem 1rem;
    border-radius: var(--radio-boton);
    transition:
      background var(--transicion),
      transform var(--transicion);
  }

  .btn-banner:hover {
    transform: translateY(-1px);
  }

  .btn-primario {
    background: #ffffff;
    color: #1d4ed8;
  }

  .btn-primario:hover {
    background: #eff6ff;
  }

  .btn-secundario {
    background: rgb(255 255 255 / 0.14);
    color: #ffffff;
    border: 1px solid rgb(255 255 255 / 0.28);
  }

  .btn-secundario:hover {
    background: rgb(255 255 255 / 0.24);
  }
</style>
