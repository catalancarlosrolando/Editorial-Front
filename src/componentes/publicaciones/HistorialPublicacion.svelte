<script>
  import Boton from "../comunes/Boton.svelte";
  import Spinner from "../comunes/Spinner.svelte";
  import Paginador from "../comunes/Paginador.svelte";
  import Confirmar from "../comunes/Confirmar.svelte";
  import { sesion } from "../../sesion.svelte.js";

  let { historial, onCerrar, onRestaurado } = $props();

  const ACCIONES = [
    { valor: "", etiqueta: "Todas las acciones" },
    { valor: "created", etiqueta: "Creada" },
    { valor: "edited", etiqueta: "Editada" },
    { valor: "status_changed", etiqueta: "Cambio de estado" },
    { valor: "channels_updated", etiqueta: "Canales actualizados" },
    { valor: "medias_updated", etiqueta: "Medios actualizados" },
    { valor: "attachment_added", etiqueta: "Adjunto agregado" },
    { valor: "attachment_removed", etiqueta: "Adjunto eliminado" },
    { valor: "submitted_for_review", etiqueta: "Enviada a revisión" },
    { valor: "moderation_approved", etiqueta: "Aprobada" },
    { valor: "moderation_rejected", etiqueta: "Rechazada" },
    { valor: "scheduled", etiqueta: "Programada" },
    { valor: "rescheduled", etiqueta: "Reprogramada" },
    { valor: "archived", etiqueta: "Archivada" },
    { valor: "unarchived", etiqueta: "Desarchivada" },
    { valor: "restored_version", etiqueta: "Versión restaurada" },
    { valor: "stopped", etiqueta: "Detenida" },
    { valor: "deleted", etiqueta: "Eliminada" },
  ];

  let action = $state("");
  let dateFrom = $state("");
  let dateTo = $state("");
  let seleccionA = $state(null);
  let seleccionB = $state(null);
  let versionARestaurar = $state(null);

  const esModOAdmin = $derived(
    sesion.usuario?.roles?.some((r) => r === "moderador" || r === "admin") ??
      false,
  );

  const puedeRestaurarEstado = $derived(
    esModOAdmin || historial.post?.status === "draft",
  );

  function formatoFecha(valor) {
    if (!valor) return "—";
    return new Date(valor).toLocaleString();
  }

  function etiquetaAccion(clave) {
    return ACCIONES.find((a) => a.valor === clave)?.etiqueta ?? clave;
  }

  function aplicarFiltros() {
    seleccionA = null;
    seleccionB = null;
    historial.limpiarComparacion();
    historial.cargar(historial.post, 1, {
      action,
      date_from: dateFrom,
      date_to: dateTo,
    });
  }

  function alternarSeleccion(id) {
    if (seleccionA === id) {
      seleccionA = null;
    } else if (seleccionB === id) {
      seleccionB = null;
    } else if (!seleccionA) {
      seleccionA = id;
    } else if (!seleccionB) {
      seleccionB = id;
    } else {
      seleccionA = seleccionB;
      seleccionB = id;
    }
  }

  async function ejecutarRestauracion(entrada, confirmar = false) {
    const res = await historial.restaurar(entrada.id, confirmar);
    if (res?.post) {
      versionARestaurar = null;
      onRestaurado?.(res.post, res.mensaje);
    }
  }

  function solicitarRestaurar(entrada) {
    if (historial.post?.status === "scheduled" && esModOAdmin) {
      versionARestaurar = entrada;
    } else {
      ejecutarRestauracion(entrada, false);
    }
  }

  function formatearValorDiff(valor) {
    if (valor === null || valor === undefined) return "—";
    if (typeof valor === "object") return JSON.stringify(valor);
    return String(valor);
  }
</script>

