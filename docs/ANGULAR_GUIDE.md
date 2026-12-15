# Angular para equipos backend

Un servicio Java o Python procesa peticiones y puede imponer reglas confiables. Angular se ejecuta en la máquina del visitante. Cada línea se puede inspeccionar y el estado se puede alterar. Nunca traslades la autoridad del servidor a un guard.

## Leer el código en orden

1. TypeScript añade tipos a JavaScript. Una interface describe la forma que se espera en compilación. Como un DTO sin deserializador, no protege frente a JSON extraño. Usa unknown y validación antes de tratarlo como modelo. Consulta parsePage y el tipo components generado.
2. main.ts descarga configuración pública y llama bootstrapApplication. ApplicationConfig registra proveedores. inject resuelve el servicio del inyector más cercano durante la construcción. providedIn root comparte una instancia por aplicación. Un proveedor de componente sirve para aislar estado por pantalla. No dependas de singletons para datos privados entre sesiones.
3. Un componente standalone declara sus imports y enlaza plantilla con clase. El selector permite componer vistas. {{ valor }} interpola texto, [disabled] pasa una propiedad, (click) maneja el evento. input recibe datos y output emite intención al padre. Pager es un ejemplo. Usa @if, @for con track estable y @empty para estados, sin construir HTML desde datos.
4. signal mantiene un valor observable de lectura inmediata. computed deriva datos sin mutar otros estados. Angular zoneless actualiza las vistas que leen signals cuando cambian. Evita cálculos costosos en templates. effect de Ui aplica efectos externos al documento y elimina el listener multimedia. No uses effect para copiar datos entre stores.
5. Router traduce una URL en vista. loadComponent aplaza la descarga del módulo y guard devuelve un UrlTree cuando no se permite entrar. Una ruta desconocida usa Status. @defer permite diferir bloques. Ninguna de estas técnicas protege el endpoint.
6. RxJS representa valores a lo largo del tiempo. Suscribirse a un Observable HTTP inicia una petición por suscripción. Usa toObservable para encadenar estado con operaciones y toSignal para mostrar resultados. switchMap cancela lecturas anteriores, concatMap ordena escrituras. No canceles mutaciones suponiendo que el servidor las deshace. Usa takeUntilDestroyed o DestroyRef al registrar recursos manuales.

## De la pantalla a la red

En Registros, pulsa Nuevo. NonNullableFormBuilder crea el control de nombre. Validadores síncronos rechazan vacío y longitud. available sirve para consultas asíncronas acordadas con el backend. El formulario emite ngSubmit, save obtiene getRawValue y decide POST o PUT. perform impide envíos simultáneos. HttpClient construye una petición, transport verifica destino, adjunta correlación y credenciales autorizadas y aplica tiempo máximo. El backend valida sesión, permiso, contenido y versión. El observable devuelve éxito o HttpErrorResponse. Un éxito invalida la consulta cambiando version. La nueva página pasa por parsePage y se refleja en @for. Un error se convierte en clave de traducción. El estado se destruye al cambiar de pantalla.

## De código a entrega

La CLI usa el compilador Angular para comprobar templates, AOT y generar chunks estáticos. Tailwind produce estilos desde clases detectables. Evita construir clases con trozos dinámicos. ESLint detecta reglas de código y Prettier fija formato. Vitest y HttpTestingController ensayan componentes y contratos sin servidor. Playwright controla Chromium y axe revisa parte de la accesibilidad. Docker construye desde el lockfile y Nginx sirve los archivos. No se necesita Node en runtime. Empieza por una prueba de la función pura y termina navegando por la ruta compilada.
