# Autorización

Access.allows combina todas las condiciones suministradas. Una política vacía se rechaza. guard() protege la sesión del panel y guard({permission:'example.read'}) exige lectura de registros. Escritura necesita example.write. Archivos usan files.read y files.write. Roles, scopes y pares claim/valor proceden de identity. Para ABAC provee el token ABAC con una función (identidad,recurso) y pasa resource en la política. Si falta la función, se rechaza el recurso.

El navegador es modificable. Ocultar un botón ayuda al usuario y no impide invocar la API. El servidor debe autorizar el sujeto, tenant, función y objeto en cada llamada, incluyendo acciones masivas. Cambiar identificadores puede producir IDOR/BOLA. Invocar funciones administrativas directamente puede producir BFLA. Evita elevación mediante parámetros manipulados, valida listas de campos y rechaza asignación masiva. Prueba dos identidades y dos tenants con datos sintéticos.
