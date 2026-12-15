# 3. Estado local

Aceptada el 14 de diciembre de 2026.

## Contexto

La vista y las peticiones tienen ciclos de vida distintos.

## Decisión

Signals para estado, computed para proyecciones y RxJS para concurrencia y cancelación.

## Consecuencias

El estado se pierde al salir de la vista. Solo incorporar caché con límites e invalidación por sesión.
