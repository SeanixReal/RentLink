import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { Serial } from './Serial'

const SERIAL = /\b((?:BL|RC|MR)-\d{4}-\d{4})\b/g

/** Sets any serial numbers found inside a sentence in the monospaced face. */
export function serialize(text: string): ReactNode {
  const parts = text.split(SERIAL)
  if (parts.length === 1) return text
  return parts.map((part, i) => (i % 2 === 1 ? <Serial key={i}>{part}</Serial> : <Fragment key={i}>{part}</Fragment>))
}
