# 7. Seguridad de contenido

Aceptada el 14 de diciembre de 2026.

## Contexto

La inyección de contenido y las fugas de sesión son riesgos prioritarios.

## Decisión

Aplicar CSP, Trusted Types, nonce por respuesta, destinos normalizados y credenciales en memoria.

## Consecuencias

El hosting debe controlar la cabecera y el HTML. Cada integración externa exige nueva prueba.
