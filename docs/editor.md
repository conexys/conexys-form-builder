# Editor visual

> **Estado (F4):** `<FormBuilder />` con paleta, lienzo drag & drop, panel de propiedades completo (subtipos, opciones, flags, límites, `controlConfig` y `attrs` de la app), controles registrados con `registerControl`, toolbar con undo/redo, vista previa responsive y modo render. `typeUserAttrs`/`typeUserEvents`, plantillas y plugins llegan en F5.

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

| Atajo                  | Acción   |
| ---------------------- | -------- |
| `Ctrl/Cmd + Z`         | Deshacer |
| `Ctrl/Cmd + Shift + Z` | Rehacer  |
| `Ctrl + Y`             | Rehacer  |

Los atajos se ignoran mientras se escribe en un input, textarea o select (ahí `Ctrl+Z` actúa sobre el texto) y están desactivados con `readOnly`.

## Vista previa y modo render

- **Vista previa**: pinta `<FormRender />` dentro del editor con selector de ancho — **Escritorio**, **Tablet** (768px) y **Móvil** (390px). Es la vista para revisar el resultado responsive sin salir del editor.
- **Modo render**: oculta toda la interfaz del editor y muestra solo `<FormRender />` a ancho completo, con un botón **Volver al editor**.
- En ambos modos la definición actual se valida y normaliza al renderizar.

## Opciones (`options`)

| Opción          | Tipo                        | Descripción                                                    |
| --------------- | --------------------------- | -------------------------------------------------------------- |
| `locale`        | `string`                    | Idioma del editor (`es` por defecto)                           |
| `messages`      | `I18nOverrides`             | Sobrescritura de textos                                        |
| `theme`         | `string`                    | Tema (también se puede pasar como prop `theme`)                |
| `readOnly`      | `boolean`                   | Desactiva paleta, arrastre, panel, toolbar de edición y atajos |
| `showToolbar`   | `boolean`                   | Oculta la toolbar (por defecto `true`)                         |
| `historyLimit`  | `number`                    | Límite de entradas de undo/redo (por defecto 100)              |
| `actionButtons` | `FormBuilderActionButton[]` | Botones extra en la toolbar                                    |

## Callbacks

`onChange`, `onSave`, `onAddField`, `onRemoveField`, `onMoveField`, `onFieldSelect`, `onOpenFieldEdit`, `onCloseFieldEdit`, `onClear`. Ver [API pública](./api.md#formbuilder).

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

## Pendiente (F5)

- `typeUserAttrs` / `typeUserEvents`, plugins de control y plantillas.
- i18n completa, RTL y revisión final de accesibilidad.
