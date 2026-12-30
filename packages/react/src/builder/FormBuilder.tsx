import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'

import {
  createFormStore,
  createI18n,
  getFormData,
  parseDefinition,
  parseField,
  serializeDefinition,
} from '@conexys/form-builder-core'
import type { FieldType, FormField } from '@conexys/form-builder-core'

import { FormRender } from '../FormRender'
import { getControl, getRegisteredControls } from '../controls/registry'
import { cx, labelText } from '../field-utils'
import { BuilderCanvas } from './BuilderCanvas'
import { BuilderToolbar } from './BuilderToolbar'
import { ControlPalette } from './ControlPalette'
import { PropertiesPanel } from './PropertiesPanel'
import { PALETTE_ICONS, createDefaultField } from './defaults'
import { CANVAS_DROPPABLE_ID, resolveDrop, type DragSource } from './dnd-utils'
import { applyUserAttrDefaults } from './user-attrs'
import { runUserEvents } from './user-events'
import type {
  BuilderDevice,
  BuilderView,
  FormBuilderActionButton,
  FormBuilderProps,
  FormBuilderRef,
} from './types'

/**
 * Editor visual de formularios: paleta, lienzo ordenable con drag & drop,
 * panel de propiedades, toolbar con undo/redo y vistas de preview/render.
 */
