# angular-template-frontend

SPA modular para iniciar un portal administrativo. Incluye acceso, panel, permisos y registros de ejemplo. El español es el idioma inicial. La demostración funciona sin servicios externos.

## Inicio en local

Usa Node 24.24.0 y npm 11. En PowerShell puedes usar npm.cmd si la política bloquea npm.ps1.

```sh
npm ci --ignore-scripts
npm ci --prefix contracts --ignore-scripts
npx playwright install chromium
npm start
```

Abre http://localhost:4200. Usa solo datos de prueba. Cualquier usuario y contraseña no vacíos sirven en local. El usuario `reader` carece de permisos. Las sesiones y registros desaparecen al reiniciar el servidor. No expongas el servidor de desarrollo.

Para validar, detén el servidor y ejecuta `npm run check`. Para iniciar un producto usa `npm run bootstrap -- --name mi-portal --brand teal --auth cookie --features files`. La salida queda en `products/mi-portal`.

## Antes de publicar

`npm run build` genera `dist/angular-template-frontend/browser`. El servidor de demostración se excluye de la imagen. Sustituye el contrato de ejemplo y configura el backend real. La imagen sin API permite ver el acceso y rechaza las operaciones privadas.

- [Instalación y comandos](docs/DEVELOPMENT.md) · [Aprender Angular](docs/ANGULAR_GUIDE.md)
- [Arquitectura](docs/ARCHITECTURE.md) · [Mapa](docs/PROJECT_STRUCTURE.md) · [Crear producto](docs/CREATE_PROJECT.md) · [Crear funcionalidad](docs/CREATE_FEATURE.md)
- [REST](docs/API_INTEGRATION.md) · [Identidad](docs/AUTHENTICATION.md) · [Permisos](docs/AUTHORIZATION.md) · [Capacidades](docs/CAPABILITIES.md)
- [Pruebas](docs/TESTING.md) · [Despliegue](docs/DEPLOYMENT.md) · [Lista de producción](docs/PRODUCTION_CHECKLIST.md)
- [Compatibilidad y licencias](docs/COMPATIBILITY.md) · [Informe de entrega](docs/REPORT.md) · [Seguridad](SECURITY.md)

La base utiliza HTML semántico, Tailwind y PrimeIcons. PrimeNG 22 requiere licencia y una evaluación de compatibilidad con Trusted Types por producto. Ver [sistema visual](docs/DESIGN_SYSTEM.md).
