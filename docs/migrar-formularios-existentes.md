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

### Decisiones que te propongo revisar

1. **`user_type` tiene `items` estáticos y a la vez `url: "rollist"`.** En el ejemplo se conservan ambos: los `items` como `values` y `url`/`itemKey`/`textitemKey` en `attrs`. Si el desplegable es dinámico, lo ideal es que el renderer cargue las opciones desde `url` y use `items` como respaldo. Dime qué prefiere tu backend.
2. **`permission`, `check`, `style`** no son parte del modelo del form builder: quedan en `attrs` para que tu app los siga leyendo. Si quieres que el editor los muestre, se pueden declarar con `typeUserAttrs` (F5).
3. **`labelKey`**: con el diccionario `messages` de la app se traduce; sin él, se muestra el texto de `label`.

## Exportar de vuelta

De momento el paquete exporta siempre la definición canónica (`{ version, fields }`). Si tu backend necesita seguir guardando el formato `component`, dímelo y añadimos un `toComponentForm()` (la información necesaria ya está en `attrs`).
