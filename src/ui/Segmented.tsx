import { cx } from './cx'
import { useThumb } from './useThumb'

export interface SegmentOption<T extends string> {
  value: T
  label: string
  count?: number
}

interface SegmentedProps<T extends string> {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Accessible name for the group. */
  label: string
  className?: string
}

/** A row of mutually exclusive filter buttons on one glass track, with the highlighter sliding to the choice. */
export function Segmented<T extends string>({ options, value, onChange, label, className }: SegmentedProps<T>) {
  const ref = useThumb<HTMLDivElement>()
  return (
    <div ref={ref} role="group" aria-label={label} className={cx('seg', options.length === 3 && 'seg--3', className)}>
      <span className="thumb" aria-hidden="true" />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="seg__btn"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.count !== undefined ? <span className="seg__count">{o.count}</span> : null}
        </button>
      ))}
    </div>
  )
}
