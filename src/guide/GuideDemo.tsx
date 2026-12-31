import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Weight,
  Hand,
  SlidersHorizontal,
  Calculator,
  Heart,
  Search,
  Activity,
  House,
  Settings,
  Pencil,
  Pause,
  Play,
} from 'lucide-react-native';
import { guides } from './content';
import { blue, ink } from './links';

export const icons = [
  Weight,
  Hand,
  SlidersHorizontal,
  Calculator,
  Heart,
  Search,
  Activity,
];
export function GuideDemo({ step }: { step: number }) {
  const [progress] = useState(() => new Animated.Value(0));
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setPaused(value);
    });
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setPaused,
    );
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  useEffect(() => {
    if (paused) return;
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 4400,
        useNativeDriver: Platform.OS !== 'web',
        isInteraction: false,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [paused, progress]);
  const motion = (from: number, to: number) =>
    progress.interpolate({
      inputRange: [0, 0.2, 0.55, 0.9, 1],
      outputRange: [from, from, to, to, from],
    });
  const Symbol = [Weight, Hand, Pencil, Calculator, Heart, Search, Activity][
    step
  ];
  const Toggle = paused ? Play : Pause;
  const label = [
    '15 kg',
    '',
    'Omat lääkkeet',
    'Tallenna muistiinpanoksi',
    'Tallenna pinoon',
    'Näytä lähteet',
    'Hätätilanteet',
  ][step];
  return (
    <View style={s.art}>
      <View
        accessible
        accessibilityLabel={'Esimerkki: ' + (label || 'Alapalkin valinta')}
        style={{ alignItems: 'center', gap: 14 }}
      >
        {step === 1 ? (
          <View style={[s.card, { borderRadius: 36, gap: 22 }]}>
            <Animated.View
              style={{
                position: 'absolute',
                left: 8,
                width: 44,
                height: 44,
                borderRadius: 24,
                backgroundColor: '#c4e6f4',
                transform: [{ translateX: motion(44, 88) }],
              }}
            />
            {[Heart, House, Calculator, Settings].map((Icon, i) => (
              <Icon key={i} size={22} color={ink} />
            ))}
          </View>
        ) : (
          <Animated.View
            style={[
              s.card,
              { transform: [{ translateX: step === 6 ? motion(18, -18) : 0 }] },
            ]}
          >
            <Symbol size={23} color={blue} />
            <Text style={s.title}>{label}</Text>
          </Animated.View>
        )}
        {step === 0 && (
          <View
            style={{
              width: 164,
              height: 5,
              borderRadius: 4,
              backgroundColor: '#9acade',
            }}
          >
            <Animated.View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                top: -8,
                backgroundColor: blue,
                transform: [{ translateX: motion(15, 100) }],
              }}
            />
          </View>
        )}
        <Animated.View
          style={{
            position: 'absolute',
            top: 35,
            width: 30,
            height: 30,
            borderWidth: 2,
            borderColor: '#3398c5',
            borderRadius: 20,
            backgroundColor: '#59b9e866',
            transform: [
              {
                translateX:
                  step === 6
                    ? motion(65, -65)
                    : step === 1
                      ? motion(-22, 22)
                      : motion(55, 30),
              },
              { scale: motion(1, 0.72) },
            ],
          }}
        />
        <Animated.Text
          style={[s.title, { fontSize: 14, opacity: motion(0.45, 1) }]}
        >
          {guides[step][4] || 'Etusivu → Laskuri'}
        </Animated.Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={paused ? 'Toista animaatio' : 'Keskeytä animaatio'}
        onPress={() => setPaused(!paused)}
        style={s.pause}
      >
        <Toggle size={18} color={blue} />
      </Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  art: {
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e1eff5',
    borderRadius: 26,
    padding: 12,
  },
  card: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 19,
    borderRadius: 18,
    gap: 10,
  },
  title: { fontWeight: '700', fontSize: 16, color: ink, flexShrink: 1 },
  pause: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
