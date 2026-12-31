import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Activity,
  BookOpen,
  Check,
  ChevronLeft,
  GraduationCap,
  ShieldAlert,
  LockKeyhole,
  Sparkles,
} from 'lucide-react-native';
import {
  GuideLinks,
  OpenGuide,
  Row,
  blue,
  ink,
  version,
  type Topic,
} from './links';
import { pages, rules, guides } from './content';
import { GuideDemo, icons } from './GuideDemo';
import Storage from './storage';
import { PrototypeNotice } from '../components/PrototypeNotice';

const key = 'anestesiahelppi.welcome.v1';
const termsVersion = 1;
type Page = Topic | 'welcome' | 'choice' | 'tour' | 'lesson';
async function hasAccepted() {
  try {
    const record = JSON.parse((await Storage.getItem(key)) || 'null');
    return (
      record?.version === termsVersion &&
      typeof record.acceptedAt === 'string' &&
      Number.isFinite(Date.parse(record.acceptedAt))
    );
  } catch {
    return false;
  }
}
function Button({
  title,
  press,
  primary,
  disabled = false,
}: {
  title: string;
  press: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={press}
      style={[
        s.button,
        primary && { backgroundColor: disabled ? '#647985' : blue },
      ]}
    >
      <Text
        style={[
          s.bold,
          { textAlign: 'center', color: primary ? 'white' : blue },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}
function Welcome({
  accept,
  open,
  busy,
}: {
  accept: () => void;
  open: (t: Topic) => void;
  busy: boolean;
}) {
  const [checked, set] = useState(false);
  return (
    <>
      <Text style={s.heading}>Tervetuloa!</Text>
      <Text style={s.body}>
        Anestesiahelppi on tarkoitettu anestesiahoitotyön opiskeluun ja
        simulaatioharjoitteluun.
      </Text>
      <View>
        {rules.map(([id, title, subtitle], i) => (
          <Row
            key={id}
            title={title}
            subtitle={subtitle}
            icon={[GraduationCap, ShieldAlert, LockKeyhole, Sparkles][i]}
            tint={[blue, '#924820', '#17665c', '#65569a'][i]}
            bg={['#e1eff5', '#fae6d9', '#dcefea', '#ebe8f8'][i]}
          />
        ))}
      </View>
      <View style={s.bottom}>
        <View style={[s.line, { justifyContent: 'center', flexWrap: 'wrap' }]}>
          <Button title="Käyttöehdot" press={() => open('terms')} />
          <Button title="Tietosuoja" press={() => open('privacy')} />
        </View>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          onPress={() => set(!checked)}
          style={[s.line, { minHeight: 48, marginBottom: 12 }]}
        >
          <View style={[s.box, checked && { backgroundColor: blue }]}>
            {checked && <Check size={18} color="white" />}
          </View>
          <Text style={[s.body, { flex: 1, fontSize: 14, lineHeight: 20 }]}>
            Olen lukenut käyttöehdot ja ymmärrän sovelluksen käyttötarkoituksen
            ja rajoitukset.
          </Text>
        </Pressable>
        <Button
          primary
          title="Hyväksy ja aloita"
          disabled={!checked || busy}
          press={accept}
        />
      </View>
    </>
  );
}
export function GuideProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Page[] | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    let mounted = true;
    hasAccepted().then((ok) => {
      if (mounted) setStack(ok ? [] : ['welcome']);
    });
    return () => {
      mounted = false;
    };
  }, []);
  async function accept() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await Storage.setItem(
        key,
        JSON.stringify({
          version: termsVersion,
          acceptedAt: new Date().toISOString(),
        }),
      );
      setSaved(true);
    } catch {
      setSaved(false);
    }
    setBusy(false);
    setStack(['choice']);
  }
  if (!stack)
    return (
      <View style={[s.bg, { justifyContent: 'center' }]}>
        <ActivityIndicator color={blue} />
      </View>
    );
  const page = stack[stack.length - 1] as Page | undefined;
  const initial = stack[0] === 'welcome' || stack[0] === 'choice';
  const finish = () => setStack([]);
  const back = () => {
    if (page !== 'welcome' && page !== 'choice') setStack(stack.slice(0, -1));
  };
  const open = (topic: Page, n = 0) => {
    setStep(n);
    setStack([...stack, topic]);
  };
  const endTour = () => (initial ? finish() : back());
  const next = () => (step < guides.length - 1 ? setStep(step + 1) : endTour());
  const previous = () =>
    page === 'tour' && step > 0 ? setStep(step - 1) : back();
  const pan = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) =>
      (page === 'tour' || g.dx > 0) &&
      Math.abs(g.dx) > 16 &&
      Math.abs(g.dx) > 2 * Math.abs(g.dy),
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > 48 && Math.abs(g.dx) > 2 * Math.abs(g.dy)) {
        if (g.dx > 0) previous();
        else if (page === 'tour') next();
      }
    },
  });
  const intro = page === 'welcome' || page === 'choice';
  const lesson = page === 'tour' || page === 'lesson';
  const title =
    page === 'info'
      ? 'Tietoa ja ohjeet'
      : page === 'index' || lesson
        ? 'Käyttöopas'
        : page && !intro
          ? pages[page][0]
          : '';
  const panel = page && (
    <SafeAreaView style={s.bg} {...pan.panHandlers}>
      <ScrollView key={page + step} contentContainerStyle={s.container}>
        {intro ? (
          <View style={s.line}>
            <Activity color={blue} size={26} />
            <Text style={[s.bold, { fontSize: 21 }]}>Anestesiahelppi</Text>
          </View>
        ) : (
          <View style={s.line}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Takaisin"
              style={s.back}
              onPress={previous}
            >
              <ChevronLeft color={blue} />
            </Pressable>
            <Text
              accessibilityRole="header"
              style={[s.heading, { fontSize: 22, flex: 1 }]}
            >
              {title}
            </Text>
          </View>
        )}
        {page === 'welcome' ? (
          <Welcome accept={accept} open={open} busy={busy} />
        ) : page === 'choice' ? (
          <>
            <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
              <View
                style={{
                  alignSelf: 'center',
                  padding: 34,
                  borderRadius: 40,
                  backgroundColor: '#e1eff5',
                }}
              >
                <BookOpen color={blue} size={64} />
              </View>
              <Text style={[s.heading, s.center]}>
                Haluatko lyhyen esittelyn?
              </Text>
              <Text style={[s.body, s.center]}>
                Tutustu toimintoihin seitsemän lyhyen esimerkin avulla. Löydät
                oppaan myöhemminkin etusivun infokuvakkeesta.
              </Text>
              <Button
                primary
                title="Näytä lyhyt esittely"
                press={() => open('tour')}
              />
              <Button title="Siirry suoraan sovellukseen" press={finish} />
            </View>
            <Text style={[s.body, s.center, { fontSize: 14 }]}>
              {saved
                ? 'Hyväksyntä tallennettu tälle laitteelle.'
                : 'Tallennus ei onnistunut. Hyväksyntä säilyy tämän istunnon ajan.'}
            </Text>
          </>
        ) : page === 'info' ? (
          <>
            <Button
              primary
              title="Katso lyhyt esittely"
              press={() => open('tour')}
            />
            <GuideLinks />
            <PrototypeNotice />
          </>
        ) : page === 'index' ? (
          <>
            <Button
              primary
              title="Katso koko esittely"
              press={() => open('tour')}
            />
            <View>
              {guides.map(([id, name, desc], i) => (
                <Row
                  key={id}
                  title={name}
                  subtitle={desc}
                  icon={icons[i]}
                  press={() => open('lesson', i)}
                />
              ))}
            </View>
          </>
        ) : lesson ? (
          <>
            <Text style={[s.bold, { color: blue }]}>
              {step + 1} / {guides.length} · {guides[step][1]}
            </Text>
            <GuideDemo key={step} step={step} />
            <Text style={s.heading}>{guides[step][2]}</Text>
            <Text style={s.body}>{guides[step][3]}</Text>
            <View style={s.bottom}>
              {page === 'tour' ? (
                <>
                  <Button
                    primary
                    title={step === guides.length - 1 ? 'Valmis' : 'Seuraava'}
                    press={next}
                  />
                  <Button title="Lopeta esittely" press={endTour} />
                </>
              ) : (
                <Button primary title="Takaisin oppaaseen" press={back} />
              )}
            </View>
          </>
        ) : (
          <>
            {(page === 'terms' || page === 'privacy') && (
              <Text style={[s.bold, { color: blue }]}>
                Luonnos {termsVersion}
              </Text>
            )}
            {pages[page][1].map(([label, body]) => (
              <View key={label} style={{ gap: 6 }}>
                <Text style={s.bold}>{label}</Text>
                <Text style={s.body}>{body}</Text>
              </View>
            ))}
            {page === 'sources' && (
              <Button
                title="Projektin lähdetiedot GitHubissa ↗"
                press={() =>
                  Linking.openURL(
                    'https://github.com/KasperKop/anestesiahelppi/tree/main/docs',
                  )
                }
              />
            )}
            {page === 'about' && <Text style={s.body}>{version}</Text>}
            <Button title="Palaa" press={back} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
  return (
    <OpenGuide.Provider value={open}>
      {initial ? (
        panel
      ) : (
        <>
          <View style={{ flex: 1 }} aria-hidden={!!page}>
            {children}
          </View>
          {page && (
            <Modal visible onRequestClose={previous} animationType="fade">
              {panel}
            </Modal>
          )}
        </>
      )}
    </OpenGuide.Provider>
  );
}
const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#f8f5ee' },
  container: {
    flexGrow: 1,
    padding: 20,
    gap: 16,
    width: '100%',
    maxWidth: 590,
    alignSelf: 'center',
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  center: { textAlign: 'center' },
  heading: { fontWeight: '800', fontSize: 27, letterSpacing: -0.6, color: ink },
  bold: { fontSize: 16, fontWeight: '700', color: ink },
  body: { fontSize: 16, lineHeight: 23, color: '#455a64' },
  bottom: { marginTop: 'auto', gap: 6 },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    borderRadius: 16,
  },
  box: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: blue,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
