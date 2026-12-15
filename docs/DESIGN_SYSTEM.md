# Sistema visual

src/styles.css centraliza fondo, papel, texto, contraste, acento, tinte, radios, sombra, espaciado y transición. Configura name y brand (indigo o teal) en tiempo de ejecución. Sustituye la marca geométrica en .mark y la ilustración en login. El tema system escucha cambios del sistema. Tailwind compone la disposición. Las capas se ordenan theme, base, primeng, components, utilities. La ilustración aparece desde 860 px y la navegación lateral desde 960 px.

Usa input con type text, password, number, date, radio, checkbox o file y select, vinculados a controles tipados. Para importes o porcentajes exactos conserva texto con inputmode decimal y escala explícita. Datalist es suficiente para sugerencias acotadas. Para importes y fechas prueba todos los locales. El ejemplo usa diálogo nativo, tabla, selección, paginador, estado vivo, confirmación y progreso. No hay motor CRUD ni biblioteca de toasts.

## Integración opcional PrimeNG

Solo tras confirmar licencia y términos de distribución. El aviso de licencia sin configurar intentó asignar TrustedHTML en Chromium y rompió el inicio. En una rama de producto con licencia instala `npm install primeng@22.1.6 @primeuix/themes@3.1.1 @angular/cdk@22.3.3`. Sigue la [instalación oficial](https://primeng.dev/installation) y configura la licencia según el proveedor. Añade a los providers de configuration:

```ts
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
const prime = providePrimeNG({
  csp: { nonce: document.querySelector('app-root')?.getAttribute('ngCspNonce') ?? undefined },
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: '.dark',
      cssLayer: { name: 'primeng', order: 'theme, base, primeng, components, utilities' },
    },
  },
});
```

Importa ButtonDirective de primeng/button e InputText de primeng/inputtext en las vistas que necesiten pButton y pInputText. Repite check y smoke con nonce, Trusted Types, axe y presupuesto. Si hay incompatibilidad bloquea la activación y revierte el cambio y sus lockfiles. El perfil comercial queda documentado, fuera del build base.
