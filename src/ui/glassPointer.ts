/** Controls whose glass catches light where the pointer is (see the ::before rules in ui.css). */
const TARGETS = '.btn, .sidebar__link, .seg__btn, .demo, .tabbar__item'

/**
 * One delegated listener: while the pointer moves over a glass control, tell it where, so its
 * highlight follows. Fine pointers only; touch screens and keyboards get the plain state.
 */
export function initGlassPointer() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  let frame = 0
  let last: PointerEvent | null = null

  function apply() {
    frame = 0
    const event = last
    const target = event?.target
    if (!event || !(target instanceof Element)) return
    const el = target.closest<HTMLElement>(TARGETS)
    if (!el) return
    const box = el.getBoundingClientRect()
    el.style.setProperty('--px', `${event.clientX - box.left}px`)
    el.style.setProperty('--py', `${event.clientY - box.top}px`)
  }

  document.addEventListener(
    'pointermove',
    (event) => {
      last = event
      if (!frame) frame = requestAnimationFrame(apply)
    },
    { passive: true },
  )
}
