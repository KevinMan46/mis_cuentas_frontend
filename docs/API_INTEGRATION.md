# Integrar REST

Una API Java, Go, Python o de cualquier otro stack puede implementar el mismo contrato o usar un adaptador local de la feature. El primer destino contiene identidad. Cada entrada apis declara base, credentials y timeout en ms (500–60000). No solapar prefijos. Ejemplo con API pública adicional:

```json
[
  { "base": "/api", "credentials": true, "timeout": 12000 },
  { "base": "https://public.example.org/v1", "credentials": false, "timeout": 5000 }
]
```

Amplía connect-src por origen y CORS por método y cabeceras necesarias, incluido X-Request-ID. Los perfiles cookie/BFF exigen bases relativas para destinos con credenciales y origen externo para públicos. Una instancia usa un solo perfil. Nunca envíes un bearer a una segunda audiencia sin contrato común. Usa otro cliente aislado si cada destino exige identidad distinta. Los identificadores solo admiten caracteres seguros, sin puntos ni separadores codificados. Usa HttpParams para parámetros no sensibles.

## Contratos

Copia un snapshot OpenAPI JSON autocontenido en contracts/example.json o añade una URL HTTPS exacta a contracts/allowed.json tras revisión, define CONTRACT_URL y ejecuta `npm run contracts -- --fetch`. Revisa el diff antes de aceptar el origen y evita refs remotas no confiables. Ejecuta `npm run contracts` y `npm run contracts:check`. Los tipos se escriben en src/app/generated/api.ts. El CI compara contra la base del PR con oasdiff. En derivados sin ejemplo adapta generate.mjs, el checkout del PR y las rutas del snapshot al primer contrato nuevo.

El ejemplo usa GET items con page, limit, filter y sort, retorno {items,total}. POST items y PUT items/id reciben {name}. DELETE items/id devuelve 204. parsePage verifica respuestas desconocidas. Adapta un envelope en map antes de validar. Para 204 usa void, para binarios responseType blob. Convierte códigos de Problem Details o errores por campo mediante una tabla local de claves traducidas, sin reflejar detail ni mensajes arbitrarios. El mapping predeterminado está en core/http.ts.

Solicita int64 y decimales como texto JSON desde el origen. Después de JSON.parse un número grande ya pudo perder precisión. identifier acepta UUID y cadenas seguras. minorUnits convierte texto decimal sin redondeo a bigint con escala explícita. Serializa bigint como cadena. Usa ISO 8601 con offset para instantes y YYYY-MM-DD para fechas civiles. Distingue ausente de null y rechaza enums desconocidos en límites críticos.

Solo GET reintenta hasta dos veces para 429/502/503/504. Respeta Retry-After hasta 15 s, después entrega el error al usuario. Para mutaciones acordadas usa `new HttpContext().set(IDEMPOTENCY, crypto.randomUUID())`, reutiliza la misma clave para el mismo intento lógico y exige deduplicación en servidor.
