# Crear un producto

Desde una copia limpia del starter con dependencias instaladas ejecuta uno de estos comandos. Cada nombre se reserva una sola vez.

```sh
npm run bootstrap -- --name portal-interno --title "Portal interno" --auth bff --api /api --language es --brand teal --features files
npm run bootstrap -- --name portal-demo --features example,files --auth bearer
npm run bootstrap -- --name portal-sso --auth oidc --issuer https://id.example.org/realms/app --client portal-web
```

Nombre de 2 a 48 caracteres en minúsculas, números y guiones, con primera letra. La salida es products/nombre. Nunca elijas un proyecto existente. El generador restringe los archivos de entrada, rechaza enlaces simbólicos y escribe en modo exclusivo. Usa una fuente revisada, sin datos privados. La revisión en template-origin.json es el SHA-256 de archivos fuente y rutas, independiente de Git. Mueve el producto a su propio repositorio para evolucionar por separado.

Valores iniciales: perfil cookie, idioma es, marca indigo, API /api y ninguna funcionalidad opcional activa. Alternativas de idioma y marca son en y teal. Solo `example` conserva el módulo y su contrato. `files` habilita la ruta de archivos. Los demás perfiles documentados se incorporan manualmente. Usa config.json para añadir orígenes HTTPS adicionales. Ajusta Nginx y CSP antes de cambiar prefijos.

Entra al directorio nuevo y sigue README. Sustituye las rutas públicas de referencia por contratos acordados. La demostración local siempre usa cookies. Verifica el perfil real fuera del mock. Examina el diff de seguridad al importar mejoras del starter, sin actualizar en bloque otros productos.
