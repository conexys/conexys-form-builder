import { registerControl, type ControlComponentProps } from '@conexys/form-builder'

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
 * Control personalizado de ejemplo: se registra en la paleta del editor como
 * "Valoración" y se guarda en el JSON como `type: "custom"` con
 * `controlConfig: { type: "rating", max: 5 }`.
 */
registerControl({
  type: 'rating',
  label: 'Valoración',
  icon: '★',
  component: RatingInput,
  defaultField: {
    description: 'Control personalizado registrado con registerControl',
    controlConfig: { max: 5 },
  },
})
