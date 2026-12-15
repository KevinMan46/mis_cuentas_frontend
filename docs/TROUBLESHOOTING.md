# Diagnóstico

| Síntoma                 | Acción                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| CLI rechaza Node        | Comprueba node -v y npm -v dentro del shell, usa .nvmrc y reinstala ambos locks.                                                            |
| Peer TS 5               | Ejecuta npm ci --prefix contracts. Mantén el generador aislado.                                                                             |
| Configuración inválida  | Revisa config.json, HTTPS, prefijos, issuer, auth y que la respuesta no sea HTML.                                                           |
| Ingreso sin API         | La imagen excluye el servidor local. Usa npm start en desarrollo o configura rutas reales en el proxy.                                      |
| 401 tras recargar       | Bearer solo vive en memoria. Verifica sesión en el servidor si usas cookies.                                                                |
| CSRF rechazado          | Confirma GET csrf, cookie legible, dominio, Path, SameSite y validación de cabecera. No desactives XSRF.                                    |
| CSP bloquea UI          | Comprueba que el nonce de index y cabecera coincida por respuesta y que la CDN no recicle HTML. Revisa dependencias que escriban innerHTML. |
| Playwright no inicia    | Libera 4311, instala Chromium y compila antes de ejecutar e2e.                                                                              |
| Docker no exporta capas | Verifica motor y almacenamiento, reconstruye la imagen y revisa digest sin purgar volúmenes compartidos.                                    |
