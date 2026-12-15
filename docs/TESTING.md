# Pruebas y evidencia

`npm run check` exige dos instalaciones ci, Chromium y puerto 4311 libre. Los tests de cobertura V8 ejercitan servicios, políticas, vistas y HTTP de prueba. Se exige al menos 80 % global de líneas y sentencias. Revisa funciones y ramas por separado. La métrica cubre archivos instrumentados por Angular, sin mezclar E2E ni scripts Node. Ejecuta `npm run ng -- test --watch=false --include=src/app/core/http.spec.ts` para enfocar transporte.

Tras build, `npm run e2e` inicia el servidor local, revisa la SPA real y lo detiene. Si falla inspecciona test-results sin publicar datos. Para reproducir la prueba del derivado, crea un nombre nuevo sin example, instala y ejecuta build y e2e en su carpeta. `npm run test:generator` ensaya entradas inválidas y colisiones.

El smoke del contenedor requiere PORT apuntando al puerto publicado y `node scripts/smoke.mjs`. Las pruebas locales no reemplazan contratos reales, validación de CSRF por servidor, callbacks del proveedor, API cross-origin, navegadores adicionales, concurrencia o pruebas manuales de accesibilidad.
