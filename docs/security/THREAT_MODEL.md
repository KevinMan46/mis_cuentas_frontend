# Riesgos de Mis Cuentas

| Amenaza      | Control                                                                   | Riesgo residual y seguimiento                                                                          |
| ------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Suplantación | Token opaco en memoria, verificación remota y caducidad                   | Si falla logout la sesión remota puede continuar. Avisar y verificar revocación en preproducción.      |
| Manipulación | Validación de ID, decimales y relaciones, POST sin reintentos             | Respuesta perdida puede implicar escritura confirmada. Revisar historial y solicitar idempotencia.     |
| Repudio      | ID de petición y verificación de estado HTTP                              | No hay auditoría funcional en la SPA. Mantener registros de seguridad del servidor sin datos privados. |
| Divulgación  | CSP, Trusted Types, sin caché privada, destinos autorizados y cancelación | Revisar logs de gateway, extensiones y dispositivos compartidos.                                       |
| Denegación   | Timeout, paginación limitada, GET con reintentos acotados                 | Limitar tráfico por IP y monitorizar consultas agregadas.                                              |
| Elevación    | Guards con permiso explícito y autorización FastAPI                       | Revalidar permisos por recurso si se amplía el modelo de administrador único.                          |

## Vercel y el origen financiero

Una rama puede modificar sus propias reglas. Solo main tiene despliegue Git habilitado y el build rechaza Preview. El responsable debe restringir colaboradores y despliegues manuales, revisar forks y proteger main fuera del repositorio. Nunca iniciar sesión desde una URL de revisión. Cada recurso requiere autorización en FastAPI.

El proxy añade un segundo punto de caché y registro. Verificar Host, no-store en ambos proyectos, ausencia de HIT, eliminación de cookies y límites por IP después de cada cambio. Las rutas de detalle exponen identificadores en historial y registros de acceso. Evitar dispositivos compartidos y limitar retención. Ver [procedimiento y reversión](../VERCEL_DEPLOYMENT.md).

## Referencia de la plantilla

# STRIDE · límites y flujos

Un operador publica JS y configuración en el origen HTTPS. Visitantes, usuarios y extensiones controlan el navegador. Este cruza la frontera del servidor al enviar identidad y entradas a API/BFF o al redirigir al IdP. Respuestas, documentos y parámetros son datos no confiables. Otros límites son registro npm → CI → imagen → CDN y desarrollador → servidor local.

| Amenaza y activo                           | Control previsto                                                | Riesgo residual y responsable    |
| ------------------------------------------ | --------------------------------------------------------------- | -------------------------------- |
| S suplantar identidad o emisor             | PKCE, HTTPS, sesión breve, MFA en IdP                           | equipo comprometido, IAM         |
| T alterar configuración, paquetes o objeto | lock, revisión, allowlist y validación servidor                 | origen comprometido, plataforma  |
| R negar cambios                            | correlación y auditoría servidor con actor verificado           | logs incompletos, operaciones    |
| I divulgar tokens, datos, archivos         | CSP, no-store, memoria, minimización                            | XSS activo o extensión, frontend |
| D saturar API                              | límites servidor, timeout, cancelación                          | ataque distribuido, plataforma   |
| E elevar rol o cruzar tenant               | rechazo por defecto, autorización por objeto y función servidor | política mal definida, dominio   |

Revisar al cambiar flujos, proveedor o clasificación. En sectores regulados añadir evaluación de impacto, segregación, evidencia de auditoría, retención y pruebas independientes.
