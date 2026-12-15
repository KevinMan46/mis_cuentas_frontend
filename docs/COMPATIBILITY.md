# Matriz comprobada

| Pieza                                                                          | Versión                   | Uso                                             |
| ------------------------------------------------------------------------------ | ------------------------- | ----------------------------------------------- |
| Node / npm                                                                     | 24.24.0 / 11.21.3         | LTS aislado, lock v3                            |
| Angular common, compiler, core, forms, platform-browser, router y compiler-cli | 22.3.3                    | SPA standalone, formularios y AOT               |
| CLI / build                                                                    | 22.3.1                    | Builder oficial                                 |
| TypeScript / tslib / RxJS                                                      | 6.0.3 / 2.9.1 / 7.8.2     | Tipos, helpers y flujos                         |
| angular-oauth2-oidc                                                            | 22.0.2                    | Perfil lazy Code + PKCE                         |
| Tailwind y plugin PostCSS / PostCSS / PrimeIcons                               | 4.3.5 / 8.5.35 / 7.0.0    | Estilos y glifos                                |
| Vitest y coverage-v8 / jsdom                                                   | 5.1.2 / 31.3.0            | Pruebas unitarias                               |
| Playwright / axe para Playwright                                               | 1.66.0 / 4.14.1           | Navegador y accesibilidad                       |
| ESLint / angular-eslint / typescript-eslint                                    | 10.17.0 / 22.8.0 / 8.76.0 | Análisis estático                               |
| Prettier / semver                                                              | 3.10.3 / 7.8.6            | Formato y compatibilidad                        |
| openapi-typescript / TS aislado                                                | 7.13.0 / 5.9.3            | Generación independiente del compilador Angular |

Referencia de [Angular](https://angular.dev/reference/versions) y [ciclos Node](https://nodejs.org/en/about/previous-releases). npm ls verifica los peers instalados. No usar Node 25. El lock de producción declara MIT, Apache-2.0 y 0BSD. Revisar avisos de terceros y términos antes de distribuir. PrimeNG 22.1.6, CDK 22.3.3 y temas 3.1.1 se evaluaron y retiraron de la base. El [licenciamiento PrimeUI](https://primeui.dev/licenses) distingue comunidad, comercial y OEM.
