# Arquitectura

`main.ts` valida la configuración antes de arrancar. El inicializador intenta recuperar la sesión aplicable. El router carga vistas por demanda. Layout consulta Access y Ui. Cada vista administra sus datos y delega transporte en HttpClient. El servidor sigue siendo la autoridad.

```text
main → app.config → router → features → shared → core
                               ↓                 ↓
                            generated        HttpClient → API
```

El grafo de imports se revisa con el AST de TypeScript. Las rutas y proveedores raíz componen módulos. Los imports relativos cruzados entre features y los ciclos están prohibidos. El análisis cubre imports estáticos y lazy literales, no carga dinámica arbitraria. No se usa store global de datos ni caché persistente. Ver decisiones en adr/.
