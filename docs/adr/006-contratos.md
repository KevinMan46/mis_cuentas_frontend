# 6. Contratos

Aceptada el 14 de diciembre de 2026.

## Contexto

El generador 7.13.0 declara TS 5 y Angular requiere TS 6.

## Decisión

Mantener dos instalaciones npm versionadas. Generar tipos desde snapshot y validar datos externos en ejecución.

## Consecuencias

Se requiere un segundo ci. Unificar cuando ambos toolchains soporten el mismo compilador.
