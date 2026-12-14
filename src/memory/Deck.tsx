import { useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  Text,
  Pressable,
  View,
  StyleSheet,
  Platform,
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
};
function theme(g: Group): [IconName, string, string] {
  if (g.purpose === 'dilutions') return ['calculator', '#31587E', '#E2EFFC'];
  if (g.purpose === 'personal-notes') return ['note', '#12668A', '#DDF2FA'];
  if (g.id === null) return ['folder', '#665337', '#F7EDD8'];
  return ['layers', '#27655F', '#DDF3ED'];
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
          backgroundColor: active ? '#12668A' : '#fff',
        },
      ]}
    >
      <Icon name={icon} size={21} color={active ? 'white' : '#12668A'} />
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
  const [width, setWidth] = useState(0),
    [idx, setIndex] = useState(initial);
  const span = Math.max(1, width - 24);
  function jump(i: number) {
    rail.current?.scrollTo({ x: i * span, animated: true });
  }
  return (
    <View
      style={{ gap: 12 }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <ScrollView
        key={String(list) + width}
        horizontal={!list}
        pagingEnabled={!list && Platform.OS === 'web'}
        scrollEnabled={!list}
        ref={rail}
        showsHorizontalScrollIndicator={false}
        snapToInterval={list ? undefined : span}
        decelerationRate="fast"
        contentContainerStyle={{
          gap: 12,
          paddingRight: list ? 0 : 36,
          paddingTop: list ? 0 : 14,
        }}
        onContentSizeChange={() => {
          if (!list) rail.current?.scrollTo({ x: idx * span, animated: false });
        }}
        scrollEventThrottle={32}
        onScroll={(e) => {
          if (!list) {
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
                  : { width: Math.max(1, span - 12), minHeight: 208 },
                pressed && { opacity: 0.75 },
              ]}
            >
              {!list && (
                <>
                  <View style={[s.layer, { backgroundColor: bg }]} />
                  <View
                    style={[
                      s.layer,
                      { top: -7, left: 12, right: 12, backgroundColor: bg },
                    ]}
                  />
                </>
              )}
              <View style={s.row}>
                <View style={[s.tool, { backgroundColor: bg }]}>
                  <Icon name={icon} color={color} />
                </View>
                {!list && (
                  <Text style={[ui.small, { color }]}>
                    {n} {n === 1 ? 'kortti' : 'korttia'}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1, gap: 6, justifyContent: 'center' }}>
                <Text style={list ? ui.title : ui.heading}>{g.name}</Text>
                <Text style={ui.small} numberOfLines={2}>
                  {list
                    ? n + (n === 1 ? ' kortti' : ' korttia')
                    : last
                      ? 'Viimeisin: ' + display(last).title
                      : 'Ei vielä kortteja'}
                </Text>
              </View>
              {list ? (
                <Icon name="right" />
              ) : (
                <View style={s.row}>
                  <Text style={[ui.buttonText, { color }]}>Avaa pino</Text>
                  <Icon name="right" color={color} />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      {!list && groups.length > 1 && (
        <View style={s.row}>
          <Tool
            icon="left"
            label="Edellinen pino"
            disabled={!idx}
            onPress={() => jump(idx - 1)}
          />
          {groups.length > 9 ? (
            <Text style={ui.small}>
              {idx + 1} / {groups.length}
            </Text>
          ) : (
            <View style={s.row}>
              {groups.map((g, i) => (
                <View
                  key={g.id ?? 'inbox'}
                  style={{
                    height: 7,
                    width: i === idx ? 20 : 7,
                    borderRadius: 6,
                    backgroundColor: i === idx ? '#12668A' : '#BACBD1',
                  }}
                />
              ))}
            </View>
          )}
          <Tool
            icon="right"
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
  const step = Math.max(254, Math.min(390, height * 0.75));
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
        onScroll={
          list
            ? undefined
            : Animated.event([{ nativeEvent: { contentOffset: { y } } }], {
                useNativeDriver: Platform.OS !== 'web',
                listener: (e: {
                  nativeEvent: { contentOffset: { y: number } };
                }) =>
                  setCurrent(
                    Math.max(
                      0,
                      Math.min(
                        n - 1,
                        Math.round(e.nativeEvent.contentOffset.y / step),
                      ),
                    ),
                  ),
              })
        }
        contentContainerStyle={{
          paddingBottom: list ? 24 : Math.max(0, height - step),
        }}
        removeClippedSubviews={false}
      >
        {cards.map((c, j) => {
          const { title, text, kind } = display(c);
          const range = {
            inputRange: [j * step, (j + 1) * step],
            extrapolate: 'clamp' as const,
          };
          return (
            <Animated.View
              key={c.id}
              style={
                list
                  ? { marginBottom: 8 }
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
                      list ? 1 : Math.max(2, Math.floor((step - 185) / 24))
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
                    <Text style={[ui.buttonText, { color }]}>Avaa kortti</Text>
                    <Icon name="right" color={color} />
                  </View>
                )}
              </Pressable>
            </Animated.View>
          );
        })}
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
  layer: {
    position: 'absolute',
    top: -13,
    height: 12,
    left: 26,
    right: 26,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderColor: '#BDD6E2',
    borderBottomWidth: 0,
  },
});
