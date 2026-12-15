# Verificación de seguridad del producto

Las pruebas del cliente cubren filtración de cabeceras, cancelación de lecturas privadas, contrato del token, error de identidad, expiración, 403 y 401. Las pruebas de navegador verifican CSP, ausencia de persistencia de sesión y bloqueo tras logout. Docker se ejecutó con usuario nginx, raíz de solo lectura, /tmp temporal y capacidades eliminadas. Se probó la conservación de Authorization con un destino de prueba interno y respuesta 403 sin caché.

Los resultados locales figuran en [el informe](../REPORT.md). Revisar [amenazas](THREAT_MODEL.md), [controles](ASVS_MATRIX.md) y [la lista de publicación](../PRODUCTION_CHECKLIST.md). No se realizaron pruebas contra la infraestructura de producción.
