# Arquitectura del producto

Angular standalone y zoneless. La configuración runtime validada crea el cliente HTTP y la sesión. El shell controla navegación, tema y cierre. Los guards comprueban ledger:manage antes de activar Inicio, Clientes, Cuentas, Movimientos o Ajustes. La funcionalidad ledger se carga bajo demanda.

Ledger coordina señales, lecturas cancelables, cursores y recarga tras cada mutación. Las vistas de dashboard, clients, accounts y movements reciben datos y emiten acciones. Editor utiliza formularios reactivos y un diálogo nativo. LedgerApi valida respuestas en models/records y utils/money centraliza PEN en céntimos BigInt. Los datos viven en la instancia de pantalla. El dominio no importa otras funcionalidades.

[ADR 011](adr/011-ledger.md) · [Contrato](API_INTEGRATION.md) · [Amenazas](security/THREAT_MODEL.md)
