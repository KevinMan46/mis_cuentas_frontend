# Mis Cuentas en Vercel Hobby

Esta guía prepara un proyecto personal e independiente llamado `mis-cuentas-web`. El nombre no garantiza un dominio. Anota la URL HTTPS asignada en **Domains**. Comprueba las [condiciones y cuotas de Hobby](https://vercel.com/docs/plans/hobby) para uso personal no comercial. La alternativa [Docker y Nginx](DEPLOYMENT.md) sigue disponible.

## 1. Ensayar en Windows PowerShell

Usa Git, Node 24.24.0 según `.nvmrc` y npm 11 (probado con 11.21.3). Abre PowerShell en la raíz. Para usar datos locales inicia antes tu FastAPI de desarrollo en 127.0.0.1:8000 con una base aislada.

```powershell
node --version
npm --version
npm ci
npm ci --prefix contracts
npx playwright install chromium
npm start
```

Abre http://localhost:4200. El proxy de `scripts/proxy.json` solo apunta al puerto local 8000. Detén Angular con Ctrl+C. Para verificar la entrega sin backend ejecuta

```powershell
npm run check
npm run build
$out = 'dist/mis_cuentas_frontend/browser'
Get-ChildItem $out -Recurse
Test-Path "$out/index.html"
Test-Path "$out/config.json"
npm run e2e -- hosting.spec.ts
```

Ambos archivos deben existir. Playwright sirve el build en 127.0.0.1:4311 con mocks. Deja sin definir las variables de pruebas desechables. El servidor interpreta las reglas locales y devuelve 503 para destinos externos sin mock. No reproduce la CDN. El postbuild comprueba el HTML, el perfil Bearer, el destino y la lista de archivos permitidos. Si agregas un recurso legítimo, revisa su necesidad, la caché y esa lista. No publiques mapas de fuentes, copias o exportaciones. Revisa también el escaneo de secretos del CI y los cambios de código y configuración. La lista de archivos por sí sola no detecta información privada dentro de JavaScript.

## 2. Publicar en GitHub cuando autorices la entrega

Comprueba que origin corresponde al repositorio del frontend, que main es la rama predeterminada y que la revisión incluye solo estos cambios. Revisa el diff preparado localmente antes de confirmar.

```powershell
git status --short --branch
git switch -c codex/vercel-hobby
git add -- .gitignore .vercelignore vercel.json package.json public/404.json src/index.html deploy/nginx.conf deploy/verify.mjs scripts/demo.mjs scripts/hosting.mjs src/app/core/http.spec.ts tests/e2e/app.spec.ts tests/e2e/hosting.spec.ts
git add -- README.md PLANS.md docs/VERCEL_DEPLOYMENT.md docs/PRODUCTION_CHECKLIST.md docs/adr/012-vercel.md docs/security/THREAT_MODEL.md
git diff --cached --check
git diff --cached --stat
git commit -m "Prepara Angular para Vercel Hobby con proxy y CSP estática"
git push -u origin codex/vercel-hobby
```

Abre un pull request a main, revisa el cambio y espera el CI antes de fusionar. Protege main, limita quién puede desplegar y exige revisión de cambios en reglas, scripts y workflows. Para la primera importación espera a que main contenga esta configuración.

## 3. Importar desde el dashboard

1. En Vercel selecciona tu cuenta personal, **Add New → Project**, conecta GitHub y concede acceso al repositorio frontend. Selecciona **Import**. No reutilices el proyecto FastAPI.
2. Usa el nombre propuesto, raíz del repositorio y la rama de producción `main`. Comprueba después **Settings → Environments → Production** y la rama de seguimiento. Si la importación apunta a otra rama, corrígela antes de publicar.
3. Revisa estos valores. El archivo [vercel.json](../vercel.json) fija el preset, la instalación, el build y la salida para impedir que una autodetección use directamente ng build, omita el postbuild o sirva dist completo.

| Ajuste                     | Valor                               |
| -------------------------- | ----------------------------------- |
| Framework Preset           | Angular                             |
| Node.js                    | 24.x                                |
| Install Command            | `npm ci`                            |
| Build Command              | `npm run build`                     |
| Output Directory           | `dist/mis_cuentas_frontend/browser` |
| Variables de la aplicación | Ninguna                             |

4. Conserva activada la exposición automática de [variables de sistema](https://vercel.com/docs/environment-variables/system-environment-variables) al build. Vercel proporciona `VERCEL`, `VERCEL_ENV` y `VERCEL_GIT_COMMIT_REF`. No las inventes manualmente. No agregues credenciales de FastAPI, base de datos, Supabase ni Vercel. No excluyas dependencias de desarrollo durante la instalación. [Node 24](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) usa [npm 11](https://vercel.com/docs/package-managers) en Vercel. La revisión menor puede variar.
5. Una vez autorizado, pulsa **Deploy**, revisa el log y copia el dominio de producción. Una fusión posterior en main activa una nueva publicación. Desactiva inyecciones opcionales de barra, scripts y analítica que afecten a la CSP.

### Preview y límites de confianza

[git.deploymentEnabled](https://vercel.com/docs/project-configuration/git-configuration) desactiva ramas salvo main. `ignoreCommand` omite el build si no coinciden Production y main (salida 0 significa omitir). El postbuild también rechaza Preview o rama incorrecta en Vercel. Si se omite main revisa el entorno, la rama y la exposición de variables. No fuerces una Preview con el proxy real.

Una rama maliciosa puede cambiar su propio archivo. Restringe colaboradores, revisa solicitudes de forks antes de permitir builds y activa Deployment Protection donde corresponda. No introduzcas credenciales de producción en URLs de ramas ni aliases de pruebas. La API es pública y FastAPI debe autenticar y autorizar cada recurso incluso si otro sitio crea su propio proxy. Para habilitar Preview crea primero un entorno con datos sintéticos y otro destino fijo.

## 4. Proxy, seguridad y caché

El navegador solicita `/api/v1` en su propio origen. La primera [reescritura externa](https://vercel.com/docs/routing/rewrites) conserva el sufijo simple del contrato y apunta solo a `https://mis-cuentas-api-iota.vercel.app/api/v1`. La consulta no elige host. Se eliminan Cookie y Forwarded de entrada y Set-Cookie de salida mediante transformaciones. No hay redirección de login, SSR ni función frontend.

Los archivos existentes se resuelven antes de las reescrituras. Las rutas sin extensión fuera de api, media y assets reciben index.html para [Angular Router](https://angular.dev/tools/cli/deployment). Angular muestra su pantalla para rutas desconocidas. El último destino devuelve 404.json con estado 404 para los demás fallos, antes del fallback general del preset. Véanse el [esquema oficial](https://openapi.vercel.sh/vercel.json) y el [ADR 012](adr/012-vercel.md).

- HTML, configuración y archivos sin política inmutable usan no-store. JS y CSS versionados se almacenan un año. Vercel negocia la compresión con el navegador. Comprueba Content-Encoding y tamaño transferido.
- La API usa private, no-store, desactivación de caché de reescritura y no-store para CDN. Confirma también no-store en FastAPI y que no sobrescriba estas reglas. Evita registros de cuerpos, cabeceras privadas, consultas o IDs de recursos en ambos proyectos. No adjuntes capturas de red sin depurarlas.
- La [CSP de Angular](https://angular.dev/best-practices/security) usa scripts y CSS externos del mismo origen, Trusted Types y connect-src self. No hay nonce en el HTML estático. Nginx añade uno único. Si se bloquea un estilo revisa la consola y mueve el estilo legítimo al CSS global. No relajes la política.
- El token permanece en memoria. F5 o una pestaña nueva requieren iniciar sesión. Los enlaces de detalle incluyen los ID que exige el router. No pongas nombres, importes, descripciones o tokens en las URL. Evita equipos compartidos y revisa la retención de rutas en infraestructura.

## 5. Revisar FastAPI cuando exista dominio

| Variable del backend   | Con el proxy de este proyecto                                                                                                                                                                                                       | Solo si en el futuro se llama directamente a otro origen                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `TRUSTED_HOSTS`        | Mantener `mis-cuentas-api-iota.vercel.app` sin esquema ni ruta. Confirmar el Host que FastAPI recibe en el salto entre proyectos. Agregar el hostname exacto del frontend solo si se demuestra necesario y se controla ese ingreso. | Autorizar el hostname exacto del backend usado en la URL.                                                    |
| `CORS_ALLOWED_ORIGINS` | El navegador usa mismo origen. No hace falta ampliar CORS por la reescritura. Revisar por separado si el backend valida Origin.                                                                                                     | Añadir exclusivamente el origen HTTPS real del frontend, sin ruta ni barra final, con puerto si corresponde. |

Respeta la sintaxis de listas que procesa el backend. No uses comodines. Distingue Host de X-Forwarded-Host, que puede representar el dominio solicitado por el visitante. No derives autorización de Forwarded, X-Forwarded-Host o IP declarados por el cliente. Valida proxies confiables y límites por IP. Si aparece 400 comprueba el Host efectivo mediante diagnóstico controlado sin registrar otros encabezados. El acceso directo también exige revisar connect-src, base, preflight OPTIONS, GET, POST, PATCH, DELETE, Authorization, Content-Type, X-Request-ID y las cabeceras opcionales admitidas. Ver [integración alternativa](DEPLOYMENT.md).

## 6. Validar la publicación

En PowerShell usa solo consultas públicas de salud y páginas sin sesión. Sustituye la URL de ejemplo por el dominio confirmado.

```powershell
$api = 'https://mis-cuentas-api-iota.vercel.app'
$web = 'https://dominio-confirmado.example'
curl.exe -sS -o NUL -w "%{http_code}\n" "$api/health/live"
curl.exe -sS -o NUL -w "%{http_code}\n" "$api/health/ready"
curl.exe -sS -I "$web/login"
curl.exe -sS -I "$web/config.json"
curl.exe -sS -I "$web/ausente.js"
curl.exe -sS -I "$web/api/fuera"
```

1. Espera 200 en ambas sondas, login y configuración. Los dos últimos deben devolver 404. Verifica en el navegador que los GET reciben las mismas políticas, sin cabeceras contradictorias. Abre y recarga /clientes/1 y /cuentas/2 sin sesión. Deben llegar al login. Prueba /desconocida, un chunk y PrimeIcons.
2. Solo el titular debe iniciar sesión manualmente en el dominio confirmado. Verifica en Red los estados de login, me y logout (204), Bearer en peticiones privadas sin copiar su valor, ausencia de redirecciones y de HIT o STALE en API. Confirma que no se guardan tokens, que el logout revoca y que un 401 elimina la vista privada. No uses al administrador para provocar errores.
3. Reserva las escrituras de prueba para un ambiente aislado y autorizado. Crea un cliente ficticio, una cuenta a cero y movimientos −100 y +25. Comprueba −75, edita, pagina y elimina en orden inverso. Revisa método, query, JSON, Content-Type, X-Request-ID, correlación e idempotencia cuando procedan y estados de error. La API actual no garantiza idempotencia. Ante respuesta incierta consulta el historial antes de repetir.
4. En celular y tablet abre el menú, cambia de sección, verifica formularios, teclado, tablas, tema y ausencia de desplazamiento horizontal. Repite con una pestaña abierta de la versión anterior tras publicar. Si falla un chunk antiguo recarga e inicia sesión de nuevo tras verificar operaciones pendientes.

## 7. Diagnóstico, reversión y dominios

- **Pantalla vacía, HTML en API o MIME incorrecto**. Verifica raíz, carpeta browser, reglas, versión publicada y que no se haya añadido un fallback global. Comprueba que config.json es JSON y que el HTML no contiene CSP_NONCE.
- **401, 403 o 429**. Revisa vencimiento, permisos por recurso o límites. Espera ante 429. No reintentes escrituras automáticamente. Un 502, 503, 504 o timeout requiere comprobar salud, latencia y protección del proyecto API. Se mantienen 12 segundos por solicitud. Mide percentiles y arranques en frío antes de cambiarlo.
- **Rollback**. En **Deployments** elige la producción anterior compatible y **Instant Rollback**. En [Hobby se permite la anterior inmediata](https://vercel.com/docs/instant-rollback). Verifica el dominio y las reglas de nuevo. Promueve una versión corregida para reactivar la asignación automática. No revierte datos ni el backend. En la primera publicación sin versión previa corrige y vuelve a publicar.
- **Dominio propio**. En **Settings → Domains** agrega el nombre, aplica los registros DNS que indique Vercel, confirma certificado HTTPS y selecciona el dominio canónico. Repite las comprobaciones de Host, Origin, proxy, caché y CSP. Evita redirigir peticiones de API autenticadas a otro origen.
