# Verificación local de Mis Cuentas · 15 de diciembre de 2026

Se generó el producto con el bootstrap de la plantilla, sin cambiar su código ni el backend. La instalación inicial con npm ci emitió avisos por Node 25 del host. La compilación y las verificaciones se ejecutaron con Node 24.24.0 temporal. No se añadieron dependencias.

- Se generó el esquema real con FastAPI y se compararon los tipos con contracts:check.
- Vitest ejecutó 34 pruebas. La cobertura alcanzó 84,35 % de sentencias y 88,76 % de líneas. Los dos mínimos siguen en 80 %.
- Playwright ejecutó tres escenarios con el build de producción. Incluyen axe, teclado, temas, vencimiento, navegación y el ciclo de un cliente con su cuenta y movimientos.
- El escenario financiero se repitió en Chromium contra FastAPI y MariaDB 11.4 desechable. Saldos comprobados en PEN desde cero, −100, −75, −70 tras editar y −100 después del borrado. También se comprobó el conflicto de eliminación, el agregado del cliente, el resumen, los filtros y logout 204.
- La compilación inicial produjo 375,82 kB con transferencia estimada de 97,62 kB. npm audit informó cero vulnerabilidades en ambos lockfiles.
- Docker build, compose config, nginx -t y smoke en Chromium pasaron. Una prueba con destino desechable en red Docker comprobó ruta, query, Bearer, estado 403 y no-store.
- La prueba del generador detectó una colisión al copiar PRODUCT.md. El derivado ahora lo genera una sola vez y la prueba verifica el nombre del producto nuevo.

Tras corregir el generador, npm run check terminó con código 0. El servidor de desarrollo se verificó en el puerto alternativo 4281 con la configuración real. GET /api/v1/auth/me sin credenciales devolvió 401 application/problem+json a través del proxy hacia 127.0.0.1:8000.

No se desplegaron recursos externos ni se usaron credenciales reales. Quedan pendientes la aprobación del snapshot por el responsable, la CI remota, las migraciones de una instalación real, TLS público y las pruebas manuales en dispositivos y lectores de pantalla. Véase [la lista previa a publicación](PRODUCTION_CHECKLIST.md).
