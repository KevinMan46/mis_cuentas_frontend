# Publicar la SPA

1. Ejecuta npm run check, docker compose config -q y npm run docker desde el producto. Valida `docker run --rm --entrypoint nginx mis-cuentas-frontend:local -t`.
2. En la red privada de Compose registra FastAPI con alias DNS backend y puerto interno 8000. Si está en otro proyecto de Compose conecta ambos servicios a una red Docker común mediante la configuración de infraestructura. El compose entregado solo define web. Conserva MariaDB en una red privada separada. Autoriza el dominio público en trusted_hosts de FastAPI.
3. Ejecuta `docker compose up -d --build web`. El servicio expone 127.0.0.1:8080. Termina TLS en el proxy autorizado del mismo host, restringe Host al dominio del producto, redirige HTTP a HTTPS y conserva Host y Authorization. Usa un canal protegido para cualquier salto fuera de la red privada de confianza. Revisa límites por IP en el proxy porque FastAPI podría ver únicamente la dirección del proxy.
4. Ejecuta `node scripts/smoke.mjs`. Verifica /health, login, una lectura autenticada y logout en preproducción. Comprueba que errores de API nunca devuelvan HTML de la SPA. El health check de web solo prueba Nginx. Supervisa también la disponibilidad del backend. Conserva el digest anterior y su config.json para reversión.

Nginx usa DNS interno de Docker, envía /api/v1/ al destino fijo backend:8000 y rechaza el resto de /api. El runtime sin root usa /tmp, CSP con nonce por documento, Trusted Types, no-store en API y configuración, y caché inmutable en recursos versionados. Evita registrar cuerpos, identificadores o cabeceras privadas en la infraestructura.

## Dos orígenes

Para https://cuentas.example y https://api.example usa base https://api.example/api/v1 exclusivamente con credentials true para habilitar Bearer. Cambia solo connect-src a `connect-src 'self' https://api.example`. Configura trusted_hosts con api.example y cors_allowed_origins con https://cuentas.example. Permite GET, POST, PATCH, DELETE y preflight OPTIONS. Admite Authorization, Content-Type y X-Request-ID. El CORS actual de FastAPI admite X-Correlation-ID pero omite X-Request-ID. Hace falta autorizar esta cabecera en el backend o en un gateway que gestione CORS antes de separar dominios. Mantén las cookies omitidas, sin comodines ni redirecciones. La entrega usa un único origen.
