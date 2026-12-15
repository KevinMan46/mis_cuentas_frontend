# Despliegue

## Nginx estático y Docker

`npm run build` produce browser/ con archivos estáticos. En un Nginx dedicado instala el contenido en /usr/share/nginx/html, usa deploy/nginx.conf con módulo http_sub, comprueba nginx -t y termina TLS en un borde que fuerce HTTPS. Reserva /api para el backend en el borde. Sin backend Nginx devuelve 404. Para otra base configura también su exclusión del fallback.

```sh
docker compose config -q
docker compose up -d --build
node scripts/smoke.mjs
docker compose down
```

Compose publica solo 127.0.0.1:8080. El contenedor usa nginx sin root, raíz de solo lectura y /tmp temporal. /health comprueba hosting, no el backend. El montaje config.json es público y de solo lectura. El proxy debe conservar cabeceras y servir JS/CSS con MIME correcto. Nginx inyecta $request_id en cabecera y HTML por respuesta, sin cachear index ni config. No publicar CSP_NONCE como valor fijo. Solo assets con hash se conservan un año. Revisa rutas y extensiones añadidas. Prueba que un segundo GET devuelve otro nonce.

## Alternativas

| Destino                                   | Procedimiento y diferencia                                                                                                                                        |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Caddy / VPS Linux / on-premise            | Usa reverse_proxy hacia el contenedor, configura certificado válido, red privada y endurecimiento del host. En Caddy valida también la propagación de CSP.        |
| Railway / Render                          | Despliega Dockerfile, configura puerto interno 8080, health /health y TLS del balanceador. Si la plataforma exige otro puerto ajusta listen y healthcheck juntos. |
| Cloudflare Pages / Netlify                | Publica browser, excluye API de la reescritura y usa función de borde para nonce y cabeceras. Revisa caché CDN por ruta.                                          |
| AWS / Azure / Google Cloud / Oracle Cloud | Usa contenedor tras balanceador o almacenamiento privado con CDN, HTTPS, control del origen, regla SPA y función de borde. Revisa logs y regiones.                |

En hosting puramente estático sin sustitución elimina el marcador de nonce y genera hashes CSP por build de estilos inline necesarios o extrae todo el CSS. Probar sobre el destino antes de liberar. El host de archivos sin cabeceras configurables no cumple este perfil. COOP y CORP pueden interferir con autenticación o recursos externos. Evalúa COEP solo si necesitas aislamiento entre orígenes.

Despliega por digest, conserva imagen, configuración y checksums previos. Publica assets antes del HTML, prueba health, acceso y rutas profundas. Ante regresión restaura imagen y configuración juntas, invalida index/config y conserva chunks anteriores durante la transición. No hay publicación automática.
