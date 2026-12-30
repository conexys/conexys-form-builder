import { useDroppable } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

import type { FormDefinition, FormField, I18n } from '@conexys/form-builder-core'

import type { ControlConfigMap } from '../controls/registry'
import { cx, labelText } from '../field-utils'
import { CANVAS_DROPPABLE_ID } from './dnd-utils'
import { FieldPreview } from './FieldPreview'

interface CanvasProps {
  definition: FormDefinition
  selectedId: string | null
  i18n: I18n
  formId: string
  readOnly: boolean
  controlConfig?: ControlConfigMap
  onSelect: (id: string) => void
  onDuplicate: (id: string) => void
  onRemove: (id: string) => void
}

function CanvasFieldCard({
  field,
  selected,
  i18n,
  formId,
  readOnly,
  controlConfig,
  onSelect,
  onDuplicate,
  onRemove,
}: {
  field: FormField
  selected: boolean
  i18n: I18n
  formId: string
  readOnly: boolean
  controlConfig?: ControlConfigMap
  onSelect: (id: string) => void
  onDuplicate: (id: string) => void
  onRemove: (id: string) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
    data: { from: 'canvas', id: field.id },
    disabled: readOnly,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const title = labelText(field, i18n)

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cx(
        'cfb-field-card',
        selected && 'cfb-field-card--selected',
        isDragging && 'cfb-field-card--dragging',
      )}
      data-field-id={field.id}
      onClick={() => onSelect(field.id)}
    >
      <div className="cfb-field-card__header">
        <button
          type="button"
          className="cfb-field-card__handle"
          aria-label={`${i18n.t('builder.dragHandle')}: ${title}`}
          title={i18n.t('builder.dragHandle')}
          disabled={readOnly}
          onClick={(event) => event.stopPropagation()}
          {...listeners}
          {...attributes}
        >
          <span aria-hidden="true">⋮⋮</span>
        </button>
        <button
          type="button"
          className="cfb-field-card__select"
          aria-label={`${i18n.t(field.type)}: ${title}`}
          aria-pressed={selected}
          onClick={(event) => {
            event.stopPropagation()
            onSelect(field.id)
          }}
        >
          <span className="cfb-field-card__type">{i18n.t(field.type)}</span>
          <span className="cfb-field-card__name">{field.name}</span>
        </button>
        <div className="cfb-field-card__actions">
          <button
            type="button"
            className="cfb-icon-btn"
            aria-label={`${i18n.t('duplicateField')}: ${title}`}
            title={i18n.t('duplicate')}
            disabled={readOnly}
            onClick={(event) => {
              event.stopPropagation()
              onDuplicate(field.id)
            }}
          >
            <span aria-hidden="true">⧉</span>
          </button>
          <button
            type="button"
            className="cfb-icon-btn cfb-icon-btn--danger"
            aria-label={`${i18n.t('removeField')}: ${title}`}
            title={i18n.t('delete')}
            disabled={readOnly}
            onClick={(event) => {
              event.stopPropagation()
              onRemove(field.id)
            }}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      </div>
      <FieldPreview
        field={field}
        i18n={i18n}
        formId={`${formId}-${field.id}`}
        controlConfig={controlConfig}
      />
    </li>
  )
}

/** Lienzo ordenable del editor. El contenedor es también droppable para añadir al final. */
export function BuilderCanvas({
  definition,
  selectedId,
  i18n,
  formId,
  readOnly,
  controlConfig,
  onSelect,
  onDuplicate,
  onRemove,
}: CanvasProps) {
  const { setNodeRef, isOver } = useDroppable({ id: CANVAS_DROPPABLE_ID, disabled: readOnly })
  const ids = definition.fields.map((field) => field.id)
  const isEmpty = definition.fields.length === 0

  return (
    <section className="cfb-builder__canvas" aria-label={i18n.t('builder.canvas')}>
      <h2 className="cfb-builder__panel-title">{i18n.t('builder.canvas')}</h2>
      <div
        ref={setNodeRef}
        className={cx('cfb-canvas', isOver && 'cfb-canvas--over', isEmpty && 'cfb-canvas--empty')}
        data-testid="cfb-canvas"
      >
        {isEmpty ? (
          <p className="cfb-canvas__empty">{i18n.t('noFields')}</p>
        ) : (
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <ul className="cfb-canvas__list">
              {definition.fields.map((field) => (
                <CanvasFieldCard
                  key={field.id}
                  field={field}
                  selected={selectedId === field.id}
                  i18n={i18n}
                  formId={formId}
                  readOnly={readOnly}
                  controlConfig={controlConfig}
                  onSelect={onSelect}
                  onDuplicate={onDuplicate}
                  onRemove={onRemove}
                />
              ))}
            </ul>
          </SortableContext>
        )}
      </div>
    </section>
  )
}
