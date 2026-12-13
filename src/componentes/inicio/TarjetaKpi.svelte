<script>
  import ContadorAnimado from './ContadorAnimado.svelte'

  let {
    titulo,
    valor = 0,
    detalle = '',
    tono = 'primario',
    href = '',
    cargando = false
  } = $props()
</script>

{#if href}
  <a {href} class="tarjeta kpi kpi-enlace" data-tono={tono}>
    <div class="kpi-cabecera">
      <span class="kpi-titulo">{titulo}</span>
      <span class="kpi-punto" aria-hidden="true"></span>
    </div>
    <div class="kpi-valor">
      {#if cargando}
        <span class="kpi-skeleton"></span>
      {:else}
        <ContadorAnimado {valor} />
      {/if}
    </div>
    {#if detalle}
      <p class="kpi-detalle">{detalle}</p>
    {/if}
  </a>
{:else}
  <div class="tarjeta kpi" data-tono={tono}>
    <div class="kpi-cabecera">
      <span class="kpi-titulo">{titulo}</span>
      <span class="kpi-punto" aria-hidden="true"></span>
    </div>
    <div class="kpi-valor">
      {#if cargando}
        <span class="kpi-skeleton"></span>
      {:else}
        <ContadorAnimado {valor} />
      {/if}
    </div>
    {#if detalle}
      <p class="kpi-detalle">{detalle}</p>
    {/if}
  </div>
{/if}

<style>
  .kpi {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1.125rem 1.25rem;
    transition:
      border-color var(--transicion),
      transform var(--transicion),
      box-shadow var(--transicion);
  }

  .kpi-enlace {
    text-decoration: none;
    color: inherit;
  }

  .kpi-enlace:hover {
    border-color: var(--color-primario);
    transform: translateY(-2px);
  }

  .kpi-cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .kpi-titulo {
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--color-texto-suave);
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .kpi-punto {
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 999px;
    background: var(--color-primario);
    flex-shrink: 0;
  }

  .kpi[data-tono='exito'] .kpi-punto {
    background: var(--color-exito);
  }

  .kpi[data-tono='peligro'] .kpi-punto {
    background: var(--color-peligro);
  }

  .kpi[data-tono='aviso'] .kpi-punto {
    background: #f59e0b;
  }

  .kpi[data-tono='neutro'] .kpi-punto {
    background: var(--color-texto-suave);
  }

  .kpi-valor {
    font-size: 2rem;
    line-height: 2.25rem;
    font-weight: 700;
    color: var(--color-texto);
    font-variant-numeric: tabular-nums;
  }

  .kpi-detalle {
    font-size: 0.8125rem;
    color: var(--color-texto-medio);
  }

  .kpi-skeleton {
    display: inline-block;
    width: 3.5rem;
    height: 2rem;
    border-radius: var(--radio-boton);
    background: var(--color-gris-100);
    animation: pulso 1.2s ease-in-out infinite;
  }

  @keyframes pulso {
    0%, 100% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }
</style>
