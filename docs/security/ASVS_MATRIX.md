# Controles del producto

| Área       | Implementación                                                       | Evidencia                                  |
| ---------- | -------------------------------------------------------------------- | ------------------------------------------ |
| Sesión     | Bearer verificado, revocación y generación de sesión                 | core/http.spec.ts, app.spec.ts             |
| Acceso     | Guard con ledger:manage y autorización en servidor                   | core/security.spec.ts, tests/isolated.py   |
| Validación | Identificadores, céntimos y PATCH limitado                           | ledger.spec.ts                             |
| Transporte | Allowlist, CSP y proxy restringido                                   | core/http.spec.ts, scripts/smoke.mjs       |
| Lógica     | Confirmación de borrados, bloqueo de duplicados y respuesta incierta | tests/e2e/app.spec.ts, ledger.spec.ts      |
| Operación  | HTTPS, CORS y hosts                                                  | Pendiente en la infraestructura de destino |

Esta matriz expresa trazabilidad interna. No constituye certificación ASVS.

## Referencia de la plantilla

# Controles orientados a ASVS 5.0 nivel 2

Matriz por tema y capítulo, no auditoría requisito por requisito. El responsable del producto debe fijar versión y trazabilidad completa del [estándar](https://asvs.owasp.org/) con criterios de aplicabilidad.

| Área                             | Evidencia cliente                                           | Responsabilidad pendiente                                      |
| -------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------- |
| V1, V2 codificación y validación | Interpolación Angular, parsePage, forms.spec, E2E de texto  | Servidor valida reglas, parámetros y consultas parametrizadas  |
| V3 frontend                      | nginx.conf, smoke, CSRF y allowlist en http.spec            | Borde HTTPS y política CSP del destino real                    |
| V4 API                           | Tipos OpenAPI, límites por destino y HTTP sin redirecciones | Esquemas, cuotas, idempotencia y límites de respuesta          |
| V5 ficheros                      | validateFile y transfer.spec                                | Antivirus, almacenamiento aislado y análisis real              |
| V6, V7 identidad y sesión        | Session, Access, expiración E2E y limpieza                  | MFA, fuerza bruta, recuperación, revocación y rotación         |
| V8 autorización                  | guard, política denegada por defecto y menú                 | BOLA, BFLA, campos y aislamiento por tenant                    |
| V9, V10 tokens y OAuth           | Memoria, flujo de código, pruebas del adaptador             | Validar IdP, emisor, audiencia, firma, PKCE y callbacks reales |
| V11, V12 criptografía y canal    | HTTPS salvo loopback y API del navegador                    | TLS, certificados, claves, secretos y cifrado en reposo        |
| V13, V14 configuración y datos   | Configuración validada y cache no-store                     | Clasificación, retención y copias cifradas                     |
| V15 arquitectura                 | Threat model y grafo de dependencias                        | Revisión independiente y modelado por dominio                  |
| V16 errores y registros          | Mensajes cerrados y correlación sin cuerpos                 | Auditoría protegida y alertas                                  |
| V17 tiempo real                  | No incluido                                                 | Reevaluar al activar sockets                                   |

Referencias adicionales: [Angular](https://angular.dev/best-practices/security), [OWASP Top 10](https://owasp.org/www-project-top-ten/), [API Top 10](https://owasp.org/API-Security/), [Cheat Sheets](https://cheatsheetseries.owasp.org/), [Secure Headers](https://owasp.org/www-project-secure-headers/), [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700), [RFC 10017](https://www.rfc-editor.org/rfc/rfc10017.html) y [SSDF](https://csrc.nist.gov/Projects/ssdf).
