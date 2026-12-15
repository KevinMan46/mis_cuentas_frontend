# Plan y continuidad · 14 de diciembre de 2026

| Fase               | Estado y decisiones                                                                                                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Análisis        | Directorio inicialmente vacío, Git inicializado. Node 25 del host no compatible. Se usó 24.24.0 en entorno temporal sin cambiar la instalación global. Arquitectura y STRIDE definidos. |
| 2. Fundación       | CLI 22 en raíz con strict y strictTemplates. Se aisló TS 5 para OpenAPI tras conflicto de peers. Build de base, 2 pruebas CLI y audit pasaron tras corregir instalación.                |
| 3. Infraestructura | Config runtime, API, idioma, errores y contrato. Se corrigió referencia a CSS de plantilla eliminada.                                                                                   |
| 4. Seguridad       | Perfiles, cancelación, destinos, permisos y CSRF. Cinco pruebas iniciales propias y auditoría correctas. Se corrigió la opción de credenciales tras aviso NG02819 en desarrollo.        |
| 5. UI y ejemplo    | CRUD remoto, formularios, filtros y layout. Primer intento PrimeNG falló con Trusted Types. Decisión 002 conserva la CSP y usa controles nativos.                                       |
| 6. Opcionales      | Archivos y cuatro perfiles implementados en cliente. OIDC probado con dobles de biblioteca. IdP y BFF reales pendientes por producto.                                                   |
| 7. Calidad         | Pruebas HTTP e integración, CI, generador y derivado. Corregidos mocks de router y OIDC y sincronización E2E. Objetivo global de líneas y sentencias superado.                          |
| 8. Entrega         | Nginx sin root, Docker, smoke y documentación. Escaneo de Alpine motivó parche explícito de BusyBox. Resultados en docs/REPORT.md.                                                      |

Las validaciones se realizaron progresivamente y en conjunto. No se ejecutó la matriz completa de CI en cada fase. El servidor de demo solo se ejecuta localmente. No se han realizado commits, publicación en GitHub ni despliegue externo.

## Continuación

- Evaluar licencia de distribución del código propio y decidir si un producto requiere PrimeNG con licencia.
- Ejecutar los jobs remotos, verificar callbacks, revocación y autorización real antes de publicar.
- Medir rendimiento y accesibilidad con dispositivos y lectores reales. Revisar el catálogo antes de implementar extensiones.
- Consultar README, docs/REPORT.md y docs/security/SECURITY_REPORT.md. Repetir npm run check tras cambios y smoke si se modifica hosting.
