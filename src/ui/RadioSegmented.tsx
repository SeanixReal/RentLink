import { CircleAlert } from 'lucide-react'
import { cx } from './cx'

interface RadioSegmentedProps<T extends string> {
  legend: string
  name: string
  options: Array<{ value: T; label: string }>
  /** Empty string means nothing is chosen yet. */
  value: T | ''
  onChange: (value: T) => void
  error?: string
  className?: string
}

/**
 * A single choice drawn as joined boxes, like check boxes on a printed form. Real radio
 * inputs underneath, so arrow keys, screen readers and form semantics all work.
 * Nothing is pre-selected: a choice that lands in a permanent record is made on purpose.
 */
export function RadioSegmented<T extends string>({ legend, name, options, value, onChange, error, className }: RadioSegmentedProps<T>) {
  return (
    <fieldset className={cx('field', 'radio-field', error && 'field--invalid', className)} data-invalid={error ? 'true' : undefined}>
      <legend className="field__label">{legend}</legend>
      <div className="seg seg--radio">
        {options.map((o) => (
          <label key={o.value} className="seg__btn">
            <input
              className="sr-only"
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
      {error ? (
        <p className="field__error" role="alert">
          <CircleAlert size={14} strokeWidth={2.25} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </fieldset>
  )
}
