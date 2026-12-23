# 12. Angular estático en Vercel y Nginx

Decisión del 23 de diciembre de 2026. Complementa los ADR 007 y 008 para Mis Cuentas.

El HTML anterior incluía ngCspNonce y Angular CLI propagaba el marcador al script y al enlace de estilos. Una CDN estática no puede sustituirlo por respuesta. Los componentes actuales usan CSS global y el build desactiva inlineCritical. Chromium ejercitó el login, las vistas lazy, formularios y PrimeIcons con script-src y style-src limitados al propio origen. El HTML base queda sin marcador. Nginx añade ngCspNonce al elemento raíz mediante sub_filter y mantiene su CSP con el mismo request_id.

No hay bloques inline que autorizar mediante hashes. autoCsp cubre scripts, pero un futuro estilo dinámico exigiría otra decisión. Antes de añadir estilos de componente revisa la [guía Angular](https://angular.dev/best-practices/security), las pruebas de CSP y el postbuild. Preferir CSS externo. Una función para emitir nonces añadiría ejecución por documento, posible latencia de arranque, cuota y mantenimiento de la coherencia entre cabecera y HTML. No se necesita SSR.

El [preset Angular](https://github.com/vercel/vercel/blob/main/packages/frameworks/src/frameworks.ts) incluye un fallback general. Tras resolver archivos existentes, aplicamos primero el proxy HTTPS con sufijo limitado, luego el shell para rutas de navegación y finalmente un 404 JSON explícito. Se usan [reglas actuales](https://vercel.com/docs/project-configuration/vercel-json) para retirar cookies y Forwarded, sin fases obsoletas. El [esquema de configuración](https://openapi.vercel.sh/vercel.json) define statusCode y respectOriginCacheControl para rewrites. Solo el código y CSS con hash reciben caché larga.

El proxy de producción es fijo y un build de Preview debe fallar u omitirse. Los controles del repositorio reducen publicaciones accidentales. El propietario controla permisos, protección de ramas y configuración remota. Ver [riesgos](../security/THREAT_MODEL.md) y [verificación y reversión](../VERCEL_DEPLOYMENT.md).
