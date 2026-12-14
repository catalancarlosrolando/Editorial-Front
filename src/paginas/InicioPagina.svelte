<script>
  import { navigate } from "../router.js";
  import { sesion, tieneRol } from "../sesion.svelte.js";
  import { navegacion } from "../navegacion.svelte.js";
  import { useInicio } from "../hooks/useInicio.svelte.js";
  import {
    etiquetaEstado,
    etiquetaTipo,
  } from "../componentes/publicaciones/estados-publicacion.js";
  import BannerBienvenida from "../componentes/inicio/BannerBienvenida.svelte";
  import TarjetaKpi from "../componentes/inicio/TarjetaKpi.svelte";

  const inicio = useInicio();

  const esAdmin = $derived(tieneRol("admin"));
  const esModerador = $derived(!esAdmin && tieneRol("moderador"));
  const rolPrincipal = $derived(
    esAdmin ? "admin" : esModerador ? "moderador" : "publicador",
  );

  const descripcionBanner = $derived(
    esAdmin
      ? "Monitorea las publicaciones, usuarios y dispositivos activos."
      : esModerador
        ? "Resumen de moderación y estado actual de las publicaciones."
        : "Seguí el estado de tu última publicación y tus indicadores históricos.",
  );

  // Página protegida: sin sesión no hay nada que ver acá.
  $effect(() => {
    if (!sesion.token) {
      navigate("/login");
      return;
    }
    navegacion.seccion = "/inicio";
    inicio.cargar();
  });

  function formatoFecha(fecha) {
    if (!fecha) return "—";
    return new Date(fecha).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function claseEstado(estado) {
    if (estado === "published" || estado === "approved_by_moderator")
      return "estado-exito";
    if (estado === "pending_review" || estado === "scheduled")
      return "estado-aviso";
    if (estado === "draft") return "estado-neutro";
    return "estado-neutro";
  }
</script>

<svelte:head>
  <title>Inicio · Editorial Admin</title>
</svelte:head>

<div class="pagina">
  <BannerBienvenida
    nombre={sesion.usuario?.name ?? ""}
    {rolPrincipal}
    descripcion={descripcionBanner}
  />

  {#if inicio.error}
    <p class="aviso-error">{inicio.error}</p>
  {/if}

  {#if esAdmin}
    <section class="bloque">
      <h2>Resumen de la plataforma</h2>
      <div class="kpis">
        <TarjetaKpi
          titulo="Publicaciones"
          valor={inicio.totalPublicaciones}
          detalle="Total registradas"
          tono="primario"
          href="/publicaciones"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Publicadas"
          valor={inicio.publicadas}
          detalle="Aprobadas y activas"
          tono="exito"
          href="/publicaciones"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Pendientes"
          valor={inicio.pendientes}
          detalle="Esperando revisión"
          tono="aviso"
          href="/moderacion"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Usuarios"
          valor={inicio.totalUsuarios}
          detalle="Cuentas en el sistema"
          tono="neutro"
          href="/usuarios"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Dispositivos"
          valor={inicio.totalDispositivos}
          detalle="Terminales vinculadas"
          tono="primario"
          href="/dispositivos"
          cargando={inicio.cargando}
        />
      </div>
    </section>

    <section class="bloque">
      <h2>Accesos rápidos</h2>
      <div class="accesos">
        <a href="/publicaciones" class="tarjeta acceso">
          <h3>Publicaciones</h3>
          <p>Listado completo, filtros avanzados y gestión editorial.</p>
        </a>
        <a href="/moderacion" class="tarjeta acceso">
          <h3>Moderación</h3>
          <p>Revisar, aprobar o rechazar publicaciones pendientes.</p>
        </a>
        <a href="/usuarios" class="tarjeta acceso">
          <h3>Usuarios</h3>
          <p>Administrar cuentas, roles y estados de acceso.</p>
        </a>
        <a href="/dispositivos" class="tarjeta acceso">
          <h3>Dispositivos</h3>
          <p>Dar de alta y administrar dispositivos de reproducción.</p>
        </a>
        <a href="/canales" class="tarjeta acceso">
          <h3>Canales</h3>
          <p>Configurar canales de distribución y sus medios.</p>
        </a>
        <a href="/medios" class="tarjeta acceso">
          <h3>Medios</h3>
          <p>Consultar la biblioteca de medios disponibles.</p>
        </a>
      </div>
    </section>
  {:else if esModerador}
    <section class="bloque">
      <h2>Estadísticas de moderación</h2>
      <div class="kpis">
        <TarjetaKpi
          titulo="Pendientes de revisión"
          valor={inicio.pendientes}
          detalle="En cola para moderar"
          tono="aviso"
          href="/moderacion"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Publicadas"
          valor={inicio.publicadas}
          detalle="Aprobadas en plataforma"
          tono="exito"
          href="/publicaciones"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Borradores / Devueltas"
          valor={inicio.rechazadasOBorradores}
          detalle="En edición o rechazadas"
          tono="neutro"
          href="/publicaciones"
          cargando={inicio.cargando}
        />
      </div>
    </section>

    <section class="bloque">
      <div class="bloque-cabecera">
        <h2>Últimas publicaciones pendientes</h2>
        <a href="/moderacion" class="enlace-ver-todo">
          Ir a la cola completa →
        </a>
      </div>

      <div class="tarjeta lista-pendientes">
        {#if inicio.cargando}
          <p class="estado-vacio">Cargando publicaciones pendientes...</p>
        {:else if inicio.pendientesModeracion.length === 0}
          <p class="estado-vacio">
            No hay publicaciones pendientes de aprobación.
          </p>
        {:else}
          <ul class="pendientes-ul">
            {#each inicio.pendientesModeracion as post (post.id)}
              <li class="pendiente-item">
                <div class="pendiente-info">
                  <span class="pendiente-titulo">
                    {post.name || post.title || `Publicación #${post.id}`}
                  </span>
                  <span class="pendiente-meta">
                    {post.user?.name ?? "Autor desconocido"} · {etiquetaTipo(
                      post.type,
                    )} · {formatoFecha(post.created_at)}
                  </span>
                </div>
                <a href="/moderacion" class="btn-revisar">Revisar</a>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </section>
  {:else}
    <section class="bloque">
      <h2>Tus indicadores</h2>
      <div class="kpis">
        <TarjetaKpi
          titulo="Realizadas"
          valor={inicio.totalPublicaciones}
          detalle="Total de tus publicaciones"
          tono="primario"
          href="/publicaciones"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Aprobadas"
          valor={inicio.publicadas}
          detalle="Publicadas actualmente"
          tono="exito"
          href="/publicaciones"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Pendientes"
          valor={inicio.pendientes}
          detalle="En revisión de moderador"
          tono="aviso"
          href="/publicaciones"
          cargando={inicio.cargando}
        />
        <TarjetaKpi
          titulo="Borradores / Devueltas"
          valor={inicio.rechazadasOBorradores}
          detalle="Para editar o reenviar"
          tono="neutro"
          href="/publicaciones"
          cargando={inicio.cargando}
        />
      </div>
    </section>

    <section class="bloque">
      <h2>Tu última publicación</h2>
      <div class="tarjeta ultima-publicacion">
        {#if inicio.cargando}
          <p class="estado-vacio">Cargando tu última publicación...</p>
        {:else if !inicio.ultimaPublicacion}
          <div class="ultima-vacia">
            <p class="estado-vacio">
              Todavía no tenés publicaciones registradas.
            </p>
            <a href="/publicaciones" class="btn-revisar">Crear publicación</a>
          </div>
        {:else}
          {@const ultima = inicio.ultimaPublicacion}
          <div class="ultima-contenido">
            <div class="ultima-info">
              <div class="ultima-titulo-fila">
                <h3>
                  {ultima.name || ultima.title || `Publicación #${ultima.id}`}
                </h3>
                <span class="badge-estado {claseEstado(ultima.status)}">
                  {etiquetaEstado(ultima.status)}
                </span>
              </div>
              <p class="ultima-meta">
                Tipo: {etiquetaTipo(ultima.type)} · Creada el {formatoFecha(
                  ultima.created_at,
                )}
              </p>
            </div>
            <a href="/publicaciones" class="btn-revisar">
              Ver en publicaciones
            </a>
          </div>
        {/if}
      </div>
    </section>
  {/if}
</div>

<style>
  .bloque {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .bloque-cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .enlace-ver-todo {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--color-primario-hover);
    text-decoration: none;
  }

  .enlace-ver-todo:hover {
    text-decoration: underline;
  }

  .aviso-error {
    background: #fef2f2;
    color: var(--color-peligro-hover);
    border: 1px solid #fecaca;
    border-radius: var(--radio-campo);
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }

  .kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12.5rem, 1fr));
    gap: 1rem;
  }

  .accesos {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 1rem;
  }

  .acceso {
    text-decoration: none;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    transition:
      border-color var(--transicion),
      transform var(--transicion);
  }

  .acceso:hover {
    border-color: var(--color-primario);
    transform: translateY(-2px);
  }

  .acceso h3 {
    font-size: 1rem;
    color: var(--color-primario-hover);
  }

  .acceso p {
    color: var(--color-texto-suave);
    font-size: 0.875rem;
  }

  .lista-pendientes,
  .ultima-publicacion {
    padding: 1rem 1.25rem;
  }

  .pendientes-ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }

  .pendiente-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--color-borde);
  }

  .pendiente-item:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .pendiente-item:first-child {
    padding-top: 0;
  }

  .pendiente-info {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-width: 0;
  }

  .pendiente-titulo {
    font-weight: 600;
    color: var(--color-texto);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pendiente-meta,
  .ultima-meta {
    font-size: 0.8125rem;
    color: var(--color-texto-suave);
  }

  .btn-revisar {
    flex-shrink: 0;
    text-decoration: none;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--color-primario-hover);
    background: var(--color-primario-suave);
    padding: 0.4rem 0.75rem;
    border-radius: var(--radio-boton);
    transition: background var(--transicion);
  }

  .btn-revisar:hover {
    background: #dbeafe;
  }

  .ultima-contenido {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .ultima-info {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .ultima-titulo-fila {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    flex-wrap: wrap;
  }

  .ultima-titulo-fila h3 {
    font-size: 1rem;
    font-weight: 600;
    color: var(--color-texto);
  }

  .badge-estado {
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
  }

  .estado-exito {
    background: #dcfce7;
    color: var(--color-exito-texto);
  }

  .estado-aviso {
    background: #fef3c7;
    color: #b45309;
  }

  .estado-neutro {
    background: var(--color-gris-100);
    color: var(--color-texto-medio);
  }

  .ultima-vacia {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .estado-vacio {
    color: var(--color-texto-suave);
    font-size: 0.875rem;
  }
</style>
