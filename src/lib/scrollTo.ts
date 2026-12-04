import type Lenis from 'lenis';

/**
 * Scrolls to a section selector, '#top', or '#contact' (page bottom)
 * using Lenis when active on desktop, and native scrolling otherwise.
 */
export function scrollToTarget(
  target: string,
  lenis?: Lenis,
  prefersReducedMotion = false
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const isTop = target === '#top';
  const isContact = target === '#contact';

  if (lenis) {
    if (isTop) {
      lenis.scrollTo(0, { immediate: prefersReducedMotion });
      return;
    }
    if (isContact) {
      lenis.scrollTo(document.documentElement.scrollHeight, {
        immediate: prefersReducedMotion,
      });
      return;
    }
    lenis.scrollTo(target, { immediate: prefersReducedMotion });
    return;
  }

  const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

  if (isTop) {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  if (isContact) {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
    return;
  }

  document.querySelector(target)?.scrollIntoView({ behavior });
}
