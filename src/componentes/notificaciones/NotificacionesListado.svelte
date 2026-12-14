<script>
  import NotificacionFila from './NotificacionFila.svelte'
  import DialogoNotificacion from './DialogoNotificacion.svelte'

  // Tabla de notificaciones. Las callbacks suben con el id de la fila.
  let { items, operandoId = null, onMarcarLeida, onEliminar } = $props()

  let notificacionDetalleId = $state(null)
  let notificacionDetalle = $derived(items.find((n) => n.id === notificacionDetalleId) ?? null)

  function verDetalle(notificacion) {
    notificacionDetalleId = notificacion.id
    if (!notificacion.leida) {
      onMarcarLeida(notificacion.id)
    }
  }
</script>

<div class="envoltura-tabla">
  <table class="tabla">
    <thead>
      <tr>
        <th>Título</th>
        <th>Mensaje</th>
        <th>Fecha</th>
        <th>Estado</th>
        <th>Acciones</th>
      </tr>
    </thead>
    <tbody>
      {#each items as notificacion (notificacion.id)}
        <NotificacionFila
          notificacion={notificacion}
          operando={operandoId === notificacion.id}
          onVerDetalle={verDetalle}
          onMarcarLeida={() => onMarcarLeida(notificacion.id)}
          onEliminar={() => onEliminar(notificacion.id)}
        />
      {/each}
    </tbody>
  </table>
</div>

<DialogoNotificacion
  notificacion={notificacionDetalle}
  onCerrar={() => (notificacionDetalleId = null)}
/>
