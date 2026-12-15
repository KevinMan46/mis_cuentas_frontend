# Mis Cuentas · 15 diciembre 2026

1. Producto generado con Bearer. Esquema extraído de create_app en modo testing sin conexión.
2. Adaptar sesión, proxy y navegación.
3. Implementar ledger, céntimos exactos, cursores y diálogos.
4. Probar flujos, accesibilidad, Docker y documentar evidencia y riesgos.

## Resultados

Contrato obtenido, perfil Bearer, rutas, edición financiera, pruebas y proxy implementados. Flujo verificado con FastAPI y MariaDB temporal. Revisar docs/REPORT.md antes de publicar. Pendientes de infraestructura: red y TLS, revisión del snapshot por el responsable y ejecución remota de CI.

El generador del derivado excluye PRODUCT.md de la copia inicial para evitar una colisión al escribir el nombre nuevo. La prueba enfocada pasó después del cambio. El informe recoge las verificaciones locales.

Verificación final local completada. npm run check terminó con código 0 y el proxy de Angular conservó el 401 de auth/me. No se realizó despliegue externo.

## Repositorio independiente

Mis Cuentas ocupa la raíz de KevinMan46/mis_cuentas_frontend. El proyecto Angular y npm se llama mis_cuentas_frontend. Se conserva template-origin.json como referencia histórica. Desde la raíz pasaron npm run check, las 34 pruebas unitarias, los tres escenarios de navegador y la verificación de Docker y Nginx. Tras publicar, comprobar el commit mediante una clonación limpia.
