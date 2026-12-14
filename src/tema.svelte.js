const CLAVE_TEMA = "editorial_tema";

function temaInicial() {
  if (typeof window === "undefined") return "light";
  const guardado = localStorage.getItem(CLAVE_TEMA);
  if (guardado === "light" || guardado === "dark") return guardado;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function aplicarTema(valor) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", valor);
}

const inicial = temaInicial();
aplicarTema(inicial);

export const tema = $state({
  actual: inicial,
});

export function alternarTema() {
  const siguiente = tema.actual === "dark" ? "light" : "dark";
  tema.actual = siguiente;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(CLAVE_TEMA, siguiente);
  }
  aplicarTema(siguiente);
}
