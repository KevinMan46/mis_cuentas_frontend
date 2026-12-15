# Mapa de archivos

```text
.github/             CI y actualizaciones
contracts/           snapshot OpenAPI, allowlist y toolchain aislado
deploy/              nginx.conf
docs/adr/            decisiones
docs/security/       riesgos y procedimientos
public/              config.json, visible para todos
scripts/             demo, generación, arquitectura y smoke
src/
  main.ts            arranque y rechazo seguro
  app/
    app.*            composición y navegación
    core/            config, policy, session, oidc, http
    layout/          estados de ruta
    shared/          idioma, formularios, formatos, paginador
    features/
      auth/          ingreso
      dashboard/     accesos
      example/       CRUD extraíble
      files/         transferencia opcional
    generated/       tipos del ejemplo
tests/e2e/           Chromium y axe
Dockerfile           compilación y runtime
compose.yaml         ejecución local
```

Las pruebas Vitest se ubican junto al código. Los derivados sin ejemplo omiten su ruta, componentes, tipos, snapshot y pruebas específicas.
