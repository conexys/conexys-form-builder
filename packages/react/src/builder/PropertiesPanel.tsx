import { useState } from 'react'

import type { FormField, I18n } from '@conexys/form-builder-core'

import { cx, labelText } from '../field-utils'

const PLACEHOLDER_TYPES = new Set(['text', 'textarea', 'select', 'date', 'file', 'number', 'autocomplete'])
const REQUIRED_TYPES = new Set([
  'text',
  'textarea',
  'select',
  'checkbox-group',
  'radio-group',
  'checkbox',
  'date',
  'file',
  'number',
  'autocomplete',
])

interface PropertiesPanelProps {
  field: FormField | null
  i18n: I18n
  readOnly: boolean
  onUpdate: (patch: Partial<FormField>, mergeKey?: string) => void
  onClose: () => void
}

/** Input controlado con borrador local; confirma en blur o Enter (para nombre y claves). */
function CommitInput({
  value,
  onCommit,
  id,
  className,
  disabled,
  placeholder,
}: {
  value: string
  onCommit: (value: string) => void
  id: string
  className?: string
  disabled?: boolean
  placeholder?: string
}) {
  const [draft, setDraft] = useState(value)

  const commit = () => {
    const trimmed = draft.trim()
    if (trimmed.length > 0 && trimmed !== value) {
      onCommit(trimmed)
    }
  }

  return (
    <input
      id={id}
      className={className}
      value={draft}
      disabled={disabled}
      placeholder={placeholder}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          commit()
        }
      }}
    />
  )
}

function attrValueToInput(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }
  try {
    return JSON.stringify(value) ?? ''
  } catch {
    return String(value)
  }
}

function attrInputToValue(input: string): unknown {
  const trimmed = input.trim()
  if (trimmed === 'true') {
    return true
  }
  if (trimmed === 'false') {
    return false
  }
  if (trimmed === 'null') {
    return null
  }
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return Number(trimmed)
  }
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed) as unknown
    } catch {
      return input
    }
  }
  return input
}

/** Convierte un patch de `attrs` en actualización del campo. */
function AttrsEditor({
  attrs,
  i18n,
  readOnly,
  onChange,
}: {
  attrs: Record<string, unknown>
  i18n: I18n
  readOnly: boolean
  onChange: (next: Record<string, unknown>, mergeKey?: string) => void
}) {
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const entries = Object.entries(attrs)

  const addAttribute = () => {
    const key = newKey.trim()
    if (!key || key in attrs) {
      return
    }
    onChange({ ...attrs, [key]: attrInputToValue(newValue) })
    setNewKey('')
    setNewValue('')
  }

  const removeAttribute = (key: string) => {
    const next = { ...attrs }
    delete next[key]
    onChange(next)
  }

  const updateAttribute = (key: string, raw: string) => {
    onChange({ ...attrs, [key]: attrInputToValue(raw) }, `attrs:${key}`)
  }

  return (
    <section className="cfb-props__attrs" aria-label={i18n.t('field.attrs')}>
      <h3 className="cfb-props__section-title">{i18n.t('field.attrs')}</h3>
      {entries.length === 0 ? <p className="cfb-props__hint">{i18n.t('field.attrs')}: —</p> : null}
      <ul className="cfb-props__attr-list">
        {entries.map(([key, value]) => (
          <li key={key} className="cfb-props__attr-row">
            <span className="cfb-props__attr-key" title={key}>
              {key}
            </span>
            <input
              className="cfb-input cfb-input--sm"
              aria-label={`${i18n.t('field.attrValue')}: ${key}`}
              value={attrValueToInput(value)}
              disabled={readOnly}
              onChange={(event) => updateAttribute(key, event.target.value)}
            />
            <button
              type="button"
              className="cfb-icon-btn cfb-icon-btn--danger"
              aria-label={`${i18n.t('field.removeAttr')}: ${key}`}
              title={i18n.t('field.removeAttr')}
              disabled={readOnly}
              onClick={() => removeAttribute(key)}
            >
              <span aria-hidden="true">✕</span>
            </button>
          </li>
        ))}
      </ul>
      {!readOnly ? (
        <form
          className="cfb-props__attr-add"
          onSubmit={(event) => {
            event.preventDefault()
            addAttribute()
          }}
        >
          <input
            className="cfb-input cfb-input--sm"
            aria-label={i18n.t('field.attrKey')}
            placeholder={i18n.t('field.attrKey')}
            value={newKey}
            onChange={(event) => setNewKey(event.target.value)}
          />
          <input
            className="cfb-input cfb-input--sm"
            aria-label={i18n.t('field.attrValue')}
            placeholder={i18n.t('field.attrValue')}
            value={newValue}
            onChange={(event) => setNewValue(event.target.value)}
          />
          <button type="submit" className="cfb-builder-btn" disabled={newKey.trim() === ''}>
            {i18n.t('field.attrAdd')}
          </button>
        </form>
      ) : null}
    </section>
  )
}

