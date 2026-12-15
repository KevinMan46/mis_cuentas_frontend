# Informe de entrega · angular-template-frontend 1.0.0

## Resultado y arquitectura

La raíz contiene una SPA standalone y zoneless, generada con la CLI oficial. El servidor de desarrollo cubre el ciclo completo sin backend contratado. Producción requiere los contratos reales del producto. El núcleo utiliza dependencias unidireccionales con verificación del grafo y carga diferida. Consulta [árbol](PROJECT_STRUCTURE.md), [arquitectura](ARCHITECTURE.md), [versiones y justificación](COMPATIBILITY.md) y los diez ADR en adr/.

## Implementación

| Estado                        | Alcance                                                                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Operativo localmente          | Ingreso, panel, navegación responsive, permisos, tema claro/oscuro/sistema, es/en, errores, formularios, paginación, búsqueda y CRUD por HTTP, OpenAPI, generador y contenedor.      |
| Perfiles incluidos            | Cookie con demo y CSRF, bearer de memoria, cliente BFF, adaptador de código OIDC con PKCE y transferencia opcional de PNG/JPEG/PDF. El BFF servidor y el IdP los aporta el producto. |
| Requiere verificación externa | Discovery y respuesta real de cada IdP, contrato del servidor, seguridad del proxy, pruebas asistivas y métricas de rendimiento de campo.                                            |
| Documentado                   | PrimeNG con licencia, transportes adicionales, PWA, SSR, tenants, exportaciones, gráficos, push y telemetría externa. Ver [catálogo](CAPABILITIES.md).                               |

La desviación visual está registrada en [ADR 002](adr/002-visual.md). Se retiró PrimeNG por sus términos y el fallo observado con Trusted Types sin licencia. Los controles son nativos. La selección de licencia del código propio se reserva al titular. No se publicaron recursos externos.

## Seguridad y validaciones

[Sesión](AUTHENTICATION.md) y [permisos](AUTHORIZATION.md) cubren perfiles, recuperación, RBAC, scopes, claims y extensión ABAC. El backend debe verificar cada operación aunque la UI la oculte. Consulta [STRIDE](security/THREAT_MODEL.md), [ASVS](security/ASVS_MATRIX.md) e [informe de seguridad](security/SECURITY_REPORT.md) para evidencias, riesgos residuales y controles delegados.

| Comprobación local                               | Resultado observado                                                                                                                                     |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prettier, ESLint, tipos, arquitectura y contrato | Pasaron. Se probó oasdiff con dos copias del mismo contrato. La comparación de un PR real queda pendiente.                                              |
| Vitest                                           | 21 pruebas en 10 archivos. 90,04 % sentencias, 85,68 % ramas, 84 % funciones, 93,30 % líneas.                                                           |
| Playwright y axe                                 | 5 escenarios Chromium, incluido axe en acceso móvil oscuro. También se probó acceso y salida con ng serve y proxy.                                      |
| Generador                                        | Prueba Node de argumentos, colisiones y exclusión del módulo. Un producto generado con files y sin example se instaló desde lock, compiló y pasó 3 E2E. |
| npm y Gitleaks                                   | 0 vulnerabilidades notificadas por ambos npm audit. Sin filtraciones detectadas en el análisis de directorio.                                           |
| Docker Desktop 28.3.0 / Nginx 1.31.11            | Compose config, build multistage, nginx -t, health y smoke en Chromium correctos. Trivy sin altas o críticas tras corregir paquetes de Alpine.          |

## Artefacto

`npm run build` creó dist/angular-template-frontend/browser. El paquete inicial mide 402,32 kB (103,22 kB estimados de transferencia). JS principal 376,94 kB y CSS 25,38 kB. Carga diferida de OIDC 50,21 kB, registros 9,87 kB, archivos 4,40 kB, acceso 4,29 kB y panel 1,46 kB. Los tamaños no miden LCP, INP ni CLS. El presupuesto inicial avisa a 500 kB y bloquea a 1 MB.

## Uso y próximos pasos

1. [Generar](CREATE_PROJECT.md) con `npm run bootstrap -- --name mi-producto --auth cookie --features files`. El ejemplo se excluye por defecto.
2. [Integrar el backend](API_INTEGRATION.md) mediante config.json, contratos y adaptadores de feature. Confirmar la identidad y políticas con el equipo servidor.
3. [Desplegar](DEPLOYMENT.md) mediante Nginx o Docker tras completar [la lista de producción](PRODUCTION_CHECKLIST.md). No se efectuó despliegue en la nube.
4. [Actualizar](UPGRADING.md) por versiones y conservar la revisión de origen. Priorizar una prueba de proveedor real antes de ampliar opciones de identidad, pruebas manuales de accesibilidad y métricas en dispositivos objetivo antes de añadir nuevas bibliotecas.
