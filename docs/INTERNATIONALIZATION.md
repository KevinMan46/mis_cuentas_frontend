# Idioma y región

Ui ofrece pares es/en con cambio inmediato. Al añadir claves incluye ambos textos y prueba expansión en menú móvil. El efecto actualiza lang. Para otro idioma amplía Config, validador, generador, selector y catálogo, añade dir y estilos lógicos para RTL y revisa orden de iconos y tablas. No persiste preferencias.

display(locale) expone Intl para plurales, números, moneda de unidades enteras y fechas con zona IANA explícita. No supongas que el idioma define moneda, decimales o zona. Para montos fraccionarios formatea desde una representación decimal exacta del producto. Prueba vacío frente a cero, fechas en cambio de día, horario de verano y grupos de dígitos.
