<script>
  let { valor = 0, duracion = 650 } = $props()

  let mostrado = $state(0)

  $effect(() => {
    const objetivo = Number(valor) || 0
    if (objetivo === 0) {
      mostrado = 0
      return
    }

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion || duracion <= 0) {
      mostrado = objetivo
      return
    }

    let frameId = 0
    const inicio = performance.now()
    const desde = 0

    function animar(ahora) {
      const progreso = Math.min((ahora - inicio) / duracion, 1)
      const suavizado = 1 - Math.pow(1 - progreso, 3)
      mostrado = Math.round(desde + (objetivo - desde) * suavizado)

      if (progreso < 1) {
        frameId = requestAnimationFrame(animar)
      } else {
        mostrado = objetivo
      }
    }

    frameId = requestAnimationFrame(animar)
    return () => cancelAnimationFrame(frameId)
  })
</script>

<span>{mostrado.toLocaleString('es-AR')}</span>
