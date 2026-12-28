import { createContext, useContext, type ReactElement } from 'react';
import { Keyboard, Platform, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import {
  GestureDetector,
  GestureHandlerRootView,
  useNativeGesture,
  usePanGesture,
  type PanGesture,
} from 'react-native-gesture-handler';
import { swipeTarget, type TabPath } from './tabSwipe';

const TabPan = createContext<PanGesture | undefined>(undefined);

export function SliderGesture({ children }: { children: ReactElement }) {
  const pan = useContext(TabPan);
  const slider = useNativeGesture({
    block: pan,
    disallowInterruption: true,
    shouldActivateOnStart: true,
  });
  return pan ? (
    <GestureDetector gesture={slider}>{children}</GestureDetector>
  ) : (
    children
  );
}

export function SwipeScreen({
  path,
  disabled = false,
  onSwipeBack,
  children,
}: {
  path: TabPath;
  disabled?: boolean;
  onSwipeBack?: () => void;
  children: ReactElement;
}) {
  const { width } = useWindowDimensions();
  const pan = usePanGesture({
    enabled: !disabled && Platform.OS !== 'web',
    runOnJS: true,
    maxPointers: 1,
    activeOffsetX: [-16, 16],
    failOffsetY: [-12, 12],
    onDeactivate(event) {
      if (disabled || (!onSwipeBack && Keyboard.isVisible())) return;
      const target = swipeTarget(
        onSwipeBack ? 'home-panel' : path,
        event.translationX,
        event.translationY,
        event.velocityX,
        width,
        event.canceled,
      );
      if (!target) return;
      if (onSwipeBack) onSwipeBack();
      else router.navigate(target);
    },
  });
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TabPan.Provider value={pan}>
        <GestureDetector gesture={pan}>
          <View style={{ flex: 1 }} collapsable={false}>
            {children}
          </View>
        </GestureDetector>
      </TabPan.Provider>
    </GestureHandlerRootView>
  );
}
