# 11. Un módulo financiero con precisión exacta

Aceptada el 15 de diciembre de 2026 para el producto derivado.

Una sola funcionalidad lazy permite reutilizar el editor y los saldos sin dependencias cruzadas ni un estado global persistente. Los componentes de presentación separan las tablas y el resumen. Se conserva el stack, los lockfiles y la decisión visual 002.

El servidor emite ID enteros y decimales de texto. BigInt, minorUnits y el lexema original del analizador JSON evitan redondeo sin dependencias nuevas. En clientes antiguos se rechazan identificadores numéricos inseguros. Un contrato futuro con IDs de texto eliminaría esta restricción.

El resumen local requiere múltiples peticiones. Se limita la carga automática y se oculta el agregado incompleto. Para mayor volumen se recomienda agregación en servidor. Para revertir la versión se restaura la imagen y la configuración anteriores compatibles con el mismo contrato. No hay migraciones frontend.
