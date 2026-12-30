# Editor visual

> **Estado (F5):** `<FormBuilder />` completo: paleta, drag & drop, panel de propiedades, controles registrados y plugins (`controlPlugin`), `typeUserAttrs`/`typeUserEvents`, plantillas, atajos, RTL y toolbar con undo/redo, vista previa responsive y modo render.

## Uso básico

```tsx
import { useState } from 'react'
import { FormBuilder, parseDefinition, type FormDefinition } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

const initial: FormDefinition = parseDefinition([
  { type: 'text', name: 'email', subtype: 'email', label: 'Email', required: true },
  { type: 'checkbox', name: 'acepto', label: 'Acepto los términos' },
])

export function MiEditor() {
  const [definition, setDefinition] = useState(initial)
  return (
    <FormBuilder
      value={definition}
      onChange={(next) => setDefinition(next)}
      theme="conexys"
      ariaLabel="Editor de mi formulario"
    />
  )
}
```

- **Controlado** (`value` + `onChange`) o **no controlado** (`defaultValue`).
- `onChange` dispara en cada cambio de estructura o de propiedades con la nueva `FormDefinition`.
- `theme` añade `cfb-theme-<nombre>`; `options.locale`/`messages` controlan los textos del editor.

## Las tres zonas

1. **Paleta** (`Controles`): todos los tipos. **Clic** añade el campo al final y lo selecciona. **Arrastrar** lo suelta en la posición deseada del lienzo (o sobre un campo para insertarlo antes).
2. **Lienzo**: cada campo es una tarjeta con asa de arrastre, tipo, `name` y acciones (duplicar/eliminar). Arrastra desde el asa para reordenar; también funciona con teclado (dnd-kit). Clic en una tarjeta la selecciona.
3. **Propiedades**: se muestra al seleccionar un campo.

## Panel de propiedades

Campos editables (según el tipo):

| Propiedad       | Clave del modelo                                    |
| --------------- | --------------------------------------------------- |
| Etiqueta        | `label`                                             |
| Nombre (`name`) | `name` (se confirma al salir del campo o con Enter) |
| Marcador        | `placeholder` (solo tipos con placeholder)          |
| Ayuda           | `description`                                       |
| Clase CSS       | `className`                                         |
| Estilo en línea | `style`                                             |
| Obligatorio     | `required` (solo tipos con datos)                   |

### Atributos de la app (`attrs`)

Debajo hay una sección **Atributos de la app** con todos los `attrs` del campo (por ejemplo `permission`, `check`, `style`, `url`, `showPasswordToggle`, `component`…):

- Editar el valor: los números, booleanos y JSON se interpretan solos (`100` → número, `true` → booleano, `{"a":1}` → objeto; el resto queda como texto).
- Añadir: clave + valor + **Añadir atributo**.
- Quitar: botón ✕ junto a cada atributo.

Así los campos importados desde el formato de tu app conservan y permiten editar `permission` u otros metadatos sin tocar código.

## Toolbar

- **Deshacer / Rehacer** con su estado habilitado/deshabilitado.
- **Editar / Vista previa / Modo render**.
- **Limpiar** (vacía el formulario; se puede deshacer).
- **Guardar** si se pasa `onSave(definition, data)`.
- Botones extra con `options.actionButtons` (`{ id, label, className?, disabled?, onClick(definition) }`).

### Atajos de teclado

| Atajo                  | Acción                               |
| ---------------------- | ------------------------------------ |
| `Ctrl/Cmd + Z`         | Deshacer                             |
| `Ctrl/Cmd + Shift + Z` | Rehacer                              |
| `Ctrl + Y`             | Rehacer                              |
| `Ctrl/Cmd + S`         | Guardar (`onSave`, si está definido) |
| `Ctrl/Cmd + D`         | Duplicar el campo seleccionado       |
| `Escape`               | Cerrar el panel de propiedades       |
| `Delete`               | Eliminar el campo seleccionado       |

Los atajos se ignoran mientras se escribe en un input, textarea o select (ahí `Ctrl+Z` actúa sobre el texto) y están desactivados con `readOnly`.

## Vista previa y modo render

- **Vista previa**: pinta `<FormRender />` dentro del editor con selector de ancho — **Escritorio**, **Tablet** (768px) y **Móvil** (390px). Es la vista para revisar el resultado responsive sin salir del editor.
- **Modo render**: oculta toda la interfaz del editor y muestra solo `<FormRender />` a ancho completo, con un botón **Volver al editor**.
- En ambos modos la definición actual se valida y normaliza al renderizar.

## Opciones (`options`)

| Opción           | Tipo                        | Descripción                                                     |
| ---------------- | --------------------------- | --------------------------------------------------------------- |
| `locale`         | `string`                    | Idioma del editor (`es` por defecto)                            |
| `messages`       | `I18nOverrides`             | Sobrescritura de textos                                         |
| `theme`          | `string`                    | Tema (también se puede pasar como prop `theme`)                 |
| `readOnly`       | `boolean`                   | Desactiva paleta, arrastre, panel, toolbar de edición y atajos  |
| `showToolbar`    | `boolean`                   | Oculta la toolbar (por defecto `true`)                          |
| `historyLimit`   | `number`                    | Límite de entradas de undo/redo (por defecto 100)               |
| `actionButtons`  | `FormBuilderActionButton[]` | Botones extra en la toolbar                                     |
| `typeUserAttrs`  | `TypeUserAttrs`             | Atributos personalizados por tipo con inputs tipados            |
| `typeUserEvents` | `TypeUserEvents`            | Callbacks por tipo (`onAdd`, `onClone`, `onRemove`, `onChange`) |
| `templates`      | `FormTemplate[]`            | Plantillas (preset JSON) seleccionables desde la toolbar        |
| `controlConfig`  | `ControlConfigMap`          | Configuración por tipo para controles personalizados            |

