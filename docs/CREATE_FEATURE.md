# Crear una funcionalidad

1. Acuerda endpoint, dato mínimo, estados vacíos, permisos de lectura y escritura y tratamiento de errores con el servidor. Versiona el contrato y añade una prueba de respuesta inválida.
2. Ejecuta `npm run ng -- generate component features/catalog/catalog`. Mantén estado, adaptador y modelos locales junto a la vista. Usa HttpClient con la base registrada. Para filtros transforma cambios en observable, aplica debounceTime, distinctUntilChanged y switchMap.
3. Añade una ruta loadComponent con guard de lectura. Si el módulo se activa por configuración, añade la clave al validador de features y a los textos de Ui. El menú deriva de las capacidades y permisos. Comprueba también el permiso en cada operación.
4. Usa Typed Forms, nonBlank y available solo si hay una verificación remota legítima. Prueba navegación con cambios sin guardar, cancelación, sesión nueva, 403 y teclado. Ejecuta npm run check.

Para una tabla remota usa page desde 1, offset(page,size) para offset/limit o conserva el cursor opaco y una pila de cursores anteriores. Reinicia la navegación cuando cambie el filtro. Sin total, desactiva Siguiente según la respuesta y evita mostrar número de páginas. Orden y filtros locales solo para colecciones acotadas. Mide antes de virtualizar.
