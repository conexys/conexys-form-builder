import { useDraggable } from '@dnd-kit/core'

import type { FieldType, I18n } from '@conexys/form-builder-core'

import type { ControlDefinition } from '../controls/registry'
import { cx } from '../field-utils'
import { PALETTE_ICONS, PALETTE_TYPES } from './defaults'

function paletteLabel(definition: ControlDefinition, i18n: I18n): string {
  if (definition.label !== undefined) {
    return definition.label
  }
  return i18n.t(definition.labelKey ?? definition.type, undefined, definition.type)
}

function PaletteItem({
  dragId,
  type,
  controlType,
  label,
  icon,
  disabled,
  onAdd,
}: {
  dragId: string
  type: FieldType
  controlType?: string
  label: string
  icon: string
  disabled: boolean
  onAdd: (type: FieldType, controlType?: string) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: dragId,
    data: controlType !== undefined ? { from: 'palette', type, controlType } : { from: 'palette', type },
    disabled,
  })

  return (
    <li>
      <button
        ref={setNodeRef}
        type="button"
        className={cx('cfb-palette__item', isDragging && 'cfb-palette__item--dragging')}
        disabled={disabled}
        onClick={() => onAdd(type, controlType)}
        {...listeners}
        {...attributes}
      >
        <span className="cfb-palette__icon" aria-hidden="true">
          {icon}
        </span>
        <span className="cfb-palette__label">{label}</span>
      </button>
    </li>
  )
}

/** Paleta de controles disponibles. Cada botón añade con clic o se arrastra al lienzo. */
export function ControlPalette({
  i18n,
  disabled,
  onAdd,
  registeredControls = [],
}: {
  i18n: I18n
  disabled: boolean
  onAdd: (type: FieldType, controlType?: string) => void
  registeredControls?: ControlDefinition[]
}) {
  return (
    <aside className="cfb-palette" aria-label={i18n.t('builder.palette')}>
      <h2 className="cfb-builder__panel-title">{i18n.t('builder.palette')}</h2>
      <p className="cfb-builder__hint">{i18n.t('dragToAdd')}</p>
      <ul className="cfb-palette__list">
        {PALETTE_TYPES.map((type) => (
          <PaletteItem
            key={type}
            dragId={`palette-${type}`}
            type={type}
            label={i18n.t(type)}
            icon={PALETTE_ICONS[type]}
            disabled={disabled}
            onAdd={onAdd}
          />
        ))}
        {registeredControls.map((definition) => (
          <PaletteItem
            key={`custom-${definition.type}`}
            dragId={`palette-custom-${definition.type}`}
            type="custom"
            controlType={definition.type}
            label={paletteLabel(definition, i18n)}
            icon={definition.icon ?? '◆'}
            disabled={disabled}
            onAdd={onAdd}
          />
        ))}
      </ul>
    </aside>
  )
}
