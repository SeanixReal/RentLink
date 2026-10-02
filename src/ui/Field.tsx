import { useId, useState } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { CircleAlert, Eye, EyeOff } from 'lucide-react'
import { cx } from './cx'

interface FieldChrome {
  label: string
  hint?: string
  error?: string
  /** Marks the field as not required. Required is the default and is not marked. */
  optional?: boolean
}

interface ShellProps extends FieldChrome {
  id: string
  className?: string
  children: ReactNode
}

function FieldShell({ id, label, hint, error, optional, className, children }: ShellProps) {
  return (
    <div className={cx('field', error && 'field--invalid', className)}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional ? <span className="field__optional">Optional</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${id}-error`} role="alert">
          <CircleAlert size={14} strokeWidth={2.25} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}

function describedBy(id: string, hint?: string, error?: string) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & FieldChrome & { className?: string }

export function TextField({ label, hint, error, optional, className, ...input }: InputProps) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <input
        id={id}
        className="input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...input}
      />
    </FieldShell>
  )
}

export function PasswordField({ label, hint, error, optional, className, ...input }: InputProps) {
  const id = useId()
  const [shown, setShown] = useState(false)
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <div className="input-affix input-affix--end">
        <input
          id={id}
          className="input"
          type={shown ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          {...input}
        />
        <button
          type="button"
          className="input-affix__button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
        >
          {shown ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
        </button>
      </div>
    </FieldShell>
  )
}

/** Peso amount input. Keeps the typed text; callers parse it with parseAmount. */
export function MoneyField({ label, hint, error, optional, className, ...input }: InputProps) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <div className="input-affix">
        <span className="input-affix__prefix" aria-hidden="true">
          ₱
        </span>
        <input
          id={id}
          className="input"
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          {...input}
        />
      </div>
    </FieldShell>
  )
}

type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> & FieldChrome & { className?: string }

export function TextAreaField({ label, hint, error, optional, className, ...input }: TextAreaProps) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <textarea
        id={id}
        className="textarea"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...input}
      />
    </FieldShell>
  )
}

export interface Option {
  value: string
  label: string
  disabled?: boolean
}

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> &
  FieldChrome & { className?: string; options: Option[]; placeholder?: string }

export function SelectField({
  label,
  hint,
  error,
  optional,
  className,
  options,
  placeholder,
  ...select
}: SelectProps) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <select
        id={id}
        className="select"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...select}
      >
        {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}

export interface Choice {
  value: string
  title: string
  description?: string
}

interface ChoiceGroupProps {
  legend: string
  name: string
  value: string
  onChange: (value: string) => void
  choices: Choice[]
  error?: string
}

/** Radio buttons drawn as selectable cards. */
export function ChoiceGroup({ legend, name, value, onChange, choices, error }: ChoiceGroupProps) {
  return (
    <fieldset className={cx('choices', error && 'field--invalid')}>
      <legend className="field__label">{legend}</legend>
      {choices.map((c) => (
        <label key={c.value} className="choice">
          <input
            type="radio"
            name={name}
            value={c.value}
            checked={value === c.value}
            onChange={() => onChange(c.value)}
          />
          <span className="choice__title">{c.title}</span>
          {c.description ? <span className="choice__desc">{c.description}</span> : null}
        </label>
      ))}
      {error ? (
        <p className="field__error" role="alert" style={{ gridColumn: '1 / -1' }}>
          <CircleAlert size={14} strokeWidth={2.25} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </fieldset>
  )
}
