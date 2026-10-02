import { Monitor, Moon, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { setTheme, useTheme } from './theme'
import type { Theme } from './theme'
import { useThumb } from './useThumb'

const OPTIONS: Array<{ value: Theme; label: string; icon: LucideIcon }> = [
  { value: 'system', label: 'Match system', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

/** Appearance: match the system, or force light or dark. */
export function ThemeToggle() {
  const theme = useTheme()
  const ref = useThumb<HTMLDivElement>()
  return (
    <div ref={ref} className="theme" role="group" aria-label="Appearance">
      <span className="thumb" aria-hidden="true" />
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          className="theme__btn"
          aria-pressed={theme === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
        >
          <Icon size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
