import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'

const ACTIVE = '[aria-current="page"], [aria-selected="true"], [aria-pressed="true"], [data-selected="true"]'

/**
 * The sliding highlighter. Put the returned ref on a `position: relative` container that holds a
 * `<span className="thumb" aria-hidden="true" />` and the items. The hook measures the active item
 * (aria-current, aria-selected, aria-pressed or data-selected) into CSS variables, so the thumb glides
 * between items, and between rows when a control wraps on a phone. It sets data-thumb="on" once the
 * thumb is placed; styles that depend on the thumb sitting under the active item key off that.
 */
export function useThumb<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  const measure = useCallback(() => {
    const host = ref.current
    if (!host) return
    const active = host.querySelector<HTMLElement>(ACTIVE)
    if (!active || active.offsetWidth === 0) {
      host.dataset.thumb = 'off'
      host.style.setProperty('--thumb-o', '0')
      return
    }
    host.style.setProperty('--thumb-x', `${active.offsetLeft}px`)
    host.style.setProperty('--thumb-y', `${active.offsetTop}px`)
    host.style.setProperty('--thumb-w', `${active.offsetWidth}px`)
    host.style.setProperty('--thumb-h', `${active.offsetHeight}px`)
    host.style.setProperty('--thumb-o', '1')
    host.dataset.thumb = 'on'
  }, [])

  // After every render: a count or a label changing can change an item's width.
  useLayoutEffect(() => {
    measure()
  })

  useEffect(() => {
    const host = ref.current
    if (!host) return
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    void document.fonts?.ready.then(measure)
    // Motion only after the first placement, so the thumb doesn't fly in from the corner.
    const frame = requestAnimationFrame(() => {
      host.dataset.thumbAnim = ''
    })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [measure])

  return ref
}
