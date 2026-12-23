# Mis Cuentas

SPA privada para un administrador. El código del producto empieza en esta carpeta. La revisión de la plantilla está en [template-origin.json](template-origin.json). Las guías genéricas heredadas solo aplican cuando coinciden con la [guía del producto](docs/MIS_CUENTAS.md).

Con Node 24.24.0, npm 11 y FastAPI escuchando en 127.0.0.1:8000, para empezar en otra computadora ejecuta

```sh
git clone https://github.com/KevinMan46/mis_cuentas_frontend.git
cd mis_cuentas_frontend
npm ci
npm ci --prefix contracts
npm start
```

Abre http://localhost:4200. Se requiere el administrador configurado en el backend. Recargar la página termina el acceso local. Usa Cerrar sesión para revocar el token.

- [Uso y reglas financieras](docs/MIS_CUENTAS.md)
- [Contrato](docs/API_INTEGRATION.md) y [sesión](docs/AUTHENTICATION.md)
- [Arquitectura](docs/ARCHITECTURE.md) y [riesgos](docs/security/THREAT_MODEL.md)
- [Pruebas](docs/TESTING.md) y [despliegue](docs/DEPLOYMENT.md)
- [Publicar en Vercel Hobby desde PowerShell](docs/VERCEL_DEPLOYMENT.md)

Para continuar en una copia existente, guarda tus cambios y ejecuta `git pull --ff-only origin main` desde la raíz. Si cambiaron los lockfiles, repite las dos instalaciones. El backend se configura por separado.
