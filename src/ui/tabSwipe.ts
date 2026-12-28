export type TabPath =
  '/saved' | '/' | '/calculator' | '/settings' | '/weight-card';

const pages = ['/saved', '/', '/calculator', '/settings'] as const;

export function swipeTarget(
  current: TabPath | 'home-panel',
  dx: number,
  dy: number,
  speed: number,
  width: number,
  canceled = false,
) {
  const distance = Math.abs(dx);
  if (canceled || distance < 28 || distance < Math.abs(dy) * 1.7) return;
  const threshold = Math.min(92, Math.max(54, width * 0.18));
  if (distance < threshold && speed * Math.sign(dx) < 550) return;
  if (current === '/weight-card' || current === 'home-panel')
    return dx > 0 ? '/' : undefined;
  const next = pages.indexOf(current) + (dx < 0 ? 1 : -1);
  return pages[next];
}
