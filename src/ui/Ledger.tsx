import type { ReactNode } from 'react'
import { cx } from './cx'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  /** Right-aligned tabular numbers (money, counts). */
  numeric?: boolean
  /** The row's title cell: shown full-width and unlabeled in the stacked phone layout. */
  primary?: boolean
  /** Hidden when the table's container is narrow, to keep it inside the page. */
  low?: boolean
  /** Hidden sooner than `low`: for the least useful columns of a wide table. */
  lower?: boolean
  /** Never wraps (dates, serials). */
  nowrap?: boolean
  /** Buttons and links for the row. Header is visually hidden. */
  actions?: boolean
  /** Label shown beside the value in the stacked phone layout. Defaults to the header. */
  label?: string
}

interface LedgerProps<T> {
  rows: T[]
  columns: Column<T>[]
  getKey: (row: T) => string
  /** Accessible name for the table. */
  caption: string
  /** A totals line under a double rule: a label for the first column and values by column key. */
  totals?: { label: ReactNode; values: Record<string, ReactNode> }
  footer?: ReactNode
  className?: string
}

/**
 * A ruled ledger. It adapts to its own container: narrow containers drop low-priority columns,
 * and phone-width ones turn every row into a stacked statement line (label and value pairs),
 * so nothing scrolls horizontally.
 */
export function Ledger<T>({ rows, columns, getKey, caption, totals, footer, className }: LedgerProps<T>) {
  return (
    <div className={cx('ledger-wrap', className)}>
      <table className="ledger">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cx(c.numeric && 'is-num', c.low && 'is-low', c.lower && 'is-lower', c.actions && 'ledger__actions')}
              >
                {c.actions ? <span className="sr-only">{c.header}</span> : c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getKey(row)}>
              {columns.map((c) => (
                <td
                  key={c.key}
                  data-label={c.label ?? c.header}
                  data-primary={c.primary ? '' : undefined}
                  className={cx(
                    c.numeric && 'is-num',
                    c.low && 'is-low',
                    c.lower && 'is-lower',
                    c.nowrap && 'nowrap',
                    c.actions && 'ledger__actions',
                  )}
                >
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {totals ? (
          <tfoot>
            <tr>
              {columns.map((c, i) => (
                <td
                  key={c.key}
                  data-label={c.label ?? c.header}
                  data-primary={i === 0 ? '' : undefined}
                  className={cx(c.numeric && 'is-num', c.low && 'is-low', c.lower && 'is-lower', c.actions && 'ledger__actions')}
                >
                  {i === 0 ? totals.label : totals.values[c.key]}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
        {footer ? <tfoot>{footer}</tfoot> : null}
      </table>
    </div>
  )
}