## Callbacks

`onChange`, `onSave`, `onAddField`, `onRemoveField`, `onMoveField`, `onFieldUpdate`, `onFieldSelect`, `onOpenFieldEdit`, `onCloseFieldEdit`, `onClear`. Ver [API pública](./api.md#formbuilder).

Además, `typeUserEvents` permite reaccionar por tipo de campo (`'*'`, `tipo`, `tipo.subtipo`) con `onAdd`, `onClone`, `onRemove` y `onChange`.

## API imperativa (`ref`)

| Método                | Descripción                                          |
| --------------------- | ---------------------------------------------------- |
| `getData()`           | Definición actual                                    |
| `setData(definition)` | Reemplaza la definición y limpia historial/selección |
| `clear()`             | Vacía el formulario                                  |
| `showData()`          | Definición actual en JSON legible                    |
| `toggleFieldEdit(id)` | Abre o cierra el panel de propiedades de un campo    |
| `closeAllFieldEdit()` | Cierra el panel de propiedades                       |
| `undo()` / `redo()`   | Deshacer / rehacer (devuelven `boolean`)             |
| `validate()`          | Valida y devuelve la definición normalizada          |

## Panel de propiedades completo (F4)

Además de lo anterior, el panel edita:

- **Subtipo** en `text`, `date`, `number`, `header` y `button`.
- **Opciones (`values`)** en `select`, `checkbox-group`, `radio-group` y `autocomplete`: etiqueta, valor, seleccionada, deshabilitada, añadir, quitar y reordenar con ↑/↓.
- **Flags**: `multiple` (select/file), `accept` (file), `inline` (grupos), `toggle` (checkbox-group/checkbox), `checked` (checkbox).
- **Límites y validación**: `minLength`, `maxLength`, `pattern`, `autocomplete` (text); `rows`, `minLength`, `maxLength` (textarea); `min`, `max`, `step` (number/date).
- **Otros**: `value` (hidden), `buttonStyle` (button) y `controlConfig` como JSON validado (custom).
- **Controles registrados**: aparecen en la paleta como un botón más; su `defaultField` se aplica al añadirlos. Ver [Controles personalizados](./controles-personalizados.md).

## Extensibilidad (F5)

### `typeUserAttrs`

Define atributos propios por tipo de campo con inputs tipados; se guardan en `attrs` del campo:

```ts
<FormBuilder
  options={{
    typeUserAttrs: {
      text: {
        permission: { label: 'Permiso', type: 'number', value: 100, min: 0, max: 999 },
        level: { label: 'Nivel', type: 'select', options: { a: 'Alto', b: 'Bajo' }, value: 'a' },
        active: { label: 'Activo', type: 'checkbox', value: true },
        note: { label: 'Nota', type: 'textarea' },
      },
      '*': { shared: { label: 'Compartido', value: 'global' } },
    },
  }}
/>
```

- La clave `'*'` aplica a todos los tipos; la del tipo concreto se mezcla encima.
- Tipos: `text` (por defecto), `textarea`, `number` (con `min`/`max`), `checkbox`, `select` (con `options` lista u objeto `valor → etiqueta`, `multiple`).
- `value` es el valor por defecto al añadir un campo desde la paleta.
- Los atributos declarados se muestran en la sección **Atributos personalizados** del panel y se ocultan del editor genérico de `attrs` para no duplicarlos.

### `typeUserEvents`

```ts
<FormBuilder
  options={{
    typeUserEvents: {
      text: { onChange: ({ field, previous }) => console.log(field, previous) },
      'text.email': { onAdd: ({ field }) => console.log('email añadido', field.id) },
      '*': { onRemove: ({ field }) => console.log('eliminado', field.id) },
    },
  }}
/>
```

- Claves: `'*'` (todos), `tipo` y `tipo.subtipo`.
- Handlers: `onAdd`, `onClone` (recibe `source`), `onRemove`, `onChange` (recibe `previous`).
- Reciben `{ field, definition, event, previous?, source? }`. Los errores del handler se aíslan y se registran en consola.

### Plantillas (`templates`)

```tsx
const templates = [
  { id: 'contacto', label: 'Contacto', definition: parseDefinition(contactoJson) },
]

<FormBuilder options={{ templates }} />
```

La toolbar muestra un selector **Plantillas**; al elegir una, su definición reemplaza la actual (limpiando historial y selección) y vuelve a la vista de edición. En la demo hay plantillas **Registro** y **Contacto**.

### RTL y accesibilidad

- `dir="rtl"` en `<FormBuilder />` y `<FormRender />` (se aplica al contenedor; los estilos usan propiedades lógicas en los puntos direccionales).
- Cada tarjeta del lienzo tiene un botón accesible (`aria-pressed`, nombre “Tipo: Etiqueta”) para seleccionar sin ratón; el asa de arrastre funciona con teclado (dnd-kit).
- Foco visible en todos los controles y botones; `aria-*` y `role="alert"` en errores; `prefers-reduced-motion`.

### Plugins

`controlPlugin({ name, install, uninstall? })` agrupa `registerControl` y `addMessages` con limpieza. Ver [Plugins de control](./plugins.md) y [i18n](./i18n.md).
