# 1. Monolito modular

Aceptada el 14 de diciembre de 2026.

## Contexto

Las aplicaciones pequeñas y grandes comparten el mismo punto de partida.

## Decisión

Agrupar por feature con rutas lazy e imports unidireccionales comprobados por AST.

## Consecuencias

Permite mover límites por demanda. Reevaluar cuando existan equipos con despliegues independientes.
