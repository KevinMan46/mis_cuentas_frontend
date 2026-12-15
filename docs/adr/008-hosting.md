# 8. Despliegue

Aceptada el 14 de diciembre de 2026.

## Contexto

Una SPA no necesita servidor de aplicación en producción.

## Decisión

Construir en Node y servir archivos mediante Nginx sin privilegios detrás de TLS.

## Consecuencias

La API requiere encaminamiento explícito. La configuración pública permite promover una imagen entre ambientes.
