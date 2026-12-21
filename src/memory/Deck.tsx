import { useDockScroll } from '@/src/ui/useDockScroll';
import { Fragment, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  Text,
  Pressable,
  View,
  StyleSheet,
  Platform,
  type ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { Icon, IconName } from '../ui/Icon';
import { ui } from '../ui/primitives';
import { savedDilution, invalidDilutionMessage } from '../dilution/model';
import type { MemoryStack, SavedCard } from './model';

export function display(c: SavedCard) {
  if (c.dilution !== undefined) {
    const result = savedDilution(c.dilution?.form);
    return {
      title: result?.form.name.trim() || c.answer.title,
      text: result?.text ?? invalidDilutionMessage,
      invalid: !result,
      kind: !result
        ? 'Laimennus · Virheellinen tallenne'
        : 'Laimennus · ' +
          (result.form.type === 'dry' ? 'Kuiva-aine' : 'Neste'),
    };
  }
  return {
    title: c.custom?.title ?? c.answer.title,
    text: c.custom?.text ?? c.answer.body,
    invalid: false,
    kind:
      c.answer.mode === 'note'
        ? 'Oma muistiinpano'
        : c.answer.mode === 'demo'
          ? 'Valmis esimerkki'
          : 'AI-tiivistelmä',
  };
}
export type Group = Pick<MemoryStack, 'purpose' | 'name'> & {
  id: string | null;
  cards: SavedCard[];
  position?: number;
};
type Theme = [IconName, string, string];
const palette: Theme[] = [
  ['book', '#554e86', '#ebe8fa'],
  ['search', '#875526', '#faead7'],
  ['layers', '#275a78', '#e1eff8'],
  ['folder', '#23695e', '#dff2e9'],
];
function theme(g: Group): Theme {
  if (g.id === null) return ['layers', '#425967', '#e3edf2'];
  if (g.purpose === 'dilutions') return ['drop', '#23695e', '#dff2e9'];
  if (g.purpose === 'personal-notes') return ['note', '#12668a', '#def1fa'];
  let hash = 0;
  for (const c of g.id) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
}
export function Tool({
  icon,
  label,
  onPress,
  disabled,
  active,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      accessibilityState={{ selected: active }}
      aria-pressed={active}
      onPress={onPress}
      style={({ pressed }) => [
        s.tool,
        {
          opacity: disabled ? 0.35 : pressed ? 0.6 : 1,
          backgroundColor:
            icon === 'previous' || icon === 'next'
              ? 'transparent'
              : active
                ? '#12668A'
                : '#fff',
        },
      ]}
    >
      <Icon
        name={icon}
        size={21}
        color={
          active
            ? 'white'
            : icon === 'previous' || icon === 'next'
              ? '#425962'
              : '#12668A'
        }
      />
    </Pressable>
  );
}
export function Shelf({
  groups,
  list,

  enter,
}: {
  groups: Group[];
  list: boolean;

  enter: (g: Group) => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 12,
      }}
    >
      {groups.map((g, i) => {
        const [icon, color] = theme(g),
          n = g.cards.length,
          big = i === 0;
        return (
          <Pressable
            key={g.id ?? 'unfiled'}
            accessibilityRole="button"
            accessibilityLabel={g.name + ' (' + n + ')'}
            onPress={() => enter(g)}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
                width:
                  big || list || (i === groups.length - 1 && i % 2 === 1)
                    ? '100%'
                    : '48.4%',
              },
              list
                ? [s.row, s.tile]
                : {
                    overflow: 'hidden',
                    minHeight: big ? 185 : 122,
                    padding: big ? 20 : 13,
                    backgroundColor: color,
                    borderRadius: big ? 22 : 16,
                    justifyContent: 'space-between',
                    gap: 12,
                  },
            ]}
          >
            {list ? (
              <>
                <Icon name={icon} color={color} />
                <View style={{ flex: 1 }}>
                  <Text style={ui.title}>{g.name}</Text>
                  <Text style={ui.small}>
                    {n} {n === 1 ? 'kortti' : 'korttia'}
                  </Text>
                </View>
                <Icon name="next" />
              </>
            ) : (
              <>
                {[0, 1].map((j) => (
                  <View
                    key={j}
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      width: 190,
                      height: 190,
                      borderWidth: 28,
                      borderRadius: 95,
                      borderColor: '#ffffff13',
                      right: -90 - 45 * j,
                      bottom: -88 + 54 * j,
                    }}
                  />
                ))}
                <View style={s.row}>
                  <Icon name={icon} color="white" />
                  <Text style={{ color: 'white', fontWeight: '700' }}>{n}</Text>
                </View>
                <Text
                  style={{
                    fontWeight: '700',
                    fontSize: big ? 24 : 16,
                    color: 'white',
                    letterSpacing: -0.4,
                  }}
                >
                  {g.id === null ? 'Järjestämät\u00adtömät' : g.name}
                </Text>
                {big && (
                  <View style={[s.row, { justifyContent: 'flex-start' }]}>
                    <Text style={{ color: 'white', fontWeight: '600' }}>
                      Avaa pino
                    </Text>
                    <Icon name="right" color="white" size={18} />
                  </View>
                )}
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Deck({
  group,
  list,
  open,
}: {
  group: Group;
  list: boolean;
  open: (c: SavedCard) => void;
}) {
  const onDockScroll = useDockScroll();
  const [icon, color, bg] = theme(group);
  const [y] = useState(() => new Animated.Value(0));
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [current, setCurrent] = useState(0),
    [height, setHeight] = useState(0);
  const cards = group.cards;
  const n = cards.length;
  const { height: windowHeight } = useWindowDimensions();
  const step = Math.round(
    Math.min(
      Math.max(254, height),
      Math.max(254, Math.min(310, windowHeight * 0.36) + 16),
    ),
  );
  const webDeck = Platform.OS === 'web' && !list;
  function track(e: { nativeEvent: { contentOffset: { y: number } } }) {
    onDockScroll(e);
    setCurrent(
      Math.max(
        0,
        Math.min(n - 1, Math.round(e.nativeEvent.contentOffset.y / step)),
      ),
    );
  }
  const i = Math.min(n - 1, current);
  function go(d: number) {
    ref.current?.scrollTo({ y: (i + d) * step, animated: true });
  }
  if (!n)
    return (
      <View style={s.tile}>
        <Text style={ui.title}>Pino on tyhjä</Text>
        <Text style={ui.body}>
          Tallenna muistiinpano etusivulta tai siirrä kortti tähän pinoon
          kynäkuvakkeesta.
        </Text>
      </View>
    );
  return (
    <View style={{ flex: 1, gap: 8 }}>
      {!list && (
        <View style={{ height: 4, backgroundColor: bg }}>
          <View
            style={{
              height: 4,
              width: (((i + 1) / n) * 100 + '%') as `${number}%`,
              backgroundColor: color,
            }}
          />
        </View>
      )}
      <Animated.ScrollView
        ref={ref}
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        scrollEventThrottle={16}
        style={
          webDeck
            ? ({
                scrollSnapType: 'y mandatory',
                overscrollBehaviorY: 'contain',
                touchAction: 'pan-y pinch-zoom',
              } as ViewStyle)
            : undefined
        }
        onScroll={
          list
            ? onDockScroll
            : webDeck
              ? track
              : Animated.event([{ nativeEvent: { contentOffset: { y } } }], {
                  useNativeDriver: true,
                  listener: track,
                })
        }
        snapToInterval={list || webDeck ? undefined : step}
        decelerationRate={list ? 'normal' : 'fast'}
        contentContainerStyle={{ paddingBottom: list ? 24 : 0 }}
        removeClippedSubviews={false}
      >
        {cards.map((c, j) => {
          const { title, text, kind } = display(c);
          const range = {
            inputRange: [j * step, (j + 1) * step],
            extrapolate: 'clamp' as const,
          };
          return (
            <Fragment key={c.id}>
              {/* Snap to the original slot, not the sticky card moving over it. */}
              {webDeck && (
                <View
                  pointerEvents="none"
                  style={
                    {
                      height: 1,
                      marginBottom: -1,
                      scrollSnapAlign: 'start',
                    } as ViewStyle
                  }
                />
              )}
              <Animated.View
                style={
                  list
                    ? { marginBottom: 8 }
                    : webDeck
                      ? ({
                          position: 'sticky',
                          top: Math.min(j, 2) * 9,
                          height: step,
                          paddingBottom: 16,
                          zIndex: j + 1,
                        } as unknown as ViewStyle)
                      : {
                          height: step,
                          paddingBottom: 16,
                          transform: [
                            {
                              translateY: y.interpolate({
                                ...range,
                                outputRange: [0, step],
                              }),
                            },
                            {
                              scale: y.interpolate({
                                ...range,
                                outputRange: [1, 0.94],
                              }),
                            },
                          ],
                        }
                }
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={'Avaa kortti: ' + title}
                  onPress={() => open(c)}
                  style={({ pressed }) => [
                    s.tile,
                    { padding: 0, overflow: 'hidden' },
                    !list && { flex: 1 },
                    pressed && { backgroundColor: bg },
                  ]}
                >
                  {!list && (
                    <View style={[s.row, { backgroundColor: bg, padding: 12 }]}>
                      <Icon name={icon} color={color} size={20} />
                      <Text
                        style={{ flex: 1, color, fontWeight: '700' }}
                        numberOfLines={1}
                      >
                        {kind}
                      </Text>
                      <Text style={{ color }}>
                        {j + 1} / {n}
                      </Text>
                    </View>
                  )}
                  <View
                    style={[
                      { paddingHorizontal: 16, gap: 8 },
                      list
                        ? { paddingVertical: 16 }
                        : { flex: 1, overflow: 'hidden' },
                    ]}
                  >
                    <Text style={ui.title} numberOfLines={2}>
                      {title}
                    </Text>
                    <Text
                      style={list ? ui.small : ui.body}
                      numberOfLines={
                        list
                          ? 1
                          : Math.max(
                              2,
                              Math.min(5, Math.floor((step - 180) / 24)),
                            )
                      }
                    >
                      {list ? kind : text}
                    </Text>
                  </View>
                  {!list && (
                    <View
                      style={[
                        s.row,
                        { paddingHorizontal: 16, paddingBottom: 14 },
                      ]}
                    >
                      <Text style={[ui.buttonText, { color }]}>
                        Avaa kortti
                      </Text>
                      <Icon name="right" color={color} />
                    </View>
                  )}
                </Pressable>
              </Animated.View>
            </Fragment>
          );
        })}
        {!list && (
          <View
            pointerEvents="none"
            style={{ height: Math.max(0, height - step) }}
          />
        )}
      </Animated.ScrollView>
      {!list && n > 1 && (
        <View style={s.row}>
          <Tool
            label="Edellinen kortti"
            icon="up"
            disabled={!i}
            onPress={() => go(-1)}
          />
          <Text style={ui.small}>
            {i + 1} / {n}
          </Text>
          <Tool
            label="Seuraava kortti"
            icon="down"
            disabled={i === n - 1}
            onPress={() => go(1)}
          />
        </View>
      )}
    </View>
  );
}
export const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tool: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tile: {
    backgroundColor: 'white',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#CCE1EA',
    gap: 12,
  },
});
