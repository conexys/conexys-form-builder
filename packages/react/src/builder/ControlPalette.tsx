import { useDraggable } from '@dnd-kit/core'

import type { FieldType, I18n } from '@conexys/form-builder-core'

import { cx } from '../field-utils'
import { PALETTE_ICONS, PALETTE_TYPES } from './defaults'

function PaletteItem({
  type,
  i18n,
  disabled,
  onAdd,
}: {
  type: FieldType
  i18n: I18n
  disabled: boolean
  onAdd: (type: FieldType) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { from: 'palette', type },
    disabled,
  })

  return (
    <li>
      <button
        ref={setNodeRef}
        type="button"
        className={cx('cfb-palette__item', isDragging && 'cfb-palette__item--dragging')}
        disabled={disabled}
        onClick={() => onAdd(type)}
        {...listeners}
        {...attributes}
      >
        <span className="cfb-palette__icon" aria-hidden="true">
          {PALETTE_ICONS[type]}
        </span>
        <span className="cfb-palette__label">{i18n.t(type)}</span>
      </button>
    </li>
  )
}

/** Paleta de controles disponibles. Cada botón añade con clic o se arrastra al lienzo. */
export function ControlPalette({
  i18n,
  disabled,
  onAdd,
}: {
  i18n: I18n
  disabled: boolean
  onAdd: (type: FieldType) => void
}) {
  return (
    <aside className="cfb-palette" aria-label={i18n.t('builder.palette')}>
      <h2 className="cfb-builder__panel-title">{i18n.t('builder.palette')}</h2>
      <p className="cfb-builder__hint">{i18n.t('dragToAdd')}</p>
      <ul className="cfb-palette__list">
        {PALETTE_TYPES.map((type) => (
          <PaletteItem key={type} type={type} i18n={i18n} disabled={disabled} onAdd={onAdd} />
        ))}
      </ul>
    </aside>
  )
}
