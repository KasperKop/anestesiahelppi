import { createContext, useCallback, useContext, useRef } from 'react';
import { Platform, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

// Standalone screens can also render outside the tab navigator.
const InsetsContext = SafeAreaInsetsContext ?? createContext(null);

export const DockContext = createContext<((compact: boolean) => void) | null>(
  null,
);

type ScrollEvent = {
  nativeEvent: {
    contentOffset: { y: number };
    contentSize?: { height: number };
    layoutMeasurement?: { height: number };
  };
};

export function useDockScroll() {
  const update = useContext(DockContext);
  const last = useRef(0);
  const travel = useRef(0);
  return useCallback(
    ({ nativeEvent: e }: ScrollEvent) => {
      if (!update) return;
      // Ignore overscroll at either edge, including iOS rubber-banding.
      const limit =
        e.contentSize && e.layoutMeasurement
          ? e.contentSize.height - e.layoutMeasurement.height
          : Infinity;
      const y = Math.max(0, Math.min(e.contentOffset.y, limit));
      const delta = y - last.current;
      last.current = y;
      if (y <= 12) {
        travel.current = 0;
        update(false);
        return;
      }
      if (delta * travel.current < 0) travel.current = 0;
      travel.current += delta;
      if (travel.current > 20 || travel.current < -12) {
        update(travel.current > 0);
        travel.current = 0;
      }
    },
    [update],
  );
}

export function useDockPadding(): ViewStyle {
  const insets = useContext(InsetsContext);
  return Platform.OS === 'web'
    ? ({
        paddingBottom: 'calc(100px + env(safe-area-inset-bottom, 0px))',
      } as unknown as ViewStyle)
    : { paddingBottom: 100 + (insets?.bottom ?? 0) };
}
