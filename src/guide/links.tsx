import { createContext, useContext } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  BookOpen,
  FileText,
  LockKeyhole,
  LibraryBig,
  Info,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react-native';
import config from '../../app.json';
import type { pages } from './content';

export type Topic = keyof typeof pages | 'info' | 'index';
export const OpenGuide = createContext<(topic: Topic) => void>(() => {});
export const blue = '#106589';
export const ink = '#192e39';
export const version = 'Anestesiahelppi ' + config.expo.version;
export function InfoButton() {
  const open = useContext(OpenGuide);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Tietoa ja ohjeet"
      onPress={() => open('info')}
      style={s.circle}
    >
      <Info color={blue} size={23} />
    </Pressable>
  );
}
export function Row({
  icon: Symbol,
  title,
  subtitle,
  press,
  tint = blue,
  bg = '#e4f2f8',
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  press?: () => void;
  tint?: string;
  bg?: string;
}) {
  const body = (
    <>
      <View style={[s.circle, { backgroundColor: bg, borderRadius: 14 }]}>
        <Symbol size={22} color={tint} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.copy}>{subtitle}</Text>
      </View>
      {press && <ChevronRight size={18} color={blue} />}
    </>
  );
  return press ? (
    <Pressable
      style={s.row}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      onPress={press}
    >
      {body}
    </Pressable>
  ) : (
    <View style={s.row}>{body}</View>
  );
}
const topics = [
  ['index', BookOpen, 'Käyttöopas', 'Lyhyet, animoidut esimerkit'],
  ['terms', FileText, 'Käyttöehdot', 'Käyttötarkoitus ja rajoitukset'],
  ['privacy', LockKeyhole, 'Tietosuoja', 'Paikalliset tiedot ja tutkimushaku'],
  ['sources', LibraryBig, 'Lähteet', 'Sisältöjen alkuperä ja rajaukset'],
  ['about', Info, 'Tietoa sovelluksesta', 'Oppimisprojekti ja sovellusversio'],
] as const;
export function GuideLinks() {
  const open = useContext(OpenGuide);
  return (
    <View>
      {topics.map(([id, icon, title, subtitle]) => (
        <Row
          key={id}
          icon={icon}
          title={title}
          subtitle={subtitle}
          press={() => open(id)}
        />
      ))}
      <Text style={[s.copy, { marginTop: 16 }]}>{version}</Text>
    </View>
  );
}
const s = StyleSheet.create({
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e4f2f8',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#dce2e3',
    paddingVertical: 12,
  },
  title: { fontSize: 16, fontWeight: '700', color: ink },
  copy: { fontSize: 14, lineHeight: 20, color: '#495d68' },
});
