# Mis Cuentas · 15 diciembre 2026

## Preparación para Vercel · 23 diciembre 2026

Implementados el proxy fijo, las reglas de SPA y caché, la CSP estática y la restricción de builds a main en producción. Ver [ADR 012](docs/adr/012-vercel.md) y [guía](docs/VERCEL_DEPLOYMENT.md).

Se verificaron npm ci, localhost con API simulada, Docker y Nginx con Chromium. La cadena npm run check pasó en una copia limpia con 38 pruebas unitarias, 11 escenarios Playwright y una prueba del generador. En el directorio original Prettier señaló un archivo local ignorado por Git bajo .github/modernize/.runtime. Ambas sondas de salud públicas respondieron 200.

Pendientes de autorización y despliegue real: CI remoto, dominio, revisión de permisos de publicación y Preview, TLS, Host, cabeceras y caché en ambos proyectos, revocación, dispositivos reales y reversión. No se probó la API financiera real.

## Plan original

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
