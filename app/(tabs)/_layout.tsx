import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Tabs, usePathname } from 'expo-router';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  View,
  type ViewStyle,
} from 'react-native';
import { DockContext } from '@/src/ui/useDockScroll';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/src/ui/Icon';
import { useKeyboardVisible } from '@/src/ui/useKeyboardVisible';
import { colors } from '@/src/theme/tokens';

function FloatingDock({
  compact,
  index,
  children,
}: {
  compact: boolean;
  index: number;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const scale = useRef(new Animated.Value(1)).current;
  const slot = useRef(new Animated.Value(index)).current;
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const listener = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduce,
    );
    return () => listener.remove();
  }, []);

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(scale, {
        toValue: compact ? 0.84 : 1,
        duration: reduce ? 0 : 380,
        easing: Easing.out(Easing.back(1.1)),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(slot, {
        toValue: index,
        duration: reduce ? 0 : 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [compact, index, reduce, scale, slot]);

  return (
    <View
      pointerEvents="box-none"
      style={[
        {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 18 + insets.bottom,
          alignItems: 'center',
          zIndex: 10,
        },
        Platform.OS === 'web' &&
          ({
            bottom: 'calc(18px + env(safe-area-inset-bottom, 0px))',
          } as unknown as ViewStyle),
      ]}
    >
      <Animated.View
        accessibilityRole="tablist"
        style={{
          width: '89%',
          maxWidth: 380,
          height: 64,
          padding: 5,
          borderRadius: 36,
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#DCE3E6',
          shadowColor: '#142C40',
          shadowOpacity: 0.17,
          shadowRadius: 13,
          shadowOffset: { width: 0, height: 6 },
          elevation: 8,
          transform: [{ scale }],
        }}
      >
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: '25%',
              left: slot.interpolate({
                inputRange: [0, 3],
                outputRange: ['0%', '75%'],
              }),
              borderRadius: 30,
              backgroundColor: '#D9EFF8',
            }}
          />
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

export default function TabLayout() {
  const [compact, setCompact] = useState(false);
  const path = usePathname();
  useEffect(() => setCompact(false), [path]);
  const keyboard = useKeyboardVisible();
  return (
    <DockContext.Provider value={setCompact}>
      <Tabs
        initialRouteName="index"
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.canvas },
        }}
        tabBar={({ state, navigation }) =>
          keyboard ? null : (
            <FloatingDock
              compact={compact}
              index={
                state.routes[state.index].name === 'weight-card'
                  ? 1
                  : state.index
              }
            >
              {state.routes.map((route, index) => {
                if (route.name === 'weight-card') return null;
                const selected = state.index === index;
                const active =
                  selected ||
                  (route.name === 'index' &&
                    state.routes[state.index].name === 'weight-card');
                const home = route.name === 'index';
                const settings = route.name === 'settings';
                const calculator = route.name === 'calculator';
                const label = calculator
                  ? 'Laskuri'
                  : home
                    ? 'Etusivu'
                    : settings
                      ? 'Asetukset'
                      : 'Omat pinot';
                return (
                  <Pressable
                    key={route.key}
                    accessibilityRole="tab"
                    accessibilityLabel={label}
                    accessibilityState={{ selected: active }}
                    {...(Platform.OS === 'web' && active
                      ? { 'aria-current': 'page' as const }
                      : {})}
                    onPress={() => {
                      const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                      });
                      if (!selected && !event.defaultPrevented)
                        navigation.navigate(route.name);
                    }}
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: 52,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 30,
                      backgroundColor: pressed ? '#EAF6FC' : 'transparent',
                    })}
                  >
                    <Icon
                      size={25}
                      name={
                        calculator
                          ? 'calculator'
                          : home
                            ? 'home'
                            : settings
                              ? 'settings'
                              : 'heart'
                      }
                      color={active ? '#136489' : '#505B64'}
                      filled={active}
                    />
                  </Pressable>
                );
              })}
            </FloatingDock>
          )
        }
      >
        <Tabs.Screen name="saved" options={{ title: 'Omat pinot' }} />
        <Tabs.Screen name="index" options={{ title: 'Etusivu' }} />
        <Tabs.Screen name="calculator" options={{ title: 'Laskuri' }} />
        <Tabs.Screen name="settings" options={{ title: 'Asetukset' }} />
        <Tabs.Screen
          name="weight-card"
          options={{ href: null, title: 'Painokortti' }}
        />
      </Tabs>
    </DockContext.Provider>
  );
}
