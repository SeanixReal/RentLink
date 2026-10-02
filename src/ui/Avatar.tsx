import { cx } from './cx'

const HUES = ['', 'violet', 'rose', 'amber', 'teal', 'green'] as const

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/** A person's initials on a tinted glass disc. The tint comes from the name, so it stays the same for the same person. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  let sum = 0
  for (const ch of name) sum += ch.charCodeAt(0)
  const hue = HUES[sum % HUES.length]
  return (
    <span className={cx('avatar', hue && `avatar--${hue}`, className)} aria-hidden="true">
      {initials(name)}
    </span>
  )
}
