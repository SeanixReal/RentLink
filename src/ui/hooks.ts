import { useEffect } from 'react'
import type { RefObject } from 'react'

/** Sets the browser tab title, "Billing · RentLink". */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · RentLink` : 'RentLink'
  }, [title])
}

/** After a failed submit, moves keyboard focus to the first invalid field in the form. */
export function useFocusFirstInvalid(errors: Record<string, string>, formRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (Object.keys(errors).length === 0) return
    const form = formRef.current
    const target =
      form?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] input') ?? null
    target?.focus()
  }, [errors, formRef])
}

/** True when the user asked the system for less motion. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
