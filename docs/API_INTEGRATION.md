# Integración FastAPI

[Snapshot](../contracts/ledger.json) generado con el código de FastAPI del repositorio mis_cuentas, en modo testing, sin leer .env ni abrir una conexión. Para reproducirlo ejecuta desde el backend con su entorno virtual e indica una ruta temporal de salida.

```sh
python -B -c "from app.main import create_app,Settings; import json,sys; app=create_app(Settings(_env_file=None,app_env='testing',database_url='mysql+asyncmy://localhost/unused')); json.dump(app.openapi(),open(sys.argv[1],'w',encoding='utf8'),indent=2)" ledger-review.json
```

Revisa la diferencia, sustituye contracts/ledger.json con el esquema aprobado y ejecuta `npm run contracts` y `npm run contracts:check`. El generador conserva la lista de orígenes HTTPS permitidos y rechaza referencias no locales. Los tipos generados describen el transporte. Los modelos adaptan ID y cursor uint64 a cadenas con rango 1 a 18446744073709551615. HttpClient pide texto y JSON.parse recupera el lexema numérico con context.source. Si falta ese soporte se rechazan números inseguros. Nunca reformatees el snapshot con una herramienta que redondee enteros JSON.

Bajo /api/v1, clients acepta GET y POST. accounts global acepta GET. clients/{id}/accounts y accounts/{id}/inputs admiten GET y POST. clients/{id}/inputs y clients/{id}/balance admiten GET. Cada recurso individual usa GET, PATCH y DELETE. No existe listado global de movimientos. Consulta [sesión](AUTHENTICATION.md).

Las lecturas usan limit=50 y before_id. Al cargar catálogos se siguen hasta 20 páginas por listado. Si falta información quedan ocultos los totales y se pueden pedir más páginas. El historial se pagina de una en una. El cliente descarta resultados obsoletos al cambiar de selección. La paginación carece de aislamiento entre peticiones. Si hay escrituras concurrentes vuelve a consultar los datos.

Para crecer se recomienda incorporar al servidor un agregado transaccional por cliente, búsquedas paginadas, control de versión para PATCH, claves de idempotencia para POST e IDs como cadenas. Estas propuestas no son rutas activas.
