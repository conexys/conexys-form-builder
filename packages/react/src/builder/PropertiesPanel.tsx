import { useState } from 'react'

import {
  BUTTON_SUBTYPES,
  DATE_SUBTYPES,
  HEADER_SUBTYPES,
  NUMBER_SUBTYPES,
  TEXT_SUBTYPES,
} from '@conexys/form-builder-core'
import type { FieldOption, FormField, I18n } from '@conexys/form-builder-core'

import { cx, labelText } from '../field-utils'
import {
  getUserAttrDefinitions,
  normalizeUserAttrOptions,
  type TypeUserAttrs,
  type UserAttrsMap,
} from './user-attrs'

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
const VALUE_TYPES = new Set(['select', 'checkbox-group', 'radio-group', 'autocomplete'])

const SUBTYPE_OPTIONS: Partial<Record<FormField['type'], readonly string[]>> = {
  text: TEXT_SUBTYPES,
  date: DATE_SUBTYPES,
  number: NUMBER_SUBTYPES,
  header: HEADER_SUBTYPES,
  button: BUTTON_SUBTYPES,
}

interface PropertiesPanelProps {
  field: FormField | null
  i18n: I18n
  readOnly: boolean
  onUpdate: (patch: Partial<FormField>, mergeKey?: string) => void
  onClose: () => void
  typeUserAttrs?: TypeUserAttrs
}

function getSubtype(field: FormField): string | undefined {
  return 'subtype' in field ? field.subtype : undefined
}

function getControlConfig(field: FormField): Record<string, unknown> {
  return field.type === 'custom' ? (field.controlConfig ?? {}) : {}
}

/** Input controlado con borrador local; confirma en blur o Enter (textos y claves). */
function CommitInput({
  value,
  onCommit,
  className,
  disabled,
  placeholder,
}: {
  value: string
  onCommit: (value: string) => void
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

/** Input numérico con borrador local; confirma en blur/Enter y respeta min/max. */
function CommitNumberInput({
  label,
  value,
  onCommit,
  disabled,
  min,
  max,
}: {
  label: string
  value: number | undefined
  onCommit: (value: number | undefined) => void
  disabled: boolean
  min?: number
  max?: number
}) {
  const [draft, setDraft] = useState(value === undefined ? '' : String(value))

  const restore = () => setDraft(value === undefined ? '' : String(value))

  const commit = () => {
    const trimmed = draft.trim()
    if (trimmed === '') {
      if (value !== undefined) {
        onCommit(undefined)
      }
      return
    }
    const parsed = Number(trimmed)
    if (
      !Number.isFinite(parsed) ||
      (min !== undefined && parsed < min) ||
      (max !== undefined && parsed > max)
    ) {
      restore()
      return
    }
    if (parsed !== value) {
      onCommit(parsed)
    }
  }

  return (
    <label className="cfb-props__field">
      <span className="cfb-props__label">{label}</span>
      <input
        type="number"
        className="cfb-input cfb-input--sm"
        value={draft}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            commit()
          }
        }}
      />
    </label>
  )
}

/** Textarea JSON con validación local; confirma en blur si es un objeto JSON válido. */
function CommitJsonTextarea({
  label,
  value,
  onCommit,
  disabled,
  invalidLabel,
}: {
  label: string
  value: Record<string, unknown>
  onCommit: (value: Record<string, unknown>) => void
  disabled: boolean
  invalidLabel: string
}) {
  const [draft, setDraft] = useState(() => JSON.stringify(value, null, 2))
  const [invalid, setInvalid] = useState(false)

  const commit = () => {
    try {
      const parsed: unknown = JSON.parse(draft)
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        setInvalid(true)
        return
      }
      setInvalid(false)
      onCommit(parsed as Record<string, unknown>)
    } catch {
      setInvalid(true)
    }
  }

  return (
    <label className="cfb-props__field">
      <span className="cfb-props__label">{label}</span>
      <textarea
        className="cfb-textarea cfb-textarea--sm cfb-mono"
        rows={4}
        value={draft}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
      />
      {invalid ? (
        <span className="cfb-error" role="alert">
          {invalidLabel}
        </span>
      ) : null}
    </label>
  )
}

