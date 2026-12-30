import { memo, useMemo, useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';
import {
  GlassView,
  isLiquidGlassAvailable,
  isGlassEffectAPIAvailable,
} from 'expo-glass-effect';
import { Calculator, Heart, House, Settings } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dockPosition } from './dockPosition';

const tabs = [
  ['Omat pinot', Heart],
  ['Etusivu', House],
  ['Laskuri', Calculator],
  ['Asetukset', Settings],
] as const;
const web = Platform.OS === 'web';
const glass =
  Platform.OS === 'ios' &&
  isGlassEffectAPIAvailable() &&
  isLiquidGlassAvailable();
const tint = 'rgba(255,255,255,0.35)';
const frost = 'blur(12px) saturate(155%)';
const surface = StyleSheet.create({
  frame: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  dock: {
    width: '89%',
    maxWidth: 380,
    height: 64,
    borderRadius: 36,
    padding: 6,
    boxShadow:
      '0px 8px 20px -4px rgba(22,51,73,0.21), 0px 2px 5px rgba(37,67,86,0.09)',
  },
  pane: {
    ...StyleSheet.absoluteFill,
    borderRadius: 36,
    overflow: 'hidden',
  },
  rim: {
    ...StyleSheet.absoluteFill,
    borderRadius: 36,
    borderColor: '#FFFFFFCE',
    borderWidth: 1,
    borderTopWidth: 1.6,
  },
  track: { flex: 1, flexDirection: 'row' },
  lens: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '25%',
    borderRadius: 30,
    backgroundColor: '#b9e5f9a8',
    borderColor: '#ffffffab',
    borderWidth: 1,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
  },
});
const webPane = {
  backdropFilter: frost,
  WebkitBackdropFilter: frost,
  backgroundImage:
    'linear-gradient(168deg,#ffffff45,transparent 50%,#e0f6ff33)',
  boxShadow:
    'inset 0 1.6px 1px #fff,inset 1px 0 2px #ffffffed,inset -1px -1px 1px #ffffffd9,inset 0 -3px 4px #7995ab33,inset 0 5px 9px #fff6',
} as ViewStyle;
const webLens = {
  backgroundColor: 'transparent',
  backgroundImage: 'linear-gradient(155deg,#e1f6ffa6,#99d8f388)',
  boxShadow:
    '0 1px 4px #31688819,inset 0 1.4px 1px #ffffffec,inset 1px -1px 1.4px #fff9,inset 0 -3px 6px #61b3d329',
} as ViewStyle;
const WebLayer = {
  willChange: 'transform',
  backfaceVisibility: 'hidden',
  touchAction: 'none',
} as ViewStyle;

const Background = memo(function Background() {
  const [opaque, setOpaque] = useState(false);
  useEffect(() => {
    if (web) {
      const media = window.matchMedia('(prefers-reduced-transparency: reduce)');
      const update = () =>
        setOpaque(
          media.matches ||
            !(
              CSS.supports('backdrop-filter', frost) ||
              CSS.supports('-webkit-backdrop-filter', frost)
            ),
        );
      update();
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }
    if (Platform.OS !== 'ios') return;
    void AccessibilityInfo.isReduceTransparencyEnabled().then(setOpaque);
    const listener = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      setOpaque,
    );
    return () => listener.remove();
  }, []);
  return (
    <View pointerEvents="none" style={surface.pane}>
      {!opaque && glass && (
        <GlassView
          style={surface.pane}
          glassEffectStyle="regular"
          colorScheme="light"
        />
      )}
      {/* Preserve contrast when the platform cannot blur underlying text. */}
      {!web && !glass && (
        <View style={[surface.pane, { backgroundColor: '#ffffffbb' }]} />
      )}
      <View
        style={[
          surface.pane,
          { backgroundColor: opaque ? 'white' : tint },
          web && !opaque && webPane,
        ]}
      />
      {!web && <View style={surface.rim} />}
    </View>
  );
});

// Keep the SVGs on a separate layer from the changing backdrop. Only the
// selected tab changes the glyph's paint, never the scroll animation.
const Glyph = memo(function Glyph({
  slot,
  active,
}: {
  slot: number;
  active: boolean;
}) {
  const Symbol = tabs[slot][1];
  return (
    <View pointerEvents="none" aria-hidden style={web && WebLayer}>
      <Symbol
        size={active ? 26 : 25}
        strokeWidth={active ? 2.4 : 1.95}
        color={active ? '#075e86' : '#172933'}
        fill={active ? '#2586ac24' : 'none'}
      />
    </View>
  );
});
type Props = {
  compact: boolean;
  index: number;
  onSelect: (slot: number) => void;
};
export function FloatingDock({ compact, index, onSelect }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [scale] = useState(() => new Animated.Value(1));
  const [slot] = useState(() => new Animated.Value(index));
  const [reduce, setReduce] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const targetScale = compact && !reduce ? 0.84 : 1;
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const listener = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduce,
    );
    return () => listener.remove();
  }, []);
  useEffect(() => {
    const animation = Animated.timing(scale, {
      toValue: targetScale,
      duration: reduce ? 0 : 380,
      easing: Easing.out(Easing.back(1.1)),
      useNativeDriver: !web,
    });
    animation.start();
    return () => animation.stop();
  }, [targetScale, reduce, scale]);
  const held = hover !== null;
  useEffect(() => {
    if (held) return;
    const animation = Animated.timing(slot, {
      toValue: index,
      duration: reduce ? 0 : 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [index, reduce, slot, held]);
  const pan = useMemo(() => {
    const position = (x: number) =>
      dockPosition(
        x,
        width / 2,
        Math.min(width * 0.89, 380),
        targetScale,
        tabs.length,
      );
    function move(x: number) {
      const value = position(x);
      slot.setValue(value);
      setHover(Math.round(value));
    }
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        g.numberActiveTouches === 1 &&
        Math.abs(g.dx) > 7 &&
        Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: (e) => {
        move(e.nativeEvent.pageX);
      },
      onPanResponderMove: (_, g) => move(g.moveX),
      onPanResponderRelease: (e) => {
        setHover(null);
        onSelect(Math.round(position(e.nativeEvent.pageX)));
      },
      onPanResponderTerminate: () => setHover(null),
    });
  }, [width, targetScale, slot, onSelect]);
  return (
    <View
      pointerEvents="box-none"
      style={[
        surface.frame,
        { bottom: 18 + insets.bottom },
        web &&
          ({
            bottom: 'calc(18px + env(safe-area-inset-bottom, 0px))',
          } as unknown as ViewStyle),
      ]}
    >
      <Animated.View
        {...pan.panHandlers}
        accessibilityRole="tablist"
        style={[surface.dock, web && WebLayer, { transform: [{ scale }] }]}
      >
        <Background />
        <View style={surface.track}>
          <Animated.View
            pointerEvents="none"
            style={[
              surface.lens,
              web && webLens,
              {
                left: slot.interpolate({
                  inputRange: [0, 3],
                  outputRange: ['0%', '75%'],
                }),
                transform: [{ scale: held && !reduce ? 1.12 : 1 }],
              },
            ]}
          />
          {tabs.map(([label], i) => (
            <Pressable
              key={label}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: index === i }}
              {...(web && index === i
                ? { 'aria-current': 'page' as const }
                : {})}
              onPress={() => onSelect(i)}
              style={surface.button}
            >
              <Glyph slot={i} active={(hover ?? index) === i} />
            </Pressable>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}
