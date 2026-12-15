import { inject, Injectable, signal, effect } from '@angular/core';
import { CONFIG } from '../core/config';
const labels: Record<string, [string, string]> = {
  uncertain: [
    'No se pudo confirmar si el movimiento fue registrado. Revisa el historial antes de volver a ingresarlo',
    'Review history before retrying.',
  ],
  recordMissing: ['Registro inexistente.', 'Record not found.'],
  clientes: ['Clientes', 'Clients'],
  cuentas: ['Cuentas', 'Accounts'],
  movimientos: ['Movimientos', 'Movements'],
  ajustes: ['Ajustes', 'Settings'],
  timeout: ['La solicitud excedió el tiempo de espera.', 'Request timed out'],
  home: ['Inicio', 'Home'],
  example: ['Registros', 'Records'],
  login: ['Iniciar sesión', 'Sign in'],
  welcome: ['Te damos la bienvenida', 'Welcome back'],
  intro: [
    'Ingresa para consultar saldos y registrar movimientos.',
    'Enter your details to access your workspace.',
  ],
  username: ['Usuario', 'Username'],
  password: ['Contraseña', 'Password'],
  logout: ['Cerrar sesión', 'Sign out'],
  renew: ['Renovar sesión', 'Renew session'],
  language: ['Idioma', 'Language'],
  theme: ['Tema', 'Theme'],
  light: ['Claro', 'Light'],
  dark: ['Oscuro', 'Dark'],
  system: ['Sistema', 'System'],
  menu: ['Menú', 'Menu'],
  space: ['Espacio de trabajo', 'Workspace'],
  tools: ['Aplicaciones disponibles', 'Available applications'],
  open: ['Abrir', 'Open'],
  demo: [
    'Demostración local · Usa cualquier usuario y contraseña de prueba.',
    'Local demo · Use any test username and password.',
  ],
  files: ['Archivos', 'Files'],
  list: ['Consulta y organiza tus registros.', 'View and organize your records.'],
  name: ['Nombre', 'Name'],
  add: ['Nuevo registro', 'New record'],
  save: ['Guardar', 'Save'],
  cancel: ['Cancelar', 'Cancel'],
  edit: ['Editar', 'Edit'],
  remove: ['Eliminar', 'Delete'],
  confirm: ['¿Eliminar este registro?', 'Delete this record?'],
  dirty: ['¿Descartar los cambios?', 'Discard changes?'],
  search: ['Buscar por nombre', 'Search by name'],
  actions: ['Acciones', 'Actions'],
  empty: ['Sin resultados', 'No results'],
  loading: ['Cargando…', 'Loading…'],
  next: ['Siguiente', 'Next'],
  prev: ['Anterior', 'Previous'],
  saved: ['Cambios guardados', 'Changes saved'],
  retry: ['Reintentar', 'Retry'],
  error: [
    'No se pudo completar la solicitud. Comprueba la conexión con el servidor.',
    'Something went wrong. Try again.',
  ],
  expired: ['La sesión ha vencido', 'Session expired'],
  unauthorized: ['Usuario o contraseña incorrectos.', 'Check your credentials.'],
  denied: ['Acceso denegado', 'Access denied'],
  missing: ['Página no encontrada', 'Page not found'],
  invalid: ['Respuesta inesperada. Inténtalo de nuevo.', 'Unexpected response. Try again.'],
  bad: ['Revisa los campos del formulario.', 'Check the form fields.'],
  offline: ['Comprueba la conexión o vuelve a intentarlo.', 'Check your connection or try again.'],
  conflict: [
    'Hay registros relacionados. Revisa las cuentas o movimientos asociados.',
    'Data changed. Refresh the page.',
  ],
  busy: ['Demasiadas solicitudes. Espera un momento.', 'Too many requests. Wait a moment.'],
  unavailable: ['Servicio temporalmente no disponible', 'Service temporarily unavailable'],
  endFailed: [
    'Sesión local cerrada. No se pudo confirmar el cierre remoto.',
    'Remote sign-out unconfirmed.',
  ],
  skip: ['Saltar al contenido', 'Skip to content'],
  order: ['Ordenar por nombre', 'Sort by name'],
  upload: ['Subir', 'Upload'],
  download: ['Descargar', 'Download'],
  preview: ['Vista previa', 'Preview'],
  required: ['Campo obligatorio', 'Required field'],
  limit: ['Usa entre 1 y 80 caracteres.', 'Enter 1 to 80 characters.'],
  session: ['Sesión activa', 'Active session'],
  account: ['Cuenta', 'Account'],
  show: ['Mostrar contraseña', 'Show password'],
  hide: ['Ocultar contraseña', 'Hide password'],
  all: ['Seleccionar todo', 'Select all'],
  column: ['Mostrar identificador', 'Show identifier'],
  selected: ['Seleccionados', 'Selected'],
};
@Injectable({ providedIn: 'root' })
export class Ui {
  readonly config = inject(CONFIG);
  readonly language = signal(this.config.language);
  readonly theme = signal(this.config.theme);
  readonly notice = signal('');
  t = (key: string) => labels[key]?.[this.language() === 'es' ? 0 : 1] ?? key;
  constructor() {
    effect((cleanup) => {
      const root = document.documentElement;
      root.lang = this.language();
      root.dataset['brand'] = this.config.brand;
      const media = matchMedia('(prefers-color-scheme: dark)');
      const mode = this.theme();
      const update = () =>
        root.classList.toggle('dark', mode === 'dark' || (mode === 'system' && media.matches));
      update();
      media.addEventListener('change', update);
      cleanup(() => media.removeEventListener('change', update));
    });
  }
}
