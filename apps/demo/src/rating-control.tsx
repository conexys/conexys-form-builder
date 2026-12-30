import { controlPlugin, unregisterControl, type ControlComponentProps } from '@conexys/form-builder'

function RatingInput({ value, onChange, disabled, readOnly, config, id, error }: ControlComponentProps) {
  const max = typeof config.max === 'number' ? config.max : 5
  const current =
    typeof value === 'number' ? value : typeof value === 'string' && value !== '' ? Number(value) : 0

  return (
    <div className="demo-rating" id={id} aria-invalid={error ? true : undefined}>
      <div className="demo-rating__stars" role="group" aria-label="Valoración">
        {Array.from({ length: max }, (_, index) => {
          const score = index + 1
          const active = score <= current
          return (
            <button
              key={score}
              type="button"
              className={active ? 'demo-rating__star demo-rating__star--active' : 'demo-rating__star'}
              aria-label={`${score} de ${max}`}
              disabled={disabled}
              onClick={() => {
                if (!readOnly) {
                  onChange(score)
                }
              }}
            >
              ★
            </button>
          )
        })}
      </div>
      <output className="demo-rating__value">{current > 0 ? `${current}/${max}` : `—/${max}`}</output>
    </div>
  )
}

/**
 * Plugin de ejemplo: registra el control "Valoración" y sus etiquetas i18n.
 * Se guarda en el JSON como `type: "custom"` con `controlConfig.type: "rating"`.
 */
controlPlugin({
  name: 'rating',
  install: (api) => {
    api.addMessages('es', { 'rating.label': 'Valoración' })
    api.addMessages('en', { 'rating.label': 'Rating' })
    api.registerControl({
      type: 'rating',
      labelKey: 'rating.label',
      icon: '★',
      component: RatingInput,
      defaultField: {
        description: 'Puntúa del 1 al 5 (control personalizado con controlPlugin)',
        controlConfig: { max: 5 },
      },
    })
  },
  uninstall: () => {
    unregisterControl('rating')
  },
})
