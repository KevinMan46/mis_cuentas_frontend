# Actualizar con seguridad

Usa SemVer para la plantilla. Cambios incompatibles requieren major, guía de transición y aviso durante una versión menor salvo emergencia. Se mantiene la última minor del major activo. Cada producto fija su revisión y decide cuándo adoptar cambios. Revisar semanalmente dependencias y tratar alertas altas o críticas según SECURITY.md.

1. Crea rama, registra lockfiles, revisión de origen, producto de prueba y digest previo. Ejecuta check y conserva métricas.
2. Consulta ng update y la [guía de migración](https://angular.dev/update-guide). Actualiza un major cada vez con `npm run ng -- update @angular/core@N @angular/cli@N` reemplazando N. Lee migraciones y deprecaciones de CLI y compilador. Alinea Node, TS, RxJS y peers sin flags de fuerza.
3. Actualiza Tailwind/PostCSS, pruebas, generador aislado y OAuth en cambios separados. Revisa licencias incluso en versiones menores, especialmente de la familia Prime. Comprueba lockfiles, npm ls, signatures, SBOM y diffs OpenAPI.
4. Ejecuta check, derivados, prueba del IdP, regresión visual y Docker. Revisa tamaño, accesibilidad y cabeceras. Registra la decisión en CHANGELOG. Si falla restaura código, dos locks, imagen y configuración previos, reinstala por ci y vuelve a probar.