<div class="tarjeta panel-historial">
  <div class="cabecera-panel">
    <div>
      <h2>Historial de {historial.post?.name ?? "publicación"}</h2>
      <p class="subtitulo">
        Estado actual: <strong>{historial.post?.status ?? "—"}</strong>
      </p>
    </div>
    <div class="acciones-cabecera">
      <Boton
        variante="secundaria"
        ocupado={historial.exportando}
        onclick={() => historial.exportarCsv()}
      >
        Exportar CSV
      </Boton>
      <Boton variante="neutra" onclick={onCerrar}>Cerrar</Boton>
    </div>
  </div>

  <div class="filtros-historial">
    <label>
      Acción
      <select bind:value={action} onchange={aplicarFiltros}>
        {#each ACCIONES as op (op.valor)}
          <option value={op.valor}>{op.etiqueta}</option>
        {/each}
      </select>
    </label>
    <label>
      Desde
      <input type="date" bind:value={dateFrom} onchange={aplicarFiltros} />
    </label>
    <label>
      Hasta
      <input type="date" bind:value={dateTo} onchange={aplicarFiltros} />
    </label>
    {#if seleccionA && seleccionB}
      <div class="barra-comparar">
        <Boton
          variante="primaria"
          ocupado={historial.comparando}
          onclick={() => historial.comparar(seleccionA, seleccionB)}
        >
          Comparar (#{seleccionA} vs #{seleccionB})
        </Boton>
      </div>
    {/if}
  </div>

  {#if historial.errorExportacion}
    <p class="error-panel">⚠️ {historial.errorExportacion}</p>
  {/if}
  {#if historial.errorRestauracion}
    <p class="error-panel">⚠️ {historial.errorRestauracion}</p>
  {/if}
  {#if historial.errorComparacion}
    <p class="error-panel">⚠️ {historial.errorComparacion}</p>
  {/if}

  {#if historial.comparacion}
    <div class="panel-diff">
      <div class="cabecera-diff">
        <strong>
          Comparación #{historial.comparacion.version_a?.id} vs #{historial
            .comparacion.version_b?.id}
        </strong>
        <Boton variante="neutra" onclick={() => historial.limpiarComparacion()}>
          Ocultar diff
        </Boton>
      </div>
      {#if Object.keys(historial.comparacion.diff ?? {}).length === 0}
        <p class="vacio-panel">No hay diferencias entre estas dos versiones.</p>
      {:else}
        <table class="tabla-diff">
          <thead>
            <tr>
              <th>Campo</th>
              <th>Versión A (#{historial.comparacion.version_a?.id})</th>
              <th>Versión B (#{historial.comparacion.version_b?.id})</th>
            </tr>
          </thead>
          <tbody>
            {#each Object.entries(historial.comparacion.diff) as [campo, valores] (campo)}
              <tr>
                <td><code>{campo}</code></td>
                <td>{formatearValorDiff(valores.version_a)}</td>
                <td>{formatearValorDiff(valores.version_b)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </div>
  {/if}

  {#if historial.cargando}
    <div class="centrado-panel">
      <Spinner />
    </div>
  {:else if historial.error}
    <p class="error-panel">⚠️ {historial.error}</p>
  {:else if historial.items.length === 0}
    <p class="vacio-panel">
      No hay entradas de historial para los filtros elegidos.
    </p>
  {:else}
    <ul class="lista-historial">
      {#each historial.items as entrada (entrada.id)}
        {@const tieneSnapshot = Boolean(entrada.snapshot)}
        {@const seleccionada =
          seleccionA === entrada.id || seleccionB === entrada.id}
        <li class:seleccionada>
          <div class="linea-principal">
            <div>
              <span class="accion">{etiquetaAccion(entrada.action)}</span>
              <span class="id-entrada">#{entrada.id}</span>
              {#if entrada.user?.name}
                <span class="autor">por {entrada.user.name}</span>
              {/if}
            </div>
            <span class="fecha">{formatoFecha(entrada.created_at)}</span>
          </div>

          {#if entrada.comment}
            <p class="comentario">“{entrada.comment}”</p>
          {/if}

          <div class="acciones-entrada">
            <Boton
              variante={seleccionada ? "primaria" : "neutra"}
              deshabilitado={!tieneSnapshot}
              onclick={() => alternarSeleccion(entrada.id)}
            >
              {seleccionada ? "Seleccionada" : "Comparar"}
            </Boton>
            <Boton
              variante="secundaria"
              deshabilitado={!tieneSnapshot ||
                !puedeRestaurarEstado ||
                historial.restaurando}
              onclick={() => solicitarRestaurar(entrada)}
            >
              Restaurar
            </Boton>
            {#if !tieneSnapshot}
              <span class="sin-snapshot">Sin snapshot disponible</span>
            {:else if !puedeRestaurarEstado}
              <span class="sin-snapshot">Solo restaurable en borrador</span>
            {/if}
          </div>
        </li>
      {/each}
    </ul>

    <Paginador
      paginaActual={historial.paginaActual}
      ultimaPagina={historial.ultimaPagina}
      total={historial.total}
      alCambiar={(p) => historial.cargar(historial.post, p)}
    />
  {/if}
</div>

{#if versionARestaurar}
  <Confirmar
    titulo="Restaurar publicación programada"
    mensaje="Esta publicación está programada. Al restaurar la versión #{versionARestaurar.id} volverá a estado borrador. ¿Confirmás?"
    textoConfirmar="Sí, restaurar"
    conMotivo={false}
    ocupado={historial.restaurando}
    onConfirmar={() => ejecutarRestauracion(versionARestaurar, true)}
    onCancelar={() => (versionARestaurar = null)}
  />
{/if}

<style>
  .panel-historial {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .cabecera-panel {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .subtitulo {
    margin: 0.25rem 0 0;
    font-size: 0.875rem;
    color: var(--color-texto-suave);
  }

  .acciones-cabecera {
    display: flex;
    gap: 0.5rem;
  }

  .filtros-historial {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: flex-end;
  }

  .filtros-historial label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.875rem;
  }

  .barra-comparar {
    margin-left: auto;
  }

  .panel-diff {
    border: 1px solid var(--color-borde);
    border-radius: 0.5rem;
    padding: 0.75rem;
    background: var(--color-fondo, #f9fafb);
  }

  .cabecera-diff {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
  }

  .tabla-diff {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.875rem;
  }

  .tabla-diff th,
  .tabla-diff td {
    text-align: left;
    padding: 0.4rem 0.5rem;
    border-top: 1px solid var(--color-borde);
    vertical-align: top;
    word-break: break-word;
  }

  .lista-historial {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .lista-historial li {
    border: 1px solid var(--color-borde);
    border-radius: 0.5rem;
    padding: 0.75rem;
  }

  .lista-historial li.seleccionada {
    border-color: var(--color-primario, #2563eb);
  }

  .linea-principal {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .accion {
    font-weight: 600;
  }

  .id-entrada,
  .autor,
  .fecha,
  .sin-snapshot {
    font-size: 0.8125rem;
    color: var(--color-texto-suave);
    margin-left: 0.35rem;
  }

  .comentario {
    margin: 0.35rem 0;
    font-size: 0.875rem;
  }

  .acciones-entrada {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.5rem;
    flex-wrap: wrap;
  }

  .centrado-panel {
    display: flex;
    justify-content: center;
    padding: 1.5rem 0;
  }

  .error-panel {
    color: var(--color-peligro-hover);
    font-size: 0.875rem;
    margin: 0;
  }

  .vacio-panel {
    color: var(--color-texto-suave);
    font-size: 0.875rem;
    margin: 0;
  }
</style>
