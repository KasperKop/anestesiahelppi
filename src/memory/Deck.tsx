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
import { savedDilution } from '../dilution/model';
import type { MemoryStack, SavedCard } from './model';

export function display(c: SavedCard) {
  const original = c.dilution
    ? savedDilution(c.dilution.form).text
    : c.answer.body;
  return {
    title: c.custom?.title ?? c.answer.title,
    text: c.custom?.text ?? original,
    original,
    kind: c.dilution
      ? 'Laimennus · ' +
        (c.dilution.form.type === 'dry' ? 'Kuiva-aine' : 'Neste')
      : c.answer.mode === 'note'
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
  if (g.purpose === 'dilutions' || g.name === 'Laimennukset')
    return ['drop', '#23695e', '#dff2e9'];
  if (g.purpose === 'personal-notes' || g.name === 'Omat muistiinpanot')
    return ['note', '#12668a', '#def1fa'];
  if (g.name === 'Perehdytys') return palette[0];
  if (g.name === 'Tutkimushaku') return palette[1];
  return palette[(g.position ?? 0) % palette.length];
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
  initial,
  enter,
  remember,
}: {
  groups: Group[];
  list: boolean;
  initial: number;
  enter: (g: Group) => void;
  remember: (n: number) => void;
}) {
  const rail = useRef<ScrollView>(null);
  // Match ui.page before the first layout pass, including the desktop width cap.
  const windowSize = useWindowDimensions();
  const [width, setWidth] = useState(() =>
      Math.max(1, Math.min(windowSize.width, 720) - 32),
    ),
    [idx, setIndex] = useState(initial);
  const coverWidth = Math.max(1, Math.round(width * 0.88));
  const span = coverWidth + 16;
  function jump(i: number) {
    rail.current?.scrollTo({ x: i * span, animated: true });
  }
  return (
    <View
      style={{ gap: 12 }}
      onLayout={(e) => {
        const measured = e.nativeEvent.layout.width;
        if (measured > 0) setWidth(measured);
      }}
    >
      <ScrollView
        key={String(list)}
        horizontal={!list}
        pagingEnabled={!list && Platform.OS === 'web'}
        scrollEnabled={!list}
        ref={rail}
        showsHorizontalScrollIndicator={false}
        snapToInterval={list ? undefined : span}
        decelerationRate="fast"
        contentContainerStyle={{
          gap: list ? 12 : 16,
          paddingRight: list ? 0 : Math.max(0, width - coverWidth),
          paddingTop: list ? 0 : 16,
          paddingBottom: list ? 0 : 8,
        }}
        onContentSizeChange={() => {
          if (!list && width)
            rail.current?.scrollTo({ x: idx * span, animated: false });
        }}
        scrollEventThrottle={32}
        onScroll={(e) => {
          if (!list && width) {
            const i = Math.max(
              0,
              Math.min(
                groups.length - 1,
                Math.round(e.nativeEvent.contentOffset.x / span),
              ),
            );
            setIndex(i);
            remember(i);
          }
        }}
      >
        {groups.map((g) => {
          const [icon, color, bg] = theme(g),
            n = g.cards.length;
          const last = g.cards.reduce<SavedCard | undefined>(
            (a, b) => (!a || b.savedAt > a.savedAt ? b : a),
            undefined,
          );
          return (
            <Pressable
              key={g.id ?? 'inbox'}
              accessibilityRole="button"
              accessibilityLabel={g.name + ' (' + n + ')'}
              onPress={() => enter(g)}
              style={({ pressed }) => [
                s.tile,
                list
                  ? s.row
                  : {
                      width: coverWidth,
                      backgroundColor: color,
                      borderWidth: 0,
                      padding: 21,
                      borderRadius: 24,
                      gap: 22,
                      boxShadow:
                        '0 -8px 0 -3px ' +
                        bg +
                        ', 0 -16px 0 -7px #cbd9dc, 0 5px 8px #19374612',
                    },
                pressed && { opacity: 0.75 },
              ]}
            >
              {!list && (
                <View
                  pointerEvents="none"
                  style={[
                    StyleSheet.absoluteFill,
                    { overflow: 'hidden', borderRadius: 24 },
                  ]}
                >
                  {[72, 92, 112].map((r) => (
                    <View
                      key={r}
                      style={{
                        position: 'absolute',
                        right: -r - 14,
                        top: -r - 10,
                        width: 2 * r,
                        height: 2 * r,
                        borderRadius: r,
                        borderWidth: 1,
                        borderColor: '#ffffff18',
                      }}
                    />
                  ))}
                </View>
              )}
              <View style={s.row}>
                <View
                  style={[s.tool, { backgroundColor: list ? bg : '#ffffff25' }]}
                >
                  <Icon name={icon} color={list ? color : 'white'} />
                </View>
                {!list && (
                  <Text
                    style={[
                      ui.small,
                      {
                        color: 'white',
                        fontWeight: '600',
                        backgroundColor: '#ffffff24',
                        paddingVertical: 5,
                        paddingHorizontal: 11,
                        borderRadius: 30,
                      },
                    ]}
                  >
                    {n} {n === 1 ? 'kortti' : 'korttia'}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1, gap: 6, justifyContent: 'center' }}>
                <Text
                  style={
                    list
                      ? ui.title
                      : [
                          ui.heading,
                          {
                            color: 'white',
                            fontSize: Math.max(22, Math.min(27, width * 0.069)),
                          },
                        ]
                  }
                >
                  {g.name}
                </Text>
                <Text
                  style={[
                    ui.small,
                    !list && { color: '#ffffffe6', fontSize: 14 },
                  ]}
                  numberOfLines={2}
                >
                  {list
                    ? n + (n === 1 ? ' kortti' : ' korttia')
                    : last
                      ? 'Viimeisin: ' + display(last).title
                      : 'Ei vielä kortteja'}
                </Text>
              </View>
              {list ? (
                <Icon name="next" />
              ) : (
                <View
                  style={[
                    s.row,
                    {
                      borderTopWidth: 1,
                      borderTopColor: '#ffffff50',
                      paddingTop: 14,
                    },
                  ]}
                >
                  <Text
                    style={[ui.buttonText, { color: 'white', fontSize: 14 }]}
                  >
                    Avaa pino
                  </Text>
                  <Icon name="next" color="white" />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      {!list && groups.length > 1 && (
        <View style={[s.row, { justifyContent: 'center', gap: 16 }]}>
          <Tool
            icon="previous"
            label="Edellinen pino"
            disabled={!idx}
            onPress={() => jump(idx - 1)}
          />
          {groups.length > 9 ? (
            <Text style={ui.small}>
              {idx + 1} / {groups.length}
            </Text>
          ) : (
            <View style={[s.row, { gap: 6 }]}>
              {groups.map((g, i) => (
                <View
                  key={g.id ?? 'inbox'}
                  style={{
                    height: 7,
                    width: i === idx ? 21 : 7,
                    borderRadius: 6,
                    backgroundColor: i === idx ? '#12668A' : '#BACBD1',
                  }}
                />
              ))}
            </View>
          )}
          <Tool
            icon="next"
            label="Seuraava pino"
            disabled={idx >= groups.length - 1}
            onPress={() => jump(idx + 1)}
          />
        </View>
      )}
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
  const [icon, color, bg] = theme(group);
  const [y] = useState(() => new Animated.Value(0));
  const ref = useRef<ScrollView>(null);
  const [current, setCurrent] = useState(0),
    [height, setHeight] = useState(0);
  const cards = group.cards;
  const n = cards.length;
  const { height: windowHeight } = useWindowDimensions();
  const step = Math.round(
    Math.min(
      Math.max(254, height),
      Math.max(254, Math.min(290, windowHeight * 0.32) + 68),
    ),
  );
  const webDeck = Platform.OS === 'web' && !list;
  function track(e: { nativeEvent: { contentOffset: { y: number } } }) {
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
            ? undefined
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
                          top: 0,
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