/** Panel de propiedades del campo seleccionado. */
export function PropertiesPanel({ field, i18n, readOnly, onUpdate, onClose }: PropertiesPanelProps) {
  if (!field) {
    return (
      <aside className="cfb-props" aria-label={i18n.t('properties')}>
        <h2 className="cfb-builder__panel-title">{i18n.t('properties')}</h2>
        <p className="cfb-props__empty">{i18n.t('field.none')}</p>
      </aside>
    )
  }

  const label = labelText(field, i18n)
  const showPlaceholder = PLACEHOLDER_TYPES.has(field.type)
  const showRequired = REQUIRED_TYPES.has(field.type)

  return (
    <aside className="cfb-props" aria-label={`${i18n.t('properties')}: ${label}`}>
      <header className="cfb-props__header">
        <h2 className="cfb-builder__panel-title">{i18n.t('properties')}</h2>
        <button
          type="button"
          className="cfb-icon-btn"
          aria-label={i18n.t('close')}
          title={i18n.t('close')}
          onClick={onClose}
        >
          <span aria-hidden="true">✕</span>
        </button>
      </header>
      <p className="cfb-props__badge">
        {i18n.t(field.type)} · {field.id}
      </p>

      <div className={cx('cfb-props__fields')}>
        <label className="cfb-props__field">
          <span className="cfb-props__label">{i18n.t('field.label')}</span>
          <input
            className="cfb-input cfb-input--sm"
            value={field.label ?? ''}
            disabled={readOnly}
            onChange={(event) => onUpdate({ label: event.target.value }, `prop:${field.id}:label`)}
          />
        </label>

        <label className="cfb-props__field">
          <span className="cfb-props__label">{i18n.t('field.name')}</span>
          <CommitInput
            key={`${field.id}:${field.name}`}
            id={`${field.id}-name`}
            className="cfb-input cfb-input--sm"
            value={field.name}
            disabled={readOnly}
            onCommit={(value) => onUpdate({ name: value } as Partial<FormField>)}
          />
        </label>

        {showPlaceholder ? (
          <label className="cfb-props__field">
            <span className="cfb-props__label">{i18n.t('field.placeholder')}</span>
            <input
              className="cfb-input cfb-input--sm"
              value={field.placeholder ?? ''}
              disabled={readOnly}
              onChange={(event) =>
                onUpdate({ placeholder: event.target.value }, `prop:${field.id}:placeholder`)
              }
            />
          </label>
        ) : null}

        <label className="cfb-props__field">
          <span className="cfb-props__label">{i18n.t('field.description')}</span>
          <textarea
            className="cfb-textarea cfb-textarea--sm"
            rows={2}
            value={field.description ?? ''}
            disabled={readOnly}
            onChange={(event) =>
              onUpdate({ description: event.target.value }, `prop:${field.id}:description`)
            }
          />
        </label>

        <label className="cfb-props__field">
          <span className="cfb-props__label">{i18n.t('field.className')}</span>
          <input
            className="cfb-input cfb-input--sm"
            value={field.className ?? ''}
            disabled={readOnly}
            onChange={(event) => onUpdate({ className: event.target.value }, `prop:${field.id}:className`)}
          />
        </label>

        <label className="cfb-props__field">
          <span className="cfb-props__label">{i18n.t('field.style')}</span>
          <input
            className="cfb-input cfb-input--sm"
            value={field.style ?? ''}
            disabled={readOnly}
            onChange={(event) => onUpdate({ style: event.target.value }, `prop:${field.id}:style`)}
          />
        </label>

        {showRequired ? (
          <label className="cfb-props__check">
            <input
              type="checkbox"
              checked={field.required === true}
              disabled={readOnly}
              onChange={(event) => onUpdate({ required: event.target.checked })}
            />
            <span>{i18n.t('field.required')}</span>
          </label>
        ) : null}
      </div>

      <AttrsEditor
        key={field.id}
        attrs={field.attrs ?? {}}
        i18n={i18n}
        readOnly={readOnly}
        onChange={(next, mergeKey) =>
          onUpdate({ attrs: next }, mergeKey ? `${mergeKey}:${field.id}` : undefined)
        }
      />
    </aside>
  )
}
