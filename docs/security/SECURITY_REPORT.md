# Informe de seguridad · 14 de diciembre de 2026

Alcance local: código de la plantilla, lockfiles y contenedor de prueba en loopback. No se utilizó un backend empresarial ni un proveedor externo de identidad. Revisar [amenazas STRIDE](THREAT_MODEL.md), [matriz de referencia](ASVS_MATRIX.md) y [cadena de suministro](SUPPLY_CHAIN.md).

## Evidencias

- npm audit en raíz y contracts informó cero vulnerabilidades conocidas en ambas instalaciones. npm audit signatures verificó firmas de registro en 427 y 33 paquetes respectivamente, con 217 y 4 atestaciones disponibles verificadas. Se generó dependencies.cdx.json. El árbol incluye la advertencia transitiva de deprecación dts-resolver 3.0.0. Revisar al actualizar las herramientas que lo incorporan.
- Gitleaks 8.28.0 en modo directorio y salida redactada no encontró filtraciones en el árbol revisado. Se excluyeron dependencias, productos, caché, cobertura y compilación. Sin historial previo de Git.
- Trivy detectó inicialmente CVE-2026-140044 en busybox, busybox-binsh y ssl_client 1.37.0-r31. Dockerfile requiere como mínimo r32. Tras reconstrucción, el filtro HIGH,CRITICAL sobre Alpine 3.24.4 informó cero hallazgos en 72 paquetes. Este resultado excluye severidades menores. El código JS se examina por separado con npm.
- Se verificaron rechazo de destinos, token opaco, CSRF cliente, expiración, permisos, cancelación, no-store, XSS como texto y configuración. La política de Nginx se probó con Chromium en la aplicación compilada, incluyendo nonce distinto por respuesta. El perfil con aviso de PrimeNG resultó incompatible con Trusted Types y se excluyó. No se habilitó unsafe-eval ni unsafe-inline.
- GitHub Actions, CodeQL y ZAP quedan configurados, pendientes de ejecución en la plataforma. Ejecutar el workflow manual en un entorno desechable para el baseline pasivo. No se hicieron pruebas activas sobre servicios reales.

## Límites

Un XSS activo puede actuar con la identidad actual aun sin persistencia del token. La configuración, el origen y el pipeline siguen siendo activos críticos. La protección efectiva de sesión, archivos y permisos depende del backend. La SPA no valida firma criptográfica de tokens de acceso ni sustituye autorización. Se exige validación real del IdP y de los controles de cookies, CORS, CSRF, rotación y revocación. La aplicación no certifica ASVS, WCAG ni cumplimiento regulatorio.

La infraestructura debe aportar cifrado en tránsito y reposo, gestión de secretos, validación de solicitudes, rate limiting, controles de fuerza bruta, hash de contraseñas, MFA, auditoría, aislamiento entre tenants, protección frente a SQL injection, backups restaurables, control transaccional, idempotencia y análisis de ficheros.
