# Privacidad

Recoge la identidad estrictamente necesaria para la sesión. Permisos y datos de la pantalla residen en memoria. No persistas contraseñas, identificadores, tokens, archivos ni operaciones. Solo se permite persistir preferencias no sensibles tras decisión del producto. Para OIDC se conservan temporalmente nonce y verificador en la pestaña durante la redirección. Nunca envíes tokens en URL. El código de autorización es transitorio y se limpia del historial.

El buscador GET del ejemplo solo admite un dominio de prueba no sensible. Si el término puede contener PII, acuerda una operación de búsqueda con cuerpo y sin logs antes de integrar datos reales. No enviar consultas privadas a analytics. Documenta propósito, base legal, consentimiento, residencia, eliminación y períodos de conservación del producto. Redacta por exclusión de payload, no por listas parciales de palabras prohibidas.
