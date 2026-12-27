/** A null root is the window. Keep raw positions for elastic overscroll. */
export function readScrollMetrics(root: HTMLElement | null) {
  const height = root?.clientHeight ?? window.innerHeight;
  const top = root?.scrollTop ?? window.scrollY;
  const max = Math.max(0, (root ?? document.documentElement).scrollHeight - height);
  return { height, max, top };
}

export function scrollToStart(root: HTMLElement | null, transitions: boolean) {
  (root ?? window).scrollTo({ behavior: transitions ? "smooth" : "instant", top: 0 });
}
