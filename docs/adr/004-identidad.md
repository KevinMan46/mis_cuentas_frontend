# 4. Autenticación

Aceptada el 14 de diciembre de 2026.

## Contexto

La plantilla desconoce el sistema de identidad del producto.

## Decisión

Separar Session, Access y transporte. Elegir un perfil explícito por runtime y aislar la biblioteca OIDC.

## Consecuencias

Los tokens bearer no sobreviven a recargas. Para continuidad preferir BFF o cookie con controles servidor.
