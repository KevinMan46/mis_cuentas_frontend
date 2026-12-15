# Desarrollo

Instala las dos herramientas reproducibles desde el README. npm start levanta el mock en loopback 4311 y Angular en 4200 con proxy. Para usar tu API ejecuta `npm run ng -- serve` con proxy propio, verifica config.json y reserva el mismo origen para cookies. Usa datos sintéticos.

| npm run                     | Función                                                            |
| --------------------------- | ------------------------------------------------------------------ |
| format / format:check       | Escribir o comprobar Prettier                                      |
| lint / typecheck            | ESLint y compiladores TS de aplicación y tests                     |
| architecture                | Versiones, reglas de importación y ciclos                          |
| contracts / contracts:check | Regenerar o validar tipos                                          |
| test / coverage             | Vitest una vez, opcionalmente con V8                               |
| build / e2e                 | Crear SPA optimizada y probar esa salida                           |
| security                    | Auditar ambos lockfiles                                            |
| test:generator / bootstrap  | Probar o crear derivados                                           |
| check                       | Todas las verificaciones locales salvo Docker y escáneres externos |
| docker                      | Construir imagen local                                             |

Para depurar usa `npm run ng -- test --watch`. Reserva 4311 para Playwright. No expongas source maps de desarrollo.
