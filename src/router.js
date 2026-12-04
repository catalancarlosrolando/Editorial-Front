// Ruteo del lado cliente con sv-router en su modo code-based:
// un objeto que asocia cada ruta con la página que la renderiza.
// Las páginas son las ÚNICAS componentes que se registran acá.
import { createRouter } from 'sv-router'
import InicioPagina from './paginas/InicioPagina.svelte'
import LoginPagina from './paginas/LoginPagina.svelte'
import RegisterPagina from './paginas/RegisterPagina.svelte'
import ResetPasswordPagina from './paginas/ResetPasswordPagina.svelte'
import CanalesPagina from './paginas/CanalesPagina.svelte'
import DispositivosPagina from './paginas/DispositivosPagina.svelte'
import MediosPagina from './paginas/MediosPagina.svelte'
import AsignarMediosPagina from './paginas/AsignarMediosPagina.svelte'
import AsignarCanalesPagina from './paginas/AsignarCanalesPagina.svelte'
import NotificacionesPagina from './paginas/NotificacionesPagina.svelte'
import UsuariosPagina from './paginas/UsuariosPagina.svelte'
import PublicadoresPagina from './paginas/PublicadoresPagina.svelte'
import PublicacionesPagina from './paginas/PublicacionesPagina.svelte'
import PublicacionEditorPagina from './paginas/PublicacionEditorPagina.svelte'
import ModeracionPagina from './paginas/ModeracionPagina.svelte'
import DispositivoFeedPagina from './paginas/DispositivoFeedPagina.svelte'

// navigate se usa para redirigir por código (tras el login, ante un 401, etc.).
// '/' y '/inicio' muestran la misma bienvenida: /inicio es la ruta del
// dashboard (es a donde redirige el login) y '/' es lo que se escribe al abrir.
export const { navigate } = createRouter({
  '/': InicioPagina,
  '/inicio': InicioPagina,
  '/login': LoginPagina,
  '/register': RegisterPagina,
  '/registro': RegisterPagina,
  '/reset-password': ResetPasswordPagina,
  '/canales': CanalesPagina,
  '/dispositivos': DispositivosPagina,
  '/dispositivo': DispositivoFeedPagina,
  '/dispositivo/:uid': DispositivoFeedPagina,
  '/medios': MediosPagina,
  '/asignar-medios': AsignarMediosPagina,
  '/asignar-canales': AsignarCanalesPagina,
  '/notificaciones': NotificacionesPagina,
  '/usuarios': UsuariosPagina,
  '/publicadores': PublicadoresPagina,
  '/publicaciones': PublicacionesPagina,
  '/publicaciones/nueva': PublicacionEditorPagina,
  '/publicaciones/:id/editar': PublicacionEditorPagina,
  '/moderacion': ModeracionPagina
})
