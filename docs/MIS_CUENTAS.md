# Usar Mis Cuentas

## Preparación

En el repositorio FastAPI sigue su guía docs/MIS_CUENTAS.md para configurar MariaDB, aplicar migraciones y aprovisionar el administrador. Usa una cuenta de aplicación con privilegios mínimos y mantén las credenciales fuera del frontend. Con la instalación del backend ya preparada ejecuta `uv run --no-sync python -m app` allí. Desde la raíz del producto sigue los [comandos de desarrollo](../README.md). El proxy de Angular conserva /api/v1 y apunta a 127.0.0.1:8000. Si el servidor falla, revisa su disponibilidad y el puerto.

Ingresa con el usuario que se aprovisionó. La sesión se pierde al recargar. En Ajustes consulta el vencimiento en Lima, cambia el tema o cierra sesión. En móvil abre Menú para cambiar de sección.

## Operación diaria

1. En Inicio pulsa Nuevo cliente. Nombres y apellidos son obligatorios al crear. El teléfono es opcional. Busca por esos datos entre las filas cargadas. Si faltan nombres históricos, identifica al cliente por su ID.
2. Entra por el nombre y pulsa Nueva cuenta. El saldo inicial empieza en 0.00 y admite ambos signos. Editar ese valor cambia el saldo actual. Cada cuenta tiene un propietario fijo.
3. Pulsa Registrar movimiento o el signo junto al registro. Confirma el cliente y la cuenta. Con una sola cuenta y el listado completo se selecciona automáticamente. Elige Aumenta o Disminuye, escribe la magnitud sin signo, revisa el saldo estimado y guarda. Guardar y registrar otro conserva la selección y vacía los campos. El servidor calcula el saldo definitivo.
4. En Movimientos elige un cliente y, opcionalmente, una cuenta. Las búsquedas, los signos y las fechas solo filtran registros cargados. Cargar más sigue el cursor por ID descendente. Los registros importados pueden carecer de fecha y el orden de ID puede diferir del cronológico.
5. Editar permite corregir signo, monto y descripción. Para quitar un teléfono o descripción borra el texto. Eliminar exige confirmación y es definitivo. Una cuenta con movimientos o un cliente con cuentas queda protegido frente al borrado. Nunca se eliminan registros relacionados en cascada.

## Interpretar los importes

El saldo equivale al inicial más la suma de movimientos. Un positivo indica «Me debe», un negativo «Le debo» y cero «Sin pendientes». Un movimiento representa una variación de saldo. Desde cero, un encargo de −S/ 100.00 y una devolución de +S/ 25.00 dejan −S/ 75.00 a favor del cliente.

Inicio suma las cuentas por persona antes de separar Me deben y Yo debo. Si una persona tiene +100 y −80, aporta 20 a Me deben. El saldo neto resta Yo debo de Me deben. Consulta pendientes para excluir personas en cero.

Se admiten coma o punto decimal y hasta dos decimales, sin separadores de millares. El máximo inicial absoluto es 99 999 999,99 y cada movimiento va de 0,01 a 999 999,99 en magnitud. Las etiquetas admiten hasta 191 caracteres.

Si falta la respuesta de un registro, cierra el diálogo y revisa el historial de la cuenta antes de volver a enviarlo. La API carece de idempotencia. Para grandes volúmenes consulta los [límites del contrato](API_INTEGRATION.md). Sigue la [guía de despliegue](DEPLOYMENT.md) para publicar en un dominio HTTPS.
