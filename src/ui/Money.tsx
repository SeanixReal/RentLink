import { cx } from './cx'

const fmt = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

interface MoneyProps {
  value: number
  /** Large form for amount-due boxes: smaller sign and centavos around big pesos. */
  display?: boolean
  className?: string
}

/** A peso amount with tabular numerals and the real ₱ sign. */
export function Money({ value, display, className }: MoneyProps) {
  if (!display) return <span className={cx('money', className)}>{fmt.format(value)}</span>
  const parts = fmt.formatToParts(value)
  const sign = parts.find((p) => p.type === 'currency')?.value ?? '₱'
  const whole = parts
    .filter((p) => p.type === 'integer' || p.type === 'group')
    .map((p) => p.value)
    .join('')
  const cents = parts.find((p) => p.type === 'fraction')?.value ?? '00'
  return (
    <span className={cx('money money--display', className)}>
      <span className="money__sign">{sign}</span>
      {whole}
      <span className="money__cents">.{cents}</span>
    </span>
  )
}
