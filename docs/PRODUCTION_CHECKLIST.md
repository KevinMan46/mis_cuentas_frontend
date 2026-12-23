# Antes de publicar Mis Cuentas

- [ ] Confirmar versión, revisión de origen, licencia y aprobación del contrato de FastAPI.
- [ ] En Docker conectar el backend por red privada. En [Vercel](VERCEL_DEPLOYMENT.md) verificar main, aislamiento de Preview, destino HTTPS fijo, Host efectivo y CORS. Mantener la base privada.
- [ ] Validar TLS, CSP estática en Vercel o nonce único en Nginx, no-store en ambas CDN y ausencia de cuerpos y cabeceras privadas en logs.
- [ ] Ejecutar check y CI. Revisar firmas, SBOM, licencias, escaneo de secretos, análisis estático, imagen y DAST autorizado.
- [ ] Confirmar autenticación, autorización por recurso, límites del login, vencimiento y revocación en el dominio de destino.
- [ ] Probar navegación y accesibilidad en dispositivos reales. Validar copias de seguridad y recuperación de la base de datos con su responsable.
