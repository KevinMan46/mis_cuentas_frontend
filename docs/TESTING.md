# Verificación

Instala ambas dependencias con npm ci y npm ci --prefix contracts. Instala Chromium con `npx playwright install chromium`. Ejecuta `npm run test` para Vitest y `npm run check` para formato, lint, tipos, arquitectura, contratos, cobertura, build, Playwright, generador y auditorías. El mínimo global es 80 % en líneas y sentencias. Para repetir solo el navegador usa `npm run build` y `npm run e2e`.

Playwright sirve el build con CSP en 127.0.0.1:4311. Las rutas simuladas viven en tests/e2e. Las pruebas comprueban login, expiración, edición, movimientos consecutivos, 409, saldo, cierre, foco, teclado, axe y anchos de 320 a 1440 px.

Para repetir la integración adicional desde el producto en PowerShell con Docker y el entorno del backend instalado

```powershell
$backend = Resolve-Path ../../fastapi/mis_cuentas
& "$backend/.venv/Scripts/python.exe" -B tests/isolated.py $backend
```

El script crea una MariaDB 11.4 temporal en memoria con puerto aleatorio de loopback, inicializa tablas con los modelos SQLAlchemy, provisiona un administrador efímero e inicia la aplicación FastAPI original. Playwright redirige las peticiones del flujo a ese puerto. Al terminar se detienen el servidor y el contenedor. No se conecta a bases existentes. Esta prueba no valida migraciones Alembic, TLS público ni la infraestructura de producción.
