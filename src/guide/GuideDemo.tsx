import { guides } from './content';
import { useEffect, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text as NativeText,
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
  Plus,
  Minus,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Wind,
  Layers,
  List,
  ArrowLeft,
} from 'lucide-react-native';
import { blue, ink } from './links';
import { emergencyCards } from '../emergencies/cards';

// The miniature is one labelled illustration. Full-sized instructions follow it.
function Text(props: React.ComponentProps<typeof NativeText>) {
  return <NativeText {...props} maxFontSizeMultiplier={1.1} />;
}
export const icons = [
  Weight,
  Hand,
  SlidersHorizontal,
  Calculator,
  Heart,
  Search,
  Activity,
];
const green = '#176348';
type Clock = Animated.Value;
// Each scene shares one clock. Timings are in seconds, including the final reading pause.
const duration = 5.8;
function tween(t: Clock, start: number, end: number, from = 0, to = 1) {
  return t.interpolate({
    inputRange: [start, end],
    outputRange: [from, to],
    extrapolate: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
}
function press(t: Clock, at: number) {
  return {
    transform: [
      {
        scale: t.interpolate({
          inputRange: [at - 0.18, at, at + 0.18, at + 0.32],
          outputRange: [1, 0.94, 1.02, 1],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
}
function Tap({ t, at }: { t: Clock; at: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, s.center]}>
      <Animated.View
        style={[
          s.ring,
          {
            opacity: t.interpolate({
              inputRange: [at - 0.38, at - 0.14, at + 0.06, at + 0.43],
              outputRange: [0, 1, 1, 0],
              extrapolate: 'clamp',
            }),
            transform: [
              {
                scale: t.interpolate({
                  inputRange: [at - 0.38, at, at + 0.43],
                  outputRange: [1.15, 0.62, 1.85],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
        ]}
      />
    </View>
  );
}
function Swap({
  t,
  at,
  before,
  after,
  travel = 16,
}: {
  t: Clock;
  at: number;
  before: ReactNode;
  after: ReactNode;
  travel?: number;
}) {
  return (
    <View style={s.fill}>
      <Animated.View
        style={[
          s.frame,
          {
            opacity: tween(t, at, at + 0.28, 1, 0),
            transform: [{ translateY: tween(t, at, at + 0.32, 0, -travel) }],
          },
        ]}
      >
        {before}
      </Animated.View>
      <Animated.View
        style={[
          s.frame,
          {
            opacity: tween(t, at + 0.1, at + 0.4),
            transform: [
              { translateY: tween(t, at + 0.06, at + 0.52, travel, 0) },
            ],
          },
        ]}
      >
        {after}
      </Animated.View>
    </View>
  );
}
function WeightScene({ t }: { t: Clock }) {
  return (
    <Swap
      t={t}
      at={2.67}
      travel={34}
      before={
        <>
          <View style={{ height: 36 }}>
            <Swap
              t={t}
              at={1.04}
              before={<Text style={s.big}>14 kg</Text>}
              after={<Text style={s.big}>15 kg</Text>}
            />
          </View>
          <View style={s.row}>
            <Minus size={19} color={blue} />
            <View style={s.track}>
              <Animated.View
                style={[
                  s.thumb,
                  { transform: [{ translateX: tween(t, 1, 1.32, 0, 7) }] },
                ]}
              />
            </View>
            <Animated.View style={[s.icon, press(t, 1)]}>
              <Plus size={19} color={blue} />
              <Tap t={t} at={1} />
            </Animated.View>
          </View>
          <Animated.View style={[s.button, press(t, 2.6)]}>
            <Text style={s.white}>Näytä painokortti</Text>
            <Tap t={t} at={2.6} />
          </Animated.View>
        </>
      }
      after={
        <>
          <View style={s.row}>
            <ChevronLeft size={18} color={blue} />
            <Text style={s.small}>Painokortti</Text>
          </View>
          <Text style={s.big}>15 kg</Text>
          <Text style={s.small}>Noin 3 v</Text>
          <View style={[s.row, s.tint]}>
            <Activity size={17} color={blue} />
            <Text style={s.label}>Syke</Text>
            <Wind size={17} color={blue} />
            <Text style={s.label}>Hengitys</Text>
          </View>
        </>
      }
    />
  );
}
function DockScene({ t }: { t: Clock }) {
  return (
    <View style={s.fill}>
      <Swap
        t={t}
        at={1.86}
        before={
          <>
            <View style={s.center}>
              <House color={blue} size={23} />
            </View>
            <Text style={s.title}>Etusivu</Text>
            <Text style={s.small}>Valitse paino</Text>
          </>
        }
        after={
          <>
            <View style={s.center}>
              <Calculator color={blue} size={23} />
            </View>
            <Text style={s.title}>Laimennuslaskuri</Text>
            <View style={s.row}>
              <Text style={s.label}>Kuiva-aine</Text>
              <Text style={[s.label, s.tint]}>Neste</Text>
            </View>
          </>
        }
      />
      <View style={s.dock}>
        <Animated.View
          style={[
            s.selection,
            { transform: [{ translateX: tween(t, 1.15, 1.96, 46, 92) }] },
          ]}
        />
        {[Heart, House, Calculator, Settings].map((Icon, i) => (
          <View key={i} style={s.slot}>
            <Icon size={20} color={ink} />
          </View>
        ))}
        <Animated.View
          style={[
            s.finger,
            {
              opacity: t.interpolate({
                inputRange: [0.83, 1.12, 1.93, 2.19],
                outputRange: [0, 1, 1, 0],
                extrapolate: 'clamp',
              }),
              transform: [{ translateX: tween(t, 1.15, 1.96, 46, 92) }],
            },
          ]}
        />
      </View>
    </View>
  );
}
function EditScene({ t }: { t: Clock }) {
  return (
    <Swap
      t={t}
      at={1.6}
      travel={38}
      before={
        <>
          <View style={s.row}>
            <SlidersHorizontal color={blue} size={18} />
            <Text style={s.title}>Omat lääkkeet</Text>
          </View>
          <Animated.View style={[s.row, s.entry, press(t, 1.52)]}>
            <Text style={[s.label, s.fill]}>Harjoitusvalmiste</Text>
            <View style={s.icon}>
              <Pencil color={blue} size={17} />
              <Tap t={t} at={1.52} />
            </View>
          </Animated.View>
        </>
      }
      after={
        <>
          <Text style={s.title}>Muokkaa omaa lääkettä</Text>
          <Text style={s.small}>Lääkkeen nimi</Text>
          <View style={[s.row, s.input]}>
            <Text style={s.label}>Harjoitusvalmiste</Text>
            <Animated.View
              style={{
                width: 2,
                height: 18,
                backgroundColor: blue,
                opacity: tween(t, 2.1, 2.3),
              }}
            />
          </View>
        </>
      }
    />
  );
}
function SaveScene({ t, answer }: { t: Clock; answer: boolean }) {
  const Icon = answer ? Heart : Bookmark;
  const content = (
    <>
      <View style={[s.row, s.tint]}>
        <Icon size={19} color={blue} />
        <View style={s.fill}>
          <Text style={[s.small, { textAlign: 'left', marginBottom: 3 }]}>
            {answer ? 'Tutkimushaku' : 'Loppupitoisuus'}
          </Text>
          <Text style={s.label}>
            {answer ? 'Tutkimushaun vastaus' : 'Harjoituslaskelma'}
          </Text>
        </View>
      </View>
      <Animated.View style={[{ height: 52 }, press(t, 1.48)]}>
        <Swap
          t={t}
          at={1.56}
          travel={5}
          before={
            <View style={s.button}>
              <Icon size={17} color="white" />
              <Text style={s.white}>
                {answer ? 'Tallenna vastaus' : 'Tallenna muistiinpanoksi'}
              </Text>
              <Tap t={t} at={1.48} />
            </View>
          }
          after={
            <View style={[s.button, { backgroundColor: '#e2f4ea' }]}>
              <Animated.View
                style={{
                  transform: [
                    {
                      scale: t.interpolate({
                        inputRange: [1.68, 1.95, 2.12],
                        outputRange: [0.45, 1.25, 1],
                        extrapolate: 'clamp',
                      }),
                    },
                  ],
                }}
              >
                {answer ? (
                  <Heart size={19} fill={green} color={green} />
                ) : (
                  <Check size={20} color={green} />
                )}
              </Animated.View>
              <Text style={[s.white, { color: green }]}>
                {answer ? 'Tallennettu' : 'Muistiinpano tallennettu'}
              </Text>
            </View>
          }
        />
      </Animated.View>
    </>
  );
  return answer ? (
    <Swap
      t={t}
      at={3.1}
      before={content}
      after={
        <>
          <View style={s.row}>
            <Layers size={19} color={blue} />
            <Text style={s.title}>Omat pinot</Text>
          </View>
          <View style={[s.entry, s.row]}>
            <Heart size={18} color={blue} fill={blue} />
            <Text style={s.label}>Tutkimushaun vastaus</Text>
          </View>
        </>
      }
    />
  ) : (
    <View style={s.frame}>{content}</View>
  );
}
function SourcesScene({ t }: { t: Clock }) {
  return (
    <Animated.View
      style={[
        s.frame,
        { transform: [{ translateY: tween(t, 1.52, 2, 30, 0) }] },
      ]}
    >
      <Text style={s.title}>Tutkimushaun vastaus</Text>
      <Animated.View style={[s.row, s.tint, press(t, 1.45)]}>
        <View style={{ height: 24, flex: 1 }}>
          <Swap
            t={t}
            at={1.53}
            travel={4}
            before={<Text style={s.label}>Näytä lähteet (2)</Text>}
            after={<Text style={s.label}>Piilota lähteet</Text>}
          />
        </View>
        <Animated.View
          style={{
            transform: [
              {
                rotate: t.interpolate({
                  inputRange: [1.52, 1.92],
                  outputRange: ['0deg', '180deg'],
                  extrapolate: 'clamp',
                }),
              },
            ],
          }}
        >
          <ChevronDown size={18} color={blue} />
        </Animated.View>
        <Tap t={t} at={1.45} />
      </Animated.View>
      {['PubMed', 'Europe PMC'].map((name, i) => (
        <Animated.View
          key={name}
          style={[
            s.row,
            {
              opacity: tween(t, 1.77 + i * 0.16, 2.12 + i * 0.16),
              transform: [
                {
                  translateY: tween(t, 1.77 + i * 0.16, 2.12 + i * 0.16, -8, 0),
                },
              ],
            },
          ]}
        >
          <BookOpen color={blue} size={16} />
          <Text style={[s.label, s.fill]}>{name}</Text>
          <ChevronRight color={blue} size={15} />
        </Animated.View>
      ))}
    </Animated.View>
  );
}
function CardsScene({ t }: { t: Clock }) {
  const [width, setWidth] = useState(280);
  return (
    <View style={s.fill} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {emergencyCards.slice(0, 2).map((card, i) => (
        <Animated.View
          key={card.title}
          style={[
            s.frame,
            {
              transform: [
                {
                  translateX: tween(
                    t,
                    1.28,
                    2.06,
                    i * (width + 32),
                    (i - 1) * (width + 32),
                  ),
                },
              ],
            },
          ]}
        >
          <View style={s.row}>
            <List size={18} color={blue} />
            <Text style={s.small}>
              TOIMINTAKORTTI {i + 1} / {emergencyCards.length}
            </Text>
          </View>
          <Text style={s.title}>{card.title}</Text>
          <View style={s.center}>
            <Activity size={24} color="#a33228" />
          </View>
        </Animated.View>
      ))}
      <Animated.View
        style={[
          s.row,
          {
            alignSelf: 'center',
            position: 'absolute',
            bottom: 3,
            opacity: t.interpolate({
              inputRange: [0.6, 0.9, 1.8, 2.22],
              outputRange: [0, 1, 1, 0],
              extrapolate: 'clamp',
            }),
            transform: [{ translateX: tween(t, 1.2, 1.94, 43, -43) }],
          },
        ]}
      >
        <ArrowLeft size={20} color={blue} />
        <View style={s.ring} />
      </Animated.View>
    </View>
  );
}
const scenes = [
  WeightScene,
  DockScene,
  EditScene,
  ({ t }: { t: Clock }) => <SaveScene t={t} answer={false} />,
  ({ t }: { t: Clock }) => <SaveScene t={t} answer />,
  SourcesScene,
  CardsScene,
];
export function GuideDemo({ step }: { step: number }) {
  const [t] = useState(() => new Animated.Value(0));
  const [playback, setPlayback] = useState<'still' | 'paused' | 'running'>(
    'still',
  );
  const paused = playback !== 'running';
  useEffect(() => {
    let active = true;
    const reduce = (value: boolean) => {
      if (!active) return;
      setPlayback(value ? 'still' : 'running');
      t.setValue(value ? 4 : 0);
    };
    AccessibilityInfo.isReduceMotionEnabled().then(reduce);
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      reduce,
    );
    return () => {
      active = false;
      sub.remove();
    };
  }, [t]);
  useEffect(() => {
    if (paused) return;
    let active = true;
    const start = (position: number) => {
      if (!active) return;
      Animated.timing(t, {
        toValue: duration,
        duration: Math.round((duration - position) * 1000),
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
        isInteraction: false,
      }).start(({ finished }) => {
        if (active && finished) {
          t.setValue(0);
          start(0);
        }
      });
    };
    t.stopAnimation(start);
    return () => {
      active = false;
      t.stopAnimation();
    };
  }, [paused, t]);
  const Scene = scenes[step];
  const Toggle = paused ? Play : Pause;
  return (
    <View style={s.art}>
      <View
        accessible
        accessibilityLabel={guides[step][4]}
        style={s.card}
        pointerEvents="none"
      >
        <Animated.View
          style={[
            s.fill,
            {
              opacity: t.interpolate({
                inputRange: [0, 0.28, 5.25, duration],
                outputRange: [0, 1, 1, 0],
              }),
            },
          ]}
        >
          <Scene t={t} />
        </Animated.View>
      </View>
      <View style={s.controls}>
        <View style={s.timeline}>
          <Animated.View
            style={[
              s.progress,
              {
                transform: [
                  {
                    scaleX: t.interpolate({
                      inputRange: [0, duration],
                      outputRange: [0, 1],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            paused ? 'Toista animaatio' : 'Keskeytä animaatio'
          }
          onPress={() => {
            if (playback === 'still') t.setValue(0);
            setPlayback(paused ? 'running' : 'paused');
          }}
          style={s.pause}
        >
          <Toggle size={17} color={blue} />
        </Pressable>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  art: {
    backgroundColor: '#e1eff5',
    borderRadius: 26,
    paddingHorizontal: 14,
    paddingTop: 18,
    alignItems: 'center',
  },
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  frame: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    gap: 10,
  },
  card: {
    width: '100%',
    maxWidth: 306,
    height: 184,
    backgroundColor: 'white',
    borderRadius: 21,
    padding: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ccdfe7',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  big: { fontSize: 26, fontWeight: '800', color: ink, textAlign: 'center' },
  title: { fontSize: 17, fontWeight: '800', textAlign: 'center', color: ink },
  small: {
    fontSize: 13,
    fontWeight: '600',
    color: '#48606d',
    textAlign: 'center',
  },
  label: { fontSize: 14, fontWeight: '700', color: ink, flexShrink: 1 },
  button: {
    borderRadius: 13,
    minHeight: 44,
    backgroundColor: blue,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  white: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'center',
  },
  tint: { backgroundColor: '#e8f4fa', borderRadius: 12, padding: 9 },
  track: {
    height: 5,
    borderRadius: 4,
    backgroundColor: '#bfdfeb',
    flex: 1,
    justifyContent: 'center',
  },
  thumb: {
    position: 'absolute',
    left: '40%',
    width: 18,
    height: 18,
    borderRadius: 10,
    backgroundColor: blue,
  },
  icon: {
    height: 34,
    width: 34,
    borderRadius: 18,
    backgroundColor: '#e1eff5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  entry: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#dce4e8',
    paddingVertical: 12,
  },
  input: { borderWidth: 1, borderRadius: 10, borderColor: blue, padding: 10 },
  dock: {
    borderRadius: 30,
    backgroundColor: '#f2f7fa',
    flexDirection: 'row',
    alignSelf: 'center',
    padding: 4,
    borderWidth: 1,
    borderColor: '#dbe7ee',
  },
  slot: {
    height: 40,
    width: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selection: {
    position: 'absolute',
    top: 4,
    left: 4,
    height: 40,
    width: 46,
    borderRadius: 22,
    backgroundColor: '#b9e2f6',
  },
  ring: {
    width: 28,
    height: 28,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#38a5d6',
    backgroundColor: '#ffffffaa',
  },
  finger: {
    position: 'absolute',
    left: 14,
    top: 25,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 3,
    borderColor: blue,
    backgroundColor: '#ffffffcc',
  },
  controls: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    width: '100%',
    maxWidth: 306,
    paddingLeft: 10,
  },
  timeline: {
    height: 3,
    flex: 1,
    backgroundColor: '#c4dfe9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progress: {
    height: 3,
    backgroundColor: blue,
    transformOrigin: 'left center',
  },
  pause: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
