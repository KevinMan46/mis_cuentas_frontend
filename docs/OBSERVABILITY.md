# Observabilidad

transport genera X-Request-ID aleatorio por solicitud. Conserva correlación de reintentos y exige que el backend trate ese valor como no confiable. El ErrorHandler navega a /error y solo con observability activo registra una marca local client-error. No hay exportador automático ni auditoría confiable en el navegador.

Para evaluar rendimiento usa perfil móvil con red y CPU limitadas. Registra LCP, INP y CLS en flujos principales, tiempo de carga y memoria tras ciclos de login/logout y descargas. Compara percentil 75 y presupuestos con la versión previa. Para telemetría remota exige consentimiento cuando corresponda, muestreo limitado, retención aprobada y lista positiva de nombres de operación, duración agregada y estado. Excluye textos, URL completas, identidad, cabeceras y cuerpos.
