<script>
  import Icono from '../comunes/Icono.svelte'
  import MenuAcciones from '../comunes/MenuAcciones.svelte'

  // Una fila del listado de notificaciones. Si ya está leída, el menú solo
  // ofrece Eliminar (marcar como leída no tiene sentido dos veces).
  let { notificacion, operando = false, onVerDetalle, onMarcarLeida, onEliminar } = $props()

  // Las fechas llegan en ISO; las mostramos en formato local.
  function formatoFecha(valor) {
    if (!valor) return '—'
    return new Date(valor).toLocaleString()
  }
</script>

<tr>
  <td>
    <span class="celda-etiqueta">Título</span>
    <span class="titulo-celda">
      <button
        type="button"
        class="ver-detalle"
        aria-haspopup="dialog"
        aria-label="Ver detalle de {notificacion.titulo}"
        onclick={() => onVerDetalle(notificacion)}
      >
        <Icono nombre="ojo" tamano={16} />
      </button>
      <span class="titulo" class:sin-leer={!notificacion.leida}>{notificacion.titulo}</span>
    </span>
  </td>
  <td>
    <span class="celda-etiqueta">Mensaje</span>
    <span class="mensaje">{notificacion.mensaje || '—'}</span>
  </td>
  <td>
    <span class="celda-etiqueta">Fecha</span>
    {formatoFecha(notificacion.fecha)}
  </td>
  <td>
    <span class="celda-etiqueta">Estado</span>
    <span class="badge" class:si={notificacion.leida} class:neutra={!notificacion.leida}>
      {notificacion.leida ? 'Leída' : 'Sin leer'}
    </span>
  </td>
  <td>
    <span class="celda-etiqueta">Acciones</span>
    <MenuAcciones
      etiqueta="Acciones de la notificación"
      deshabilitado={operando}
      items={[
        ...(notificacion.leida
          ? []
          : [{ etiqueta: 'Marcar como leída', icono: 'check', alElegir: onMarcarLeida }]),
        { etiqueta: 'Eliminar', icono: 'eliminar', peligroso: true, alElegir: onEliminar }
      ]}
    />
  </td>
</tr>

<style>
  .titulo-celda {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    min-width: 0;
  }

  .ver-detalle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    flex-shrink: 0;
    border: none;
    border-radius: var(--radio-boton);
    background: transparent;
    color: var(--color-texto-suave);
    cursor: pointer;
    transition: background-color var(--transicion);
  }

  .ver-detalle:hover {
    background: var(--color-gris-100);
    color: var(--color-texto);
  }

  .ver-detalle:focus-visible {
    outline: 2px solid var(--color-primario);
    outline-offset: 1px;
  }

  .titulo.sin-leer {
    font-weight: 600;
  }

  /* Los mensajes pueden ser largos: recorte con elipsis en vez de ensanchar la tabla */
  .mensaje {
    display: inline-block;
    max-width: 24rem;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: bottom;
  }
</style>