/** Casilla con etiqueta reutilizable. */
function Flag({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string
  checked: boolean
  disabled: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="cfb-props__check">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  )
}

/** Editor de opciones (`values`) con etiqueta, valor, seleccionada, deshabilitada y orden. */
function OptionsEditor({
  field,
  i18n,
  readOnly,
  onUpdate,
}: {
  field: FormField
  i18n: I18n
  readOnly: boolean
  onUpdate: PropertiesPanelProps['onUpdate']
}) {
  const values: FieldOption[] = 'values' in field && Array.isArray(field.values) ? field.values : []

  const update = (next: FieldOption[], mergeKey?: string) => {
    onUpdate({ values: next } as Partial<FormField>, mergeKey)
  }

  const patchOption = (index: number, patch: Partial<FieldOption>, mergeKey?: string) => {
    update(
      values.map((option, position) => (position === index ? { ...option, ...patch } : option)),
      mergeKey,
    )
  }

  const addOption = () => {
    let n = values.length + 1
    let value = `${field.name}-option-${n}`
    while (values.some((option) => option.value === value)) {
      n += 1
      value = `${field.name}-option-${n}`
    }
    update([...values, { label: i18n.t('option', { n }), value }])
  }

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= values.length) {
      return
    }
    const next = [...values]
    const item = next.splice(index, 1)[0]
    if (!item) {
      return
    }
    next.splice(target, 0, item)
    update(next)
  }

  return (
    <section className="cfb-props__options" aria-label={i18n.t('field.options')}>
      <h3 className="cfb-props__section-title">{i18n.t('field.options')}</h3>
      <ul className="cfb-props__option-list">
        {values.map((option, index) => {
          const n = index + 1
          return (
            <li key={index} className="cfb-props__option">
              <div className="cfb-props__option-row">
                <input
                  className="cfb-input cfb-input--sm"
                  aria-label={`${i18n.t('optionLabel')} ${n}`}
                  placeholder={i18n.t('optionLabel')}
                  value={option.label}
                  disabled={readOnly}
                  onChange={(event) =>
                    patchOption(index, { label: event.target.value }, `opt:${field.id}:${index}:label`)
                  }
                />
                <input
                  className="cfb-input cfb-input--sm"
                  aria-label={`${i18n.t('optionValue')} ${n}`}
                  placeholder={i18n.t('optionValue')}
                  value={option.value}
                  disabled={readOnly}
                  onChange={(event) =>
                    patchOption(index, { value: event.target.value }, `opt:${field.id}:${index}:value`)
                  }
                />
                <div className="cfb-props__option-actions">
                  <button
                    type="button"
                    className="cfb-icon-btn"
                    aria-label={`${i18n.t('moveUp')}: ${n}`}
                    title={i18n.t('moveUp')}
                    disabled={readOnly || index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <span aria-hidden="true">↑</span>
                  </button>
                  <button
                    type="button"
                    className="cfb-icon-btn"
                    aria-label={`${i18n.t('moveDown')}: ${n}`}
                    title={i18n.t('moveDown')}
                    disabled={readOnly || index === values.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <span aria-hidden="true">↓</span>
                  </button>
                  <button
                    type="button"
                    className="cfb-icon-btn cfb-icon-btn--danger"
                    aria-label={`${i18n.t('removeOption')}: ${n}`}
                    title={i18n.t('removeOption')}
                    disabled={readOnly}
                    onClick={() => update(values.filter((_, position) => position !== index))}
                  >
                    <span aria-hidden="true">✕</span>
                  </button>
                </div>
              </div>
              <div className="cfb-props__option-flags">
                <label className="cfb-props__flag">
                  <input
                    type="checkbox"
                    checked={option.selected === true}
                    disabled={readOnly}
                    aria-label={`${i18n.t('field.optionSelected')} ${n}`}
                    onChange={(event) => patchOption(index, { selected: event.target.checked })}
                  />
                  <span>{i18n.t('field.optionSelected')}</span>
                </label>
                <label className="cfb-props__flag">
                  <input
                    type="checkbox"
                    checked={option.disabled === true}
                    disabled={readOnly}
                    aria-label={`${i18n.t('field.optionDisabled')} ${n}`}
                    onChange={(event) => patchOption(index, { disabled: event.target.checked })}
                  />
                  <span>{i18n.t('field.optionDisabled')}</span>
                </label>
              </div>
            </li>
          )
        })}
      </ul>
      {!readOnly ? (
        <button type="button" className="cfb-builder-btn" onClick={addOption}>
          {i18n.t('addOption')}
        </button>
      ) : null}
    </section>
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

/** Inputs tipados declarados por el consumidor en `typeUserAttrs`. */
function UserAttrsEditor({
  field,
  definitions,
  i18n,
  readOnly,
  onChange,
}: {
  field: FormField
  definitions: UserAttrsMap
  i18n: I18n
  readOnly: boolean
  onChange: (next: Record<string, unknown>, mergeKey?: string) => void
}) {
  const attrs = field.attrs ?? {}
  const entries = Object.entries(definitions)

  if (entries.length === 0) {
    return null
  }

  const update = (key: string, value: unknown, mergeKey?: string) => {
    onChange({ ...attrs, [key]: value }, mergeKey)
  }

  return (
    <section className="cfb-props__attrs cfb-props__user-attrs" aria-label={i18n.t('field.userAttrs')}>
      <h3 className="cfb-props__section-title">{i18n.t('field.userAttrs')}</h3>
      <div className="cfb-props__fields">
        {entries.map(([key, definition]) => {
          const type = definition.type ?? 'text'
          const rawValue = attrs[key]
          const mergeKey = `user:${field.id}:${key}`

          if (type === 'checkbox') {
            return (
              <Flag
                key={key}
                label={definition.label}
                checked={rawValue === true}
                disabled={readOnly}
                onChange={(checked) => update(key, checked, mergeKey)}
              />
            )
          }

          if (type === 'number') {
            return (
              <CommitNumberInput
                key={`${key}:${String(rawValue ?? '')}`}
                label={definition.label}
                value={typeof rawValue === 'number' ? rawValue : undefined}
                min={definition.min}
                max={definition.max}
                disabled={readOnly}
                onCommit={(value) => update(key, value, mergeKey)}
              />
            )
          }

          if (type === 'select') {
            const options = normalizeUserAttrOptions(definition.options)
            if (definition.multiple === true) {
              const selected = Array.isArray(rawValue)
                ? rawValue.map(String)
                : typeof rawValue === 'string' && rawValue !== ''
                  ? [rawValue]
                  : []
              return (
                <label key={key} className="cfb-props__field">
                  <span className="cfb-props__label">{definition.label}</span>
                  <select
                    className="cfb-select cfb-select--sm"
                    multiple
                    value={selected}
                    disabled={readOnly}
                    onChange={(event) =>
                      update(
                        key,
                        Array.from(event.target.selectedOptions).map((option) => option.value),
                        mergeKey,
                      )
                    }
                  >
                    {options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              )
            }
            const current = rawValue === undefined ? '' : String(rawValue)
            return (
              <label key={key} className="cfb-props__field">
                <span className="cfb-props__label">{definition.label}</span>
                <select
                  className="cfb-select cfb-select--sm"
                  value={current}
                  disabled={readOnly}
                  onChange={(event) => update(key, event.target.value, mergeKey)}
                >
                  <option value="">—</option>
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            )
          }

          if (type === 'textarea') {
            return (
              <label key={key} className="cfb-props__field">
                <span className="cfb-props__label">{definition.label}</span>
                <textarea
                  className="cfb-textarea cfb-textarea--sm"
                  rows={2}
                  value={rawValue === undefined ? '' : String(rawValue)}
                  placeholder={definition.placeholder}
                  disabled={readOnly}
                  onChange={(event) => update(key, event.target.value, mergeKey)}
                />
              </label>
            )
          }

          return (
            <label key={key} className="cfb-props__field">
              <span className="cfb-props__label">{definition.label}</span>
              <input
                className="cfb-input cfb-input--sm"
                value={rawValue === undefined ? '' : String(rawValue)}
                placeholder={definition.placeholder}
                disabled={readOnly}
                onChange={(event) => update(key, event.target.value, mergeKey)}
              />
            </label>
          )
        })}
      </div>
    </section>
  )
}

/** Editor de `attrs` de la app (permisos, check, style, …). */
function AttrsEditor({
  attrs,
  i18n,
  readOnly,
  onChange,
  hiddenKeys = [],
}: {
  attrs: Record<string, unknown>
  i18n: I18n
  readOnly: boolean
  onChange: (next: Record<string, unknown>, mergeKey?: string) => void
  hiddenKeys?: string[]
}) {
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const entries = Object.entries(attrs).filter(([key]) => !hiddenKeys.includes(key))

  const addAttribute = () => {
    const key = newKey.trim()
    if (!key || key in attrs || hiddenKeys.includes(key)) {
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
            aria-label={i18n.t('field.newAttrKey')}
            placeholder={i18n.t('field.attrKey')}
            value={newKey}
            onChange={(event) => setNewKey(event.target.value)}
          />
          <input
            className="cfb-input cfb-input--sm"
            aria-label={i18n.t('field.newAttrValue')}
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
export function PropertiesPanel({
  field,
  i18n,
  readOnly,
  onUpdate,
  onClose,
  typeUserAttrs,
}: PropertiesPanelProps) {
  if (!field) {
    return (
      <aside className="cfb-props" aria-label={i18n.t('properties')}>
        <h2 className="cfb-builder__panel-title">{i18n.t('properties')}</h2>
        <p className="cfb-props__empty">{i18n.t('field.none')}</p>
      </aside>
    )
  }

  const label = labelText(field, i18n)
  const subtypeOptions = SUBTYPE_OPTIONS[field.type]
  const subtype = getSubtype(field)
  const showPlaceholder = PLACEHOLDER_TYPES.has(field.type)
  const showRequired = REQUIRED_TYPES.has(field.type)
  const hasValues = VALUE_TYPES.has(field.type)
  const controlConfig = getControlConfig(field)
  const userAttrDefinitions = getUserAttrDefinitions(field.type, typeUserAttrs)
  const userAttrKeys = Object.keys(userAttrDefinitions)
  const updateAttrs = (next: Record<string, unknown>, mergeKey?: string) =>
    onUpdate({ attrs: next }, mergeKey ? `${mergeKey}:${field.id}` : undefined)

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
            className="cfb-input cfb-input--sm"
            value={field.name}
            disabled={readOnly}
            onCommit={(value) => onUpdate({ name: value } as Partial<FormField>)}
          />
        </label>

        {subtypeOptions ? (
          <label className="cfb-props__field">
            <span className="cfb-props__label">{i18n.t('field.subtype')}</span>
            <select
              className="cfb-select cfb-select--sm"
              value={subtype ?? subtypeOptions[0]}
              disabled={readOnly}
              onChange={(event) => onUpdate({ subtype: event.target.value } as Partial<FormField>)}
            >
              {subtypeOptions.map((option) => (
                <option key={option} value={option}>
                  {option.startsWith('h') && option.length === 2
                    ? option.toUpperCase()
                    : i18n.t(`subtype.${option}`, undefined, option)}
                </option>
              ))}
            </select>
          </label>
        ) : null}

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
          <Flag
            label={i18n.t('field.required')}
            checked={field.required === true}
            disabled={readOnly}
            onChange={(checked) => onUpdate({ required: checked })}
          />
        ) : null}

        {field.type === 'text' ? (
          <>
            <CommitNumberInput
              key={`${field.id}:minLength:${field.minLength ?? ''}`}
              label={i18n.t('field.minLength')}
              value={field.minLength}
              min={0}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ minLength: value }, `prop:${field.id}:minLength`)}
            />
            <CommitNumberInput
              key={`${field.id}:maxLength:${field.maxLength ?? ''}`}
              label={i18n.t('field.maxLength')}
              value={field.maxLength}
              min={1}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ maxLength: value }, `prop:${field.id}:maxLength`)}
            />
            <label className="cfb-props__field">
              <span className="cfb-props__label">{i18n.t('field.pattern')}</span>
              <input
                className="cfb-input cfb-input--sm cfb-mono"
                value={field.pattern ?? ''}
                disabled={readOnly}
                onChange={(event) => onUpdate({ pattern: event.target.value }, `prop:${field.id}:pattern`)}
              />
            </label>
            <label className="cfb-props__field">
              <span className="cfb-props__label">{i18n.t('field.autocomplete')}</span>
              <input
                className="cfb-input cfb-input--sm"
                value={field.autocomplete ?? ''}
                disabled={readOnly}
                onChange={(event) =>
                  onUpdate({ autocomplete: event.target.value }, `prop:${field.id}:autocomplete`)
                }
              />
            </label>
          </>
        ) : null}

        {field.type === 'textarea' ? (
          <>
            <CommitNumberInput
              key={`${field.id}:rows:${field.rows ?? ''}`}
              label={i18n.t('field.rows')}
              value={field.rows}
              min={1}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ rows: value }, `prop:${field.id}:rows`)}
            />
            <CommitNumberInput
              key={`${field.id}:minLength:${field.minLength ?? ''}`}
              label={i18n.t('field.minLength')}
              value={field.minLength}
              min={0}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ minLength: value }, `prop:${field.id}:minLength`)}
            />
            <CommitNumberInput
              key={`${field.id}:maxLength:${field.maxLength ?? ''}`}
              label={i18n.t('field.maxLength')}
              value={field.maxLength}
              min={1}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ maxLength: value }, `prop:${field.id}:maxLength`)}
            />
          </>
        ) : null}

        {field.type === 'select' ? (
          <Flag
            label={i18n.t('field.multiple')}
            checked={field.multiple === true}
            disabled={readOnly}
            onChange={(checked) => onUpdate({ multiple: checked })}
          />
        ) : null}

        {field.type === 'checkbox-group' || field.type === 'radio-group' ? (
          <Flag
            label={i18n.t('field.inline')}
            checked={field.inline === true}
            disabled={readOnly}
            onChange={(checked) => onUpdate({ inline: checked })}
          />
        ) : null}

        {field.type === 'checkbox-group' || field.type === 'checkbox' ? (
          <Flag
            label={i18n.t('field.toggle')}
            checked={field.toggle === true}
            disabled={readOnly}
            onChange={(checked) => onUpdate({ toggle: checked })}
          />
        ) : null}

        {field.type === 'checkbox' ? (
          <Flag
            label={i18n.t('field.checked')}
            checked={field.checked === true}
            disabled={readOnly}
            onChange={(checked) => onUpdate({ checked })}
          />
        ) : null}

        {field.type === 'file' ? (
          <>
            <Flag
              label={i18n.t('field.multiple')}
              checked={field.multiple === true}
              disabled={readOnly}
              onChange={(checked) => onUpdate({ multiple: checked })}
            />
            <label className="cfb-props__field">
              <span className="cfb-props__label">{i18n.t('field.accept')}</span>
              <input
                className="cfb-input cfb-input--sm"
                value={field.accept ?? ''}
                disabled={readOnly}
                onChange={(event) => onUpdate({ accept: event.target.value }, `prop:${field.id}:accept`)}
              />
            </label>
          </>
        ) : null}

        {field.type === 'number' ? (
          <>
            <CommitNumberInput
              key={`${field.id}:min:${field.min ?? ''}`}
              label={i18n.t('field.min')}
              value={field.min}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ min: value }, `prop:${field.id}:min`)}
            />
            <CommitNumberInput
              key={`${field.id}:max:${field.max ?? ''}`}
              label={i18n.t('field.max')}
              value={field.max}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ max: value }, `prop:${field.id}:max`)}
            />
            <CommitNumberInput
              key={`${field.id}:step:${field.step ?? ''}`}
              label={i18n.t('field.step')}
              value={field.step}
              min={0}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ step: value }, `prop:${field.id}:step`)}
            />
          </>
        ) : null}

        {field.type === 'date' ? (
          <>
            <label className="cfb-props__field">
              <span className="cfb-props__label">{i18n.t('field.min')}</span>
              <input
                className="cfb-input cfb-input--sm"
                value={field.min ?? ''}
                disabled={readOnly}
                onChange={(event) => onUpdate({ min: event.target.value }, `prop:${field.id}:min`)}
              />
            </label>
            <label className="cfb-props__field">
              <span className="cfb-props__label">{i18n.t('field.max')}</span>
              <input
                className="cfb-input cfb-input--sm"
                value={field.max ?? ''}
                disabled={readOnly}
                onChange={(event) => onUpdate({ max: event.target.value }, `prop:${field.id}:max`)}
              />
            </label>
            <CommitNumberInput
              key={`${field.id}:step:${field.step ?? ''}`}
              label={i18n.t('field.step')}
              value={field.step}
              min={0}
              disabled={readOnly}
              onCommit={(value) => onUpdate({ step: value }, `prop:${field.id}:step`)}
            />
          </>
        ) : null}

        {field.type === 'hidden' ? (
          <label className="cfb-props__field">
            <span className="cfb-props__label">{i18n.t('field.value')}</span>
            <input
              className="cfb-input cfb-input--sm"
              value={field.value ?? ''}
              disabled={readOnly}
              onChange={(event) => onUpdate({ value: event.target.value }, `prop:${field.id}:value`)}
            />
          </label>
        ) : null}

        {field.type === 'button' ? (
          <label className="cfb-props__field">
            <span className="cfb-props__label">{i18n.t('field.buttonStyle')}</span>
            <input
              className="cfb-input cfb-input--sm"
              value={field.buttonStyle ?? ''}
              disabled={readOnly}
              onChange={(event) =>
                onUpdate({ buttonStyle: event.target.value }, `prop:${field.id}:buttonStyle`)
              }
            />
          </label>
        ) : null}

        {field.type === 'custom' ? (
          <CommitJsonTextarea
            key={`${field.id}:${JSON.stringify(controlConfig)}`}
            label={i18n.t('field.controlConfig')}
            value={controlConfig}
            disabled={readOnly}
            invalidLabel={i18n.t('field.invalidJson')}
            onCommit={(value) => onUpdate({ controlConfig: value })}
          />
        ) : null}
      </div>

      {hasValues ? <OptionsEditor field={field} i18n={i18n} readOnly={readOnly} onUpdate={onUpdate} /> : null}

      <UserAttrsEditor
        field={field}
        definitions={userAttrDefinitions}
        i18n={i18n}
        readOnly={readOnly}
        onChange={updateAttrs}
      />

      <AttrsEditor
        key={field.id}
        attrs={field.attrs ?? {}}
        i18n={i18n}
        readOnly={readOnly}
        hiddenKeys={userAttrKeys}
        onChange={updateAttrs}
      />
    </aside>
  )
}
