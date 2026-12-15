# Perfiles de sesión

Selecciona un perfil en auth.profile. Un valor desconocido o una ruta requerida ausente impide el arranque. Las rutas son relativas a apis[0].base, sin parámetros. Configura solo operaciones reales. Todos los perfiles consultan identity por GET y exigen este formato mínimo, con expires como fecha futura en milisegundos Unix:

```ts
type User = {
  name: string;
  roles: string[];
  permissions: string[];
  scopes: string[];
  claims: Record<string, string>;
  expires: number;
};
```

- **cookie**. GET csrf establece una cookie legible XSRF-TOKEN. POST login recibe {username,password} y el servidor fija una cookie de sesión separada HttpOnly y Secure con SameSite acorde al flujo, Path limitado y sin Domain amplio. Validar token firmado ligado a sesión, Origin y cabecera X-XSRF-TOKEN en toda escritura, incluso login/logout. Angular envía la protección al mismo origen. No usar GET para mutaciones. Una recarga intenta restaurar la identidad.
- **bff**. Igual que cookie, pero una navegación a login inicia el flujo de identidad en servidor. El BFF controla callback, PKCE, state, nonce, rotación, tokens y redirección final a /. Restringe el proxy a combinaciones de host, ruta y verbo predefinidas, elimina cabeceras aportadas por el usuario y valida cada recurso. Preferible para datos de alta sensibilidad.
- **bearer**. POST login recibe el formulario del producto, responde {token:string}. No es un grant OAuth de contraseña. El token opaco o JWT vive solo en memoria. Se pierde al recargar. El backend valida integridad, emisor, expiración, audiencia y revocación. No se extraen permisos del token en cliente.
- **oidc**. Registra cliente SPA público con callback exacto https://portal.example.org/login, configura issuer HTTPS, clientId, scope con openid e identity. Autoriza descubrimiento, JWKS y token en CORS y connect-src. angular-oauth2-oidc usa código con PKCE, validación de estado, nonce y emisor. Solo nonce y verificador de la transacción sobreviven a la redirección en sessionStorage. Evita logs de query en el proxy. No se pide offline_access. La API verifica el access token. Prueba issuer y endpoints reales antes de habilitar. La validación estricta de descubrimiento puede requerir un BFF cuando un proveedor publica endpoints con otras bases, por ejemplo Entra multitenant. No se ha certificado interoperabilidad con ningún IdP.

## Cierre y renovación

La sesión se vacía y cancela solicitudes al salir o vencer. Un 401 obliga a volver a ingresar, 403 mantiene la sesión. logout es un POST de producto cuando está configurado, obligatorio en cookie/BFF. Debe invalidar la sesión remota. El cierre local de OIDC no cierra la sesión del proveedor. El contrato opcional renew se usa manualmente para cookie, BFF o bearer, con una sola promesa en vuelo y sin ciclos automáticos. Devuelve nuevo token para bearer. Si falla la revocación puede persistir una sesión remota. No simules éxito servidor.

Para probar cada cambio: login, recarga, expiración durante escritura, callback inválido, CSRF ausente, 401, 403, logout y segundo usuario. Para retirar un perfil cambia config, revoca sesiones y elimina destinos, permisos y callbacks del proveedor anterior.
