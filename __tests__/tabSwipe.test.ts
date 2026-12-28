import { swipeTarget, type TabPath } from '../src/ui/tabSwipe';

test.each<[TabPath, number, TabPath | undefined]>([
  ['/saved', 100, undefined],
  ['/saved', -100, '/'],
  ['/', 100, '/saved'],
  ['/', -100, '/calculator'],
  ['/calculator', 100, '/'],
  ['/calculator', -100, '/settings'],
  ['/settings', 100, '/calculator'],
  ['/settings', -100, undefined],
  ['/weight-card', 100, '/'],
  ['/weight-card', -100, undefined],
])('swiping from %s by %i selects %s', (page, dx, destination) => {
  expect(swipeTarget(page, dx, 5, 0, 390)).toBe(destination);
});

test('only clear, completed horizontal gestures can change tabs', () => {
  expect(swipeTarget('/', 18, 1, 900, 390)).toBeUndefined();
  expect(swipeTarget('/', 44, 1, 0, 390)).toBeUndefined();
  expect(swipeTarget('/', 44, 1, -800, 390)).toBeUndefined();
  expect(swipeTarget('/', 120, 110, 900, 390)).toBeUndefined();
  expect(swipeTarget('/', 90, 2, 0, 390, true)).toBeUndefined();
  expect(swipeTarget('/', -42, 3, -680, 390)).toBe('/calculator');
  expect(swipeTarget('/calculator', 42, 3, 680, 390)).toBe('/');
});

test('home panels only accept a completed right swipe back to home', () => {
  expect(swipeTarget('home-panel', 100, 4, 0, 390)).toBe('/');
  expect(swipeTarget('home-panel', -100, 4, -800, 390)).toBeUndefined();
  expect(swipeTarget('home-panel', 100, 120, 0, 390)).toBeUndefined();
  expect(swipeTarget('home-panel', 100, 4, 0, 390, true)).toBeUndefined();
});
