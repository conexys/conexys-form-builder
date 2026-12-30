# Temas y estilos

Los estilos de `<FormRender />` se importan una vez y se personalizan con **variables CSS** con prefijo `--cfb-`.

```ts
import '@conexys/form-builder/styles.css'
```

## Variables

| Variable                       | Por defecto                                       | Uso                                     |
| ------------------------------ | ------------------------------------------------- | --------------------------------------- |
| `--cfb-font-family`            | `system-ui, -apple-system, 'Segoe UI', Roboto, …` | Tipografía del formulario               |
| `--cfb-font-size`              | `0.95rem`                                         | Tamaño base                             |
| `--cfb-color-text`             | `#1b1f24`                                         | Texto                                   |
| `--cfb-color-muted`            | `#5b6470`                                         | Ayuda y texto secundario                |
| `--cfb-color-bg`               | `#ffffff`                                         | Fondo de controles                      |
| `--cfb-color-border`           | `#c9d1da`                                         | Bordes                                  |
| `--cfb-color-primary`          | `#2563eb`                                         | Color de acción (botones, foco, checks) |
| `--cfb-color-primary-contrast` | `#ffffff`                                         | Texto sobre color primario              |
| `--cfb-color-error`            | `#b42318`                                         | Errores y bordes inválidos              |
| `--cfb-color-error-bg`         | `#fef3f2`                                         | Fondo de control con error              |
| `--cfb-color-focus`            | `#2563eb`                                         | Foco                                    |
| `--cfb-radius`                 | `8px`                                             | Radio de esquinas                       |
| `--cfb-border-width`           | `1px`                                             | Grosor de borde                         |
| `--cfb-spacing`                | `1rem`                                            | Separación entre campos                 |
| `--cfb-gap`                    | `0.375rem`                                        | Separación interna de un campo          |
| `--cfb-field-max-width`        | `100%`                                            | Ancho máximo de cada campo              |
| `--cfb-focus-ring`             | halo difuminado con `--cfb-color-focus`           | Anillo de foco                          |

## Tema propio

```tsx
<FormRender definition={definition} theme="mi-marca" />
```

```css
.cfb-theme-mi-marca {
  --cfb-color-primary: #7c3aed;
  --cfb-color-focus: #7c3aed;
  --cfb-radius: 12px;
  --cfb-font-family: 'Inter', system-ui, sans-serif;
}
```

El paquete incluye un tema de ejemplo, `cfb-theme-conexys`:

```tsx
<FormRender definition={definition} theme="conexys" />
```

## Disposición

`layout` añade una clase al `<form>` (`cfb-layout-vertical`, `cfb-layout-horizontal`, `cfb-layout-inline`):

- `vertical` (por defecto): label encima del control.
- `horizontal`: label a la izquierda en campos simples (los grupos conservan su estructura de fieldset).
- `inline`: campos en fila, con salto de línea y acciones al final.

## Clases principales

| Clase                                            | Elemento                                  |
| ------------------------------------------------ | ----------------------------------------- |
| `.cfb-form-wrapper`                              | Contenedor exterior; define las variables |
| `.cfb-form`                                      | `<form>`                                  |
| `.cfb-field`                                     | Contenedor de cada campo                  |
| `.cfb-label` / `.cfb-required`                   | Etiqueta y marca de obligatorio           |
| `.cfb-input` / `.cfb-select` / `.cfb-textarea`   | Controles                                 |
| `.cfb-option` / `.cfb-options` / `.cfb-checkbox` | Opciones de grupos y casilla              |
| `.cfb-description` / `.cfb-error`                | Ayuda y error                             |
| `.cfb-button` / `.cfb-button--primary`           | Botones                                   |
| `.cfb-header` / `.cfb-paragraph`                 | Contenido no editable                     |

Si necesitas personalizar más allá de las variables, puedes sobrescribir estas clases en tu CSS; los nombres son estables dentro de la versión 1.
