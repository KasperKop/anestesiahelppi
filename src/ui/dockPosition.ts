// The dock is centered and scales about its midpoint during scrolling.
export function dockPosition(
  x: number,
  center: number,
  width: number,
  scale: number,
  count: number,
) {
  const middle = (count - 1) / 2;
  const position = middle + (x - center) / (((width - 12) * scale) / count);
  return Math.max(0, Math.min(count - 1, position));
}
