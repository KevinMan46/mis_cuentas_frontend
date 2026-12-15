# 5. Autorización

Aceptada el 14 de diciembre de 2026.

## Contexto

Cualquier usuario puede manipular datos del navegador.

## Decisión

Denegar políticas vacías, comprobar permisos visuales y exigir autorización en servidor.

## Consecuencias

Duplicar comprobaciones de UX en la API es obligatorio. Los flags no sustituyen roles.
