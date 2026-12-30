import { dockPosition } from '../src/ui/dockPosition';
test.each([1, 0.84])(
  'selects the same tabs when the dock scale is %s',
  (scale) => {
    for (const width of [284, 347, 380]) {
      const center = 215;
      for (let slot = 0; slot < 4; slot++) {
        const x = center + (((slot - 1.5) * (width - 12)) / 4) * scale;
        expect(dockPosition(x, center, width, scale, 4)).toBeCloseTo(slot);
      }
      expect(dockPosition(-5, center, width, scale, 4)).toBe(0);
      expect(dockPosition(440, center, width, scale, 4)).toBe(3);
      expect(dockPosition(center, center, width, scale, 4)).toBe(1.5);
    }
  },
);
