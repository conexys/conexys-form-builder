# Migrar formularios existentes

Si tu aplicación guarda formularios con un formato propio basado en `component` (`inputtext`, `inputpassword`, `select`, `items` con `item`/`textitem`, `permission`, `check`, …), puedes importarlos directamente.

## Importar

```ts
import { fromComponentForm, parseDefinition } from '@conexys/form-builder-schema'

const definicion = fromComponentForm(jsonDeMiApp, {
  messages: { 'login.email': 'Correo electrónico' }, // opcional: traduce labels que son claves
})
```

`parseDefinition(json)` también detecta automáticamente ese formato: si el array contiene objetos con `component`, lo convierte.

El resultado es una definición canónica `{ version: 1, fields: [...] }` lista para guardar en el backend, editar con `<FormBuilder>` (F3) y pintar con `<FormRender>` (F2).

## Qué se conserva

- Los campos se mapean a su tipo canónico (`text` + `subtype`, `select` + `values`, `textarea`, …).
- Todo lo específico de tu app se conserva en `attrs` del campo: `component`, `style`, `permission`, `check`, `url`, `itemKey`, `textitemKey`, `showPasswordToggle`, `editor`…
- Los `label` que parecen claves (`login.email`) se guardan además en `labelKey`.

## Ejemplo: formulario de registro

Origen: [`examples/registro-legacy.json`](../examples/registro-legacy.json) (formato de componentes de la app).
Resultado mejorado: [`examples/registro.json`](../examples/registro.json) (definición canónica).

### Mejoras aplicadas

| Antes                                          | Después                                                          | Motivo                                               |
| ---------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------- |
| `type: "text"` en los `select`                 | `type: "select"` + `values`                                      | El tipo debe describir el control                    |
| `type: "passwordnorm"`                         | `type: "text", subtype: "password"`                              | Subtipo estándar                                     |
| `className: "form-check-input"` en el password | sin `className`                                                  | Esa clase es para casillas; en un password no aplica |
| `validatetype: "email"`                        | `subtype: "email"`                                               | Validación y teclado móvil correctos                 |
| `autocomplete: "off"` en todos                 | `email`, `username`, `new-password`, `given-name`, `family-name` | Mejor UX y gestores de contraseñas                   |
| `minlength: 5` en password                     | `minLength: 8` + `maxLength: 128`                                | Contraseñas más seguras                              |
| `minlength`/`maxlength`                        | `minLength`/`maxLength`                                          | Nombres canónicos                                    |
| `items: [{ item, textitem }]`                  | `values: [{ value, label }]`                                     | Formato canónico                                     |
| `label: "login.email"` sin texto               | `label` + `labelKey`                                             | Editable y traducible                                |
| Sin ids                                        | `id` estable (= `name`)                                          | Edición y undo/redo fiables                          |
| `Biografia` sin tilde                          | `Biografía`                                                      | Ortografía                                           |
| Sin `pattern` en username                      | `pattern: "^[A-Za-z0-9._-]+$"`                                   | Validación coherente con `check: "username"`         |
| `biography` con `inputckeditor`                | `textarea` + `attrs.editor: "ckeditor"`                          | El editor enriquecido será un plugin (F4/F5)         |

### Decisiones acordadas

1. **`user_type`**: Braulio confirmó que **basta con los `items` estáticos**. En el ejemplo canónico se conservan los `items` como `values`; `url`, `itemKey` y `textitemKey` siguen en `attrs` para que la app los siga leyendo si los necesita.
2. **`permission`, `check`, `style`** no son parte del modelo del form builder: quedan en `attrs` para que tu app los siga leyendo. En F3/F5 el panel de propiedades permitirá editarlos desde el editor.
3. **`labelKey`**: con el diccionario `messages` de la app se traduce; sin él, se muestra el texto de `label`.

## Exportar de vuelta

El backend puede seguir recibiendo el formato de componentes:

```ts
import { serializeComponentForm, toComponentForm } from '@conexys/form-builder'

const array = toComponentForm(definition) // array de campos en formato de app
const json = serializeComponentForm(definition, { pretty: true }) // JSON en texto
```

`toComponentForm` devuelve `component`, `name`, `label`, `type`, `required`, `className`, `minlength`/`maxlength`, `validatetype`, `autocomplete`, `items: [{ item, textitem }]` y reexpande los `attrs` de la app (`permission`, `check`, `style`, `url`, `itemKey`, `textitemKey`, `showPasswordToggle`, `editor`, `legacyType`…) en el nivel superior. La correspondencia es la inversa de la tabla anterior; si un campo se creó dentro de nuestro editor sin `attrs.component`, se infiere el componente a partir del `type`/`subtype`.
