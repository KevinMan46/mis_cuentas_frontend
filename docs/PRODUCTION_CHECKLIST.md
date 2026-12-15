# Puerta de producción

- [ ] Responsable identifica producto, versión, licencia, flujo de datos y normativa.
- [ ] Sin demo, fixtures, secretos, mapas de fuentes ni ejemplo innecesario.
- [ ] Config pública y contratos aprobados. Destinos HTTPS, proxy restringido y CORS mínimo.
- [ ] Probar identidad, callback, expiración, logout remoto, MFA, CSRF, autorizaciones por función, objeto y tenant contra backend real.
- [ ] Revisar cookies, CSP, nonce, TLS, logs de proxy, rutas profundas y caché del CDN en el dominio de destino.
- [ ] Ejecutar check y CI, revisar SBOM, firmas, licencias, secretos, SAST, escaneo de imagen y DAST autorizado.
- [ ] Completar accesibilidad manual, navegadores objetivo, rendimiento, privacidad, retención y recuperación.
- [ ] Verificar digest, configuración anterior, rollback, alertas, canal privado y aprobación de despliegue.
