# Evolución

Mantén el monolito mientras se pueda entregar coordinadamente. Evalúa NgRx si múltiples vistas necesitan transiciones complejas y trazabilidad que los servicios locales no resuelven. Considera Nx al compartir bibliotecas entre aplicaciones y necesitar un grafo de tareas. SSR requiere contenido público y métricas de descubrimiento. Kubernetes solo si operaciones necesita orquestación propia. No justifiques CQRS, persistencia o servicios separados por el número de entidades.

Microfrontends requieren equipos autónomos, entregas independientes medibles y capacidad de operar fallos parciales. Antes de dividir, acuerda compatibilidad de Angular y dependencias, shell, aislamiento de origen, autenticación central, eventos versionados sin datos sensibles, pruebas de contrato e integración, telemetría por versión y rollback separado. Prueba primero un límite de bajo riesgo.