export const FormBuilder = forwardRef<FormBuilderRef, FormBuilderProps>(function FormBuilder(props, ref) {
  const {
    value,
    defaultValue,
    onChange,
    onSave,
    onAddField,
    onRemoveField,
    onMoveField,
    onFieldUpdate,
    onFieldSelect,
    onOpenFieldEdit,
    onCloseFieldEdit,
    onClear,
    options = {},
    theme,
    className,
    id,
    ariaLabel,
    dir,
  } = props

  const [store] = useState(() =>
    createFormStore(value ?? defaultValue, { historyLimit: options.historyLimit }),
  )

  const subscribe = useCallback((listener: () => void) => store.subscribe(() => listener()), [store])
  const getSnapshot = useCallback(() => store.getState(), [store])
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const i18n = useMemo(
    () => createI18n(options.locale ?? 'es', options.messages),
    [options.locale, options.messages],
  )

  const readOnly = options.readOnly === true
  const showToolbar = options.showToolbar !== false
  const resolvedTheme = theme ?? options.theme

  const reactId = useId().replace(/:/g, '')
  const builderId = id ?? `cfb-builder-${reactId}`

  const [view, setView] = useState<BuilderView>('edit')
  const [device, setDevice] = useState<BuilderDevice>('desktop')
  const [activeDrag, setActiveDrag] = useState<DragSource | null>(null)

  const callbacksRef = useRef({
    onChange,
    onSave,
    onAddField,
    onRemoveField,
    onMoveField,
    onFieldUpdate,
    onFieldSelect,
    onOpenFieldEdit,
    onCloseFieldEdit,
    onClear,
    typeUserEvents: options.typeUserEvents,
  })
  const lastSelectedRef = useRef<string | null>(null)
  const suppressChangeRef = useRef(false)
  const lastDragEndRef = useRef(0)

  useEffect(() => {
    callbacksRef.current = {
      onChange,
      onSave,
      onAddField,
      onRemoveField,
      onMoveField,
      onFieldUpdate,
      onFieldSelect,
      onOpenFieldEdit,
      onCloseFieldEdit,
      onClear,
      typeUserEvents: options.typeUserEvents,
    }
  })

  useEffect(() => {
    return store.subscribe((nextState, event) => {
      if (!event) {
        return
      }
      const callbacks = callbacksRef.current
      switch (event.type) {
        case 'field:add':
          callbacks.onAddField?.(event.field, event.index)
          runUserEvents(
            'onAdd',
            { field: event.field, definition: nextState.definition, event },
            callbacks.typeUserEvents,
          )
          break
        case 'field:remove':
          callbacks.onRemoveField?.(event.field)
          runUserEvents(
            'onRemove',
            { field: event.field, definition: nextState.definition, event },
            callbacks.typeUserEvents,
          )
          break
        case 'field:move':
          callbacks.onMoveField?.(event.field, event.from, event.to)
          break
        case 'field:update':
          callbacks.onFieldUpdate?.(event.field, event.previous)
          runUserEvents(
            'onChange',
            {
              field: event.field,
              previous: event.previous,
              definition: nextState.definition,
              event,
            },
            callbacks.typeUserEvents,
          )
          break
        case 'field:select': {
          callbacks.onFieldSelect?.(event.id)
          if (event.id) {
            lastSelectedRef.current = event.id
            callbacks.onOpenFieldEdit?.(event.id)
          } else {
            callbacks.onCloseFieldEdit?.(lastSelectedRef.current)
            lastSelectedRef.current = null
          }
          break
        }
        case 'form:change':
          if (!suppressChangeRef.current) {
            callbacks.onChange?.(nextState.definition, event)
          }
          break
        case 'form:clear':
          callbacks.onClear?.()
          break
      }
    })
  }, [store])

  // Sincroniza el modo controlado: si `value` cambia desde fuera, se reemplaza el estado
  // sin emitir `onChange`.
  useEffect(() => {
    if (value === undefined) {
      return
    }
    const parsed = parseDefinition(value)
    if (JSON.stringify(parsed) !== JSON.stringify(store.getState().definition)) {
      suppressChangeRef.current = true
      try {
        store.reset(parsed)
      } finally {
        suppressChangeRef.current = false
      }
    }
  }, [store, value])

  // Atajos: Ctrl/Cmd+Z / Shift+Z / Y (historial), Ctrl/Cmd+S (guardar),
  // Ctrl/Cmd+D (duplicar seleccionado), Escape (cerrar panel), Delete (eliminar seleccionado).
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (readOnly) {
        return
      }
      const target = event.target as HTMLElement | null
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
        return
      }
      const key = event.key.toLowerCase()
      if (event.metaKey || event.ctrlKey) {
        if (key === 'z' && !event.shiftKey) {
          event.preventDefault()
          store.undo()
        } else if ((key === 'z' && event.shiftKey) || key === 'y') {
          event.preventDefault()
          store.redo()
        } else if (key === 's') {
          const save = callbacksRef.current.onSave
          if (save) {
            event.preventDefault()
            const current = store.getState().definition
            save(current, getFormData(current))
          }
        } else if (key === 'd') {
          const selectedId = store.getState().selectedId
          if (selectedId) {
            event.preventDefault()
            const copy = store.duplicateField(selectedId)
            store.selectField(copy.id)
          }
        }
        return
      }
      if (event.key === 'Escape') {
        if (store.getState().selectedId !== null) {
          store.selectField(null)
        }
      } else if (event.key === 'Delete') {
        const selectedId = store.getState().selectedId
        if (selectedId) {
          try {
            store.removeField(selectedId)
          } catch {
            // Campo inexistente: nada que eliminar.
          }
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [readOnly, store])

  const addFieldAt = useCallback(
    (type: FieldType, index?: number, controlType?: string) => {
      if (readOnly) {
        return
      }
      const current = store.getState().definition
      const base = createDefaultField(type, current, i18n)
      let field = base
      if (type === 'custom' && controlType !== undefined) {
        const registration = getControl(controlType)
        const label =
          registration?.label ??
          (registration?.labelKey !== undefined
            ? i18n.t(registration.labelKey, undefined, registration.type)
            : undefined)
        field = parseField({
          ...base,
          ...(registration?.defaultField ?? {}),
          id: base.id,
          name: base.name,
          ...(label !== undefined ? { label } : {}),
          controlConfig: {
            ...(registration?.defaultField?.controlConfig ?? {}),
            type: controlType,
          },
        })
      }
      field = applyUserAttrDefaults(field, type, options.typeUserAttrs)
      store.addField(field, index)
      store.selectField(field.id)
    },
    [i18n, options.typeUserAttrs, readOnly, store],
  )

  const handlePaletteAdd = useCallback(
    (type: FieldType, controlType?: string) => {
      if (Date.now() - lastDragEndRef.current < 250) {
        return
      }
      addFieldAt(type, undefined, controlType)
    },
    [addFieldAt],
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const collisionDetection = useCallback<CollisionDetection>((args) => {
    const pointerCollisions = pointerWithin(args)
    const fieldCollision = pointerCollisions.find((collision) => collision.id !== CANVAS_DROPPABLE_ID)
    if (fieldCollision) {
      return [fieldCollision]
    }
    const canvasCollision = pointerCollisions.find((collision) => collision.id === CANVAS_DROPPABLE_ID)
    if (canvasCollision) {
      return [canvasCollision]
    }
    return closestCenter(args)
  }, [])

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const source = event.active.data.current as DragSource | undefined
    setActiveDrag(source ?? null)
  }, [])

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveDrag(null)
      lastDragEndRef.current = Date.now()
      const source = event.active.data.current as DragSource | undefined
      if (!source || readOnly) {
        return
      }
      const ids = store.getState().definition.fields.map((field) => field.id)
      const overId = event.over ? String(event.over.id) : null
      const action = resolveDrop(source, overId, ids)
      if (!action) {
        return
      }
      if (action.kind === 'add') {
        addFieldAt(action.type, action.index, action.controlType)
      } else {
        store.moveField(action.id, action.toIndex)
      }
    },
    [addFieldAt, readOnly, store],
  )

  const handleDragCancel = useCallback(() => {
    setActiveDrag(null)
  }, [])

  const handleSelect = useCallback(
    (fieldId: string) => {
      store.selectField(fieldId)
    },
    [store],
  )

  const handleClose = useCallback(() => {
    store.selectField(null)
  }, [store])

  const handleDuplicate = useCallback(
    (fieldId: string) => {
      if (readOnly) {
        return
      }
      const source = store.getState().definition.fields.find((field) => field.id === fieldId)
      const copy = store.duplicateField(fieldId)
      if (source) {
        const index = store.getState().definition.fields.findIndex((field) => field.id === copy.id)
        runUserEvents(
          'onClone',
          {
            field: copy,
            source,
            definition: store.getState().definition,
            event: { type: 'field:add', field: copy, index },
          },
          callbacksRef.current.typeUserEvents,
        )
      }
      store.selectField(copy.id)
    },
    [readOnly, store],
  )

  const handleRemove = useCallback(
    (fieldId: string) => {
      if (readOnly) {
        return
      }
      store.removeField(fieldId)
    },
    [readOnly, store],
  )

  const handleClear = useCallback(() => {
    if (readOnly) {
      return
    }
    store.clearFields()
  }, [readOnly, store])

  const handleSave = useCallback(() => {
    const current = store.getState().definition
    onSave?.(current, getFormData(current))
  }, [onSave, store])

  const handleAction = useCallback(
    (button: FormBuilderActionButton) => {
      button.onClick?.(store.getState().definition)
    },
    [store],
  )

  const handleTemplate = useCallback(
    (templateId: string) => {
      const template = options.templates?.find((candidate) => candidate.id === templateId)
      if (!template || readOnly) {
        return
      }
      store.reset(template.definition)
      setView('edit')
    },
    [options.templates, readOnly, store],
  )

  const updateSelected = useCallback(
    (patch: Partial<FormField>, mergeKey?: string) => {
      const selectedId = store.getState().selectedId
      if (!selectedId || readOnly) {
        return
      }
      try {
        store.updateField(selectedId, patch, mergeKey ? { mergeKey } : undefined)
      } catch {
        // Cambios intermedios inválidos (p. ej. un nombre vacío) se ignoran.
      }
    },
    [readOnly, store],
  )

  useImperativeHandle(
    ref,
    () => ({
      getData: () => store.getState().definition,
      setData: (definition) => {
        store.reset(definition)
      },
      clear: () => {
        if (!readOnly) {
          store.clearFields()
        }
      },
      showData: () => serializeDefinition(store.getState().definition, { pretty: true }),
      toggleFieldEdit: (fieldId) => {
        store.selectField(store.getState().selectedId === fieldId ? null : fieldId)
      },
      closeAllFieldEdit: () => {
        store.selectField(null)
      },
      undo: () => store.undo(),
      redo: () => store.redo(),
      validate: () => parseDefinition(store.getState().definition),
    }),
    [readOnly, store],
  )

  const selectedField = state.selectedId
    ? (state.definition.fields.find((field) => field.id === state.selectedId) ?? null)
    : null

  const activeDragLabel = useMemo(() => {
    if (!activeDrag) {
      return null
    }
    if (activeDrag.from === 'palette') {
      if (activeDrag.controlType !== undefined) {
        const registration = getControl(activeDrag.controlType)
        const label =
          registration?.label ??
          (registration?.labelKey !== undefined
            ? i18n.t(registration.labelKey, undefined, registration.type)
            : i18n.t(activeDrag.controlType, undefined, activeDrag.controlType))
        return `${registration?.icon ?? '◆'} ${label}`
      }
      return `${PALETTE_ICONS[activeDrag.type]} ${i18n.t(activeDrag.type)}`
    }
    const field = state.definition.fields.find((candidate) => candidate.id === activeDrag.id)
    return field ? `${i18n.t(field.type)}: ${labelText(field, i18n)}` : i18n.t('builder.dragHandle')
  }, [activeDrag, i18n, state.definition.fields])

  return (
    <div
      id={builderId}
      className={cx(
        'cfb-builder',
        'cfb-form-wrapper',
        resolvedTheme ? `cfb-theme-${resolvedTheme}` : undefined,
        `cfb-builder--view-${view}`,
        className,
      )}
      role={ariaLabel ? 'region' : undefined}
      aria-label={ariaLabel}
      dir={dir}
      data-testid="cfb-builder"
    >
      {view === 'render' ? (
        <div className="cfb-builder__render">
          <div className="cfb-builder__render-bar">
            <button type="button" className="cfb-builder-btn" onClick={() => setView('edit')}>
              <span aria-hidden="true">←</span> {i18n.t('builder.backToEdit')}
            </button>
          </div>
          <FormRender
            definition={state.definition}
            locale={options.locale}
            messages={options.messages}
            theme={resolvedTheme}
            controlConfig={options.controlConfig}
            ariaLabel={ariaLabel}
            dir={dir}
          />
        </div>
      ) : (
        <>
          {showToolbar ? (
            <BuilderToolbar
              i18n={i18n}
              view={view}
              canUndo={state.canUndo}
              canRedo={state.canRedo}
              hasFields={state.definition.fields.length > 0}
              readOnly={readOnly}
              actionButtons={options.actionButtons}
              templates={options.templates}
              onUndo={() => store.undo()}
              onRedo={() => store.redo()}
              onClear={handleClear}
              onView={(nextView) => setView(nextView)}
              onRender={() => setView('render')}
              onSave={onSave ? handleSave : undefined}
              onAction={handleAction}
              onTemplate={handleTemplate}
            />
          ) : null}

          {view === 'preview' ? (
            <div className="cfb-builder__preview">
              <div className="cfb-builder__preview-bar" role="group" aria-label={i18n.t('builder.preview')}>
                {(['desktop', 'tablet', 'mobile'] as const).map((candidate) => (
                  <button
                    key={candidate}
                    type="button"
                    className={cx('cfb-builder-btn', device === candidate && 'cfb-builder-btn--active')}
                    aria-pressed={device === candidate}
                    onClick={() => setDevice(candidate)}
                  >
                    {i18n.t(`builder.device.${candidate}`)}
                  </button>
                ))}
              </div>
              <div className={cx('cfb-builder__preview-stage', `cfb-builder__preview-stage--${device}`)}>
                <div className="cfb-builder__preview-frame">
                  <FormRender
                    definition={state.definition}
                    locale={options.locale}
                    messages={options.messages}
                    theme={resolvedTheme}
                    controlConfig={options.controlConfig}
                    ariaLabel={ariaLabel}
                    dir={dir}
                  />
                </div>
              </div>
            </div>
          ) : (
            <DndContext
              id={`${builderId}-dnd`}
              sensors={sensors}
              collisionDetection={collisionDetection}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={handleDragCancel}
            >
              <div className="cfb-builder__body">
                <ControlPalette
                  i18n={i18n}
                  disabled={readOnly}
                  onAdd={handlePaletteAdd}
                  registeredControls={getRegisteredControls()}
                />
                <BuilderCanvas
                  definition={state.definition}
                  selectedId={state.selectedId}
                  i18n={i18n}
                  formId={`${builderId}-canvas`}
                  readOnly={readOnly}
                  controlConfig={options.controlConfig}
                  onSelect={handleSelect}
                  onDuplicate={handleDuplicate}
                  onRemove={handleRemove}
                />
                <PropertiesPanel
                  field={selectedField}
                  i18n={i18n}
                  readOnly={readOnly}
                  onUpdate={updateSelected}
                  onClose={handleClose}
                  typeUserAttrs={options.typeUserAttrs}
                />
              </div>
              <DragOverlay>
                {activeDragLabel ? <div className="cfb-drag-overlay">{activeDragLabel}</div> : null}
              </DragOverlay>
            </DndContext>
          )}
        </>
      )}
    </div>
  )
})

export type { FormBuilderActionButton, FormBuilderProps, FormBuilderRef } from './types'
