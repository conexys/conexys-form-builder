import type { I18n } from '@conexys/form-builder-core'

import { cx } from '../field-utils'
import type { FormBuilderActionButton, FormTemplate } from './types'

interface BuilderToolbarProps {
  i18n: I18n
  view: 'edit' | 'preview'
  canUndo: boolean
  canRedo: boolean
  hasFields: boolean
  readOnly: boolean
  actionButtons?: FormBuilderActionButton[]
  templates?: FormTemplate[]
  onUndo: () => void
  onRedo: () => void
  onClear: () => void
  onView: (view: 'edit' | 'preview') => void
  onRender: () => void
  onSave?: () => void
  onAction?: (button: FormBuilderActionButton) => void
  onTemplate?: (templateId: string) => void
}

/** Barra superior del editor: historial, vistas, limpiar y acciones. */
export function BuilderToolbar({
  i18n,
  view,
  canUndo,
  canRedo,
  hasFields,
  readOnly,
  actionButtons,
  templates,
  onUndo,
  onRedo,
  onClear,
  onView,
  onRender,
  onSave,
  onAction,
  onTemplate,
}: BuilderToolbarProps) {
  return (
    <header className="cfb-builder__toolbar">
      <div className="cfb-builder__group" role="group" aria-label={`${i18n.t('undo')} / ${i18n.t('redo')}`}>
        <button
          type="button"
          className="cfb-builder-btn"
          disabled={!canUndo || readOnly}
          aria-label={i18n.t('undo')}
          title={`${i18n.t('undo')} (Ctrl/Cmd+Z)`}
          onClick={onUndo}
        >
          <span aria-hidden="true">↶</span>
          <span>{i18n.t('undo')}</span>
        </button>
        <button
          type="button"
          className="cfb-builder-btn"
          disabled={!canRedo || readOnly}
          aria-label={i18n.t('redo')}
          title={`${i18n.t('redo')} (Ctrl/Cmd+Shift+Z)`}
          onClick={onRedo}
        >
          <span aria-hidden="true">↷</span>
          <span>{i18n.t('redo')}</span>
        </button>
      </div>

      <div
        className="cfb-builder__modes"
        role="group"
        aria-label={`${i18n.t('builder.preview')} / ${i18n.t('builder.render')}`}
      >
        <button
          type="button"
          className={cx('cfb-builder-btn', view === 'edit' && 'cfb-builder-btn--active')}
          aria-pressed={view === 'edit'}
          onClick={() => onView('edit')}
        >
          {i18n.t('builder.edit')}
        </button>
        <button
          type="button"
          className={cx('cfb-builder-btn', view === 'preview' && 'cfb-builder-btn--active')}
          aria-pressed={view === 'preview'}
          onClick={() => onView('preview')}
        >
          {i18n.t('builder.preview')}
        </button>
        <button type="button" className="cfb-builder-btn" onClick={onRender}>
          {i18n.t('builder.render')}
        </button>
      </div>

      <div className="cfb-builder__spacer" />

      {templates && templates.length > 0 ? (
        <select
          className="cfb-builder-select"
          aria-label={i18n.t('builder.templates')}
          value=""
          disabled={readOnly}
          onChange={(event) => {
            if (event.target.value) {
              onTemplate?.(event.target.value)
            }
          }}
        >
          <option value="">{i18n.t('builder.templates')}…</option>
          {templates.map((template) => (
            <option key={template.id} value={template.id}>
              {template.label}
            </option>
          ))}
        </select>
      ) : null}

      <div className="cfb-builder__group">
        <button
          type="button"
          className="cfb-builder-btn cfb-builder-btn--danger"
          disabled={!hasFields || readOnly}
          aria-label={i18n.t('clear')}
          title={i18n.t('clear')}
          onClick={onClear}
        >
          {i18n.t('clear')}
        </button>
        {actionButtons?.map((button) => (
          <button
            key={button.id}
            type="button"
            className={cx('cfb-builder-btn', button.className)}
            disabled={button.disabled === true}
            onClick={() => onAction?.(button)}
          >
            {button.label}
          </button>
        ))}
        {onSave ? (
          <button
            type="button"
            className="cfb-builder-btn cfb-builder-btn--primary"
            aria-label={i18n.t('save')}
            onClick={onSave}
          >
            {i18n.t('save')}
          </button>
        ) : null}
      </div>
    </header>
  )
}
