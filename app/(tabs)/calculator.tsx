import { SwipeScreen } from '@/src/ui/SwipeScreen';
import { useDockScroll, useDockPadding } from '@/src/ui/useDockScroll';
import UnitSelect from '@/src/dilution/UnitSelect';
import { SavedToast, Sheet } from '@/src/dilution/Feedback';
import {
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Eye,
  Bookmark,
  Check,
  Plus,
  Calculator as CalculatorIcon,
  Folder,
} from 'lucide-react-native';
import { useCallback, useMemo, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Keyboard,
  StyleSheet,
  ScrollView,
  Text,
  TextInput,
  View,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Panel, ui } from '@/src/ui/primitives';
import { useMemory } from '@/src/memory/context';
import { newId } from '@/src/chat/types';
import {
  initial,
  evaluate,
  lines,
  savedDilution,
  sameForm,
  invalidDilutionMessage,
} from '@/src/dilution/model';
import { formatConcentration, type Form } from '@/src/dilution/math';
export default function Calculator() {
  const onDockScroll = useDockScroll();
  const dockPadding = useDockPadding();
  const m = useMemory(),
    params = useLocalSearchParams(),
    [loaded, setLoaded] = useState('');
  const [f, F] = useState(initial),
    [edit, E] = useState(''),
    [seen, S] = useState<Record<string, boolean>>({}),
    [notice, N] = useState(''),
    [preview, setPreview] = useState(false),
    [formula, Q] = useState(false),
    [clear, C] = useState(false);
  const [toast, setToast] = useState(false);
  const hide = useCallback(() => setToast(false), []);
  const sending = useRef(false);
  const key = params.cardId + ':' + params.visit;
  if (m.ready && params.cardId && loaded !== key) {
    setLoaded(key);
    const c = m.state.cards.find((x) => x.id === params.cardId);
    if (c && c.dilution !== undefined) {
      const result = savedDilution(c.dilution?.form);
      setPreview(false);
      hide();
      Q(false);
      if (result) {
        F(result.form);
        E(c.id);
        N('');
      } else {
        N(invalidDilutionMessage);
      }
      S({});
      C(false);
    }
  }
  const { rows, errors, warning } = evaluate(f),
    last = rows[rows.length - 1],
    dry = f.type === 'dry';
  function change(next: Form) {
    setPreview(false);
    hide();
    F(next);
    N('');
    C(false);
  }
  function field(
    key: string,
    label: string,
    value: string,
    set: (s: string) => void,
    numeric = true,
    showLabel = true,
  ) {
    const err = seen[key] ? errors[key] : '';
    return (
      <View key={key}>
        {showLabel && <Text style={ui.small}>{label}</Text>}
        <TextInput
          accessibilityLabel={label}
          aria-describedby={err ? 'error-' + key : undefined}
          inputMode={numeric ? 'decimal' : 'text'}
          maxLength={numeric ? 40 : 120}
          value={value}
          onChangeText={(s) => {
            set(s);
            S({ ...seen, [key]: true });
          }}
          onBlur={() => S((v) => ({ ...v, [key]: true }))}
          style={[ui.input, key === 'amount' && { height: 52 }]}
        />
        {!!err && <Text nativeID={'error-' + key}>{err}</Text>}
      </View>
    );
  }
  const base = (
    k: 'name' | 'amount' | 'vol' | 'take' | 'plus' | 'sol',
    l: string,
    n = true,
  ) => field(k, l, f[k], (v) => change({ ...f, [k]: v }), n);
  function solvents(value: string, set: (v: string) => void) {
    return (
      <View style={{ gap: 8 }}>
        <Text style={ui.small}>Pikavalinta</Text>
        <View style={[ui.row, { gap: 8 }]}>
          {['NaCl 0,9 %', 'Glukoosi 5 %', 'Aqua'].map((v) => (
            <Pressable
              key={v}
              accessibilityRole="button"
              aria-pressed={value === v}
              onPress={() => set(v)}
              style={({ pressed }) => ({
                minHeight: 40,
                paddingHorizontal: 12,
                justifyContent: 'center',
                borderRadius: 24,
                borderWidth: 1,
                borderColor: value === v ? '#12668A' : '#9FB9C6',
                backgroundColor: value === v || pressed ? '#DCEDF5' : 'white',
              })}
            >
              <Text style={{ color: '#124D69', fontWeight: '600' }}>{v}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }
  // Shared label row keeps both input tops aligned regardless of label wrapping.
  function volumes(
    prefix: string,
    take: string,
    plus: string,
    set: (k: 'take' | 'plus', v: string) => void,
  ) {
    const labels = [
      prefix ? 'Otetaan edellisestä (ml)' : 'Otetaan (ml)',
      'Lisätään laimenninta (ml)',
    ];
    return (
      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'stretch' }}>
          {labels.map((label) => (
            <Text key={label} style={[ui.small, { flex: 1 }]}>
              {label}
            </Text>
          ))}
        </View>
        <View
          style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}
        >
          {(['take', 'plus'] as const).map((k, i) => (
            <View key={k} style={{ flex: 1, minWidth: 0 }}>
              {field(
                prefix + k,
                labels[i],
                k === 'take' ? take : plus,
                (v) => set(k, v),
                true,
                false,
              )}
            </View>
          ))}
        </View>
      </View>
    );
  }
  function reset() {
    change(initial());
    E('');
    S({});
    Q(false);
  }
  function choice(label: string, active: boolean, fn: () => void) {
    return (
      <Pressable
        key={label}
        accessibilityRole="radio"
        accessibilityState={{ checked: active }}
        onPress={fn}
        style={[
          ui.button,
          { flex: 1, paddingHorizontal: 3 },
          active && ui.primary,
        ]}
      >
        <Text
          style={{
            textAlign: 'center',
            fontWeight: '700',
            color: active ? 'white' : '#12668A',
          }}
        >
          {label}
        </Text>
      </Pressable>
    );
  }

  const card = m.state.cards.find((c) => c.id === edit);
  const savedForm = useMemo(
    () => savedDilution(card?.dilution?.form)?.form,
    [card?.dilution?.form],
  );
  const saved = !!savedForm && sameForm(savedForm, f);
  const stacks = m.state.stacks;
  const stackName = card
    ? (stacks.find((s) => s.id === card.stackId)?.name ?? 'Järjestämättömät')
    : ((
        stacks.find((s) => s.purpose === 'dilutions') ??
        stacks.find((s) => s.name.toLowerCase() === 'laimennukset')
      )?.name ?? 'Laimennukset');
  function openCard() {
    if (!card) return;
    hide();
    setPreview(false);
    router.navigate({
      pathname: '/saved',
      params: {
        cardId: card.id,
        stackId: card.stackId || '',
        visit: String(Date.now()),
      },
    });
  }
  const disabled = !m.ready || m.busy || !last || !f.name.trim();
  async function save() {
    if (disabled || sending.current || saved) return;
    sending.current = true;
    Keyboard.dismiss();
    try {
      const id = edit || newId();
      await m.act({ type: 'saveDilution', id, edit: !!edit, form: f });
      E(id);
      N('');
      setPreview(false);
      setToast(true);
    } catch (e) {
      N(e instanceof Error ? e.message : 'Tallennus epäonnistui.');
    } finally {
      sending.current = false;
    }
  }
  const label = saved
    ? stackName === 'Laimennukset'
      ? 'Tallennettu laimennuksiin'
      : 'Muistiinpano tallennettu'
    : edit
      ? 'Tallenna muutokset'
      : 'Tallenna muistiinpanoksi';
  const action = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Avaa tallennettu laimennus' : label}
      disabled={disabled}
      onPress={saved ? openCard : save}
      style={({ pressed }) => [
        styles.row,
        styles.save,
        saved && { backgroundColor: '#E2F4EA' },
        { opacity: disabled ? 0.55 : pressed ? 0.8 : 1 },
      ]}
    >
      {saved ? (
        <Check size={21} color="#176348" />
      ) : (
        <Bookmark size={19} color="white" />
      )}
      <Text
        style={{
          flexShrink: 1,
          fontSize: 16,
          fontWeight: '700',
          textAlign: 'center',
          color: saved ? '#176348' : 'white',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
  const error =
    notice || m.error ? (
      <Text aria-live="polite" style={{ color: '#744710' }}>
        {notice || m.error}
      </Text>
    ) : null;
  return (
    <SwipeScreen path="/calculator" disabled={preview || clear}>
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <ScrollView
            aria-hidden={preview || clear}
            onScroll={onDockScroll}
            scrollEventThrottle={16}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={[
              ui.page,
              { padding: 16, gap: 12 },
              dockPadding,
            ]}
          >
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={ui.label}>ANESTESIAHELPPI</Text>
                <Text accessibilityRole="header" style={ui.heading}>
                  Laimennuslaskuri
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tyhjennä kentät"
                disabled={m.busy}
                style={styles.reset}
                onPress={() => {
                  Keyboard.dismiss();
                  hide();
                  C(true);
                }}
              >
                <RotateCcw size={20} color="#136789" />
              </Pressable>
            </View>
            <Text>Ei potilastietoja. Tarkista aina valmistajan ohjeesta.</Text>
            <View accessibilityRole="radiogroup" style={ui.row}>
              {choice('Kuiva-aine', dry, () => {
                if (!dry) {
                  change({ ...initial(), name: f.name });
                  S({});
                }
              })}
              {choice('Neste', !dry, () => {
                if (dry) {
                  change({ ...initial(), type: 'liq', name: f.name });
                  S({});
                }
              })}
            </View>
            <Text style={ui.small}>
              {dry
                ? 'Injektiopullon jauhe liuotetaan nesteeseen.'
                : 'Valmis liuos (esim. ampulli) laimennetaan nesteellä.'}
            </Text>
            <Panel>
              {base('name', 'Valmisteen nimi (ja vaikuttava aine)', false)}
              <Text style={ui.small}>Älä kirjoita potilastietoja.</Text>
              <View style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Text style={[ui.small, { flex: 1 }]}>
                    {dry ? 'Kuiva-aineen määrä' : 'Valmisteen pitoisuus'}
                  </Text>
                  <Text style={[ui.small, { flex: 1 }]}>Yksikkö</Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 8,
                    alignItems: 'flex-start',
                  }}
                >
                  <View style={{ flex: 1, minWidth: 0 }}>
                    {field(
                      'amount',
                      dry ? 'Kuiva-aineen määrä' : 'Valmisteen pitoisuus',
                      f.amount,
                      (amount) => change({ ...f, amount }),
                      true,
                      false,
                    )}
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <UnitSelect
                      value={f.unit}
                      liquid={!dry}
                      onChange={(unit) => change({ ...f, unit })}
                    />
                  </View>
                </View>
              </View>
              {dry
                ? base('vol', 'Liuottimen tilavuus (ml)')
                : volumes('', f.take, f.plus, (k, v) =>
                    change({ ...f, [k]: v }),
                  )}
              {base('sol', dry ? 'Liuottimen nimi' : 'Laimentimen nimi', false)}
              {solvents(f.sol, (sol) => change({ ...f, sol }))}
              {!!last && !!f.steps.length && (
                <Text>{formatConcentration(rows[0].concentration).text}</Text>
              )}
            </Panel>
            {f.steps.map((s, i) => (
              <Panel key={i}>
                <Text style={ui.title}>Vaihe {i + 2}</Text>
                {volumes('s' + i, s.take, s.plus, (k, v) =>
                  change({
                    ...f,
                    steps: f.steps.map((old, j) =>
                      i === j ? { ...old, [k]: v } : old,
                    ),
                  }),
                )}
                {field(
                  's' + i + 'sol',
                  'Laimentimen nimi',
                  s.sol,
                  (sol) =>
                    change({
                      ...f,
                      steps: f.steps.map((old, j) =>
                        i === j ? { ...old, sol } : old,
                      ),
                    }),
                  false,
                )}
                {solvents(s.sol, (sol) =>
                  change({
                    ...f,
                    steps: f.steps.map((old, j) =>
                      i === j ? { ...old, sol } : old,
                    ),
                  }),
                )}
                {last && (
                  <Text>
                    {formatConcentration(rows[i + 1].concentration).text}
                  </Text>
                )}
                {i === f.steps.length - 1 && (
                  <Button
                    label="Poista viimeinen vaihe"
                    onPress={() =>
                      change({ ...f, steps: f.steps.slice(0, -1) })
                    }
                  />
                )}
              </Panel>
            ))}

            {f.steps.length < 4 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Lisää laimennusvaihe"
                style={[styles.row, { justifyContent: 'center' }]}
                onPress={() =>
                  change({
                    ...f,
                    steps: [...f.steps, { take: '', plus: '', sol: '' }],
                  })
                }
              >
                <Plus size={18} color="#136789" />
                <Text style={ui.buttonText}>Lisää laimennusvaihe</Text>
              </Pressable>
            )}
            {last && (
              <View style={styles.card}>
                <View style={styles.result}>
                  <View aria-live="polite" style={{ gap: 5 }}>
                    <Text
                      style={{
                        color: '#D8EFFA',
                        letterSpacing: 1.4,
                        fontSize: 11,
                        fontWeight: '700',
                      }}
                    >
                      LOPPUPITOISUUS
                    </Text>
                    <Text
                      style={{
                        color: 'white',
                        fontSize: 32,
                        fontWeight: '700',
                      }}
                    >
                      {last.mg}
                    </Text>
                    <Text style={{ color: '#D8EFFA' }}>
                      {last.ug ? last.ug + ' · ' : ''}Yhteensä {last.volume}
                    </Text>
                    <Text style={{ color: 'white' }}>{last.summary}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: formula }}
                    style={[
                      styles.row,
                      {
                        borderTopWidth: 1,
                        borderColor: '#FFFFFF55',
                        minHeight: 50,
                      },
                    ]}
                    onPress={() => Q(!formula)}
                  >
                    <CalculatorIcon size={18} color="white" />
                    <Text
                      style={{ flex: 1, fontWeight: '600', color: 'white' }}
                    >
                      {formula ? 'Piilota laskenta' : 'Näytä laskenta'}
                    </Text>
                    {formula ? (
                      <ChevronUp color="white" size={18} />
                    ) : (
                      <ChevronDown color="white" size={18} />
                    )}
                  </Pressable>
                  {formula && (
                    <View style={{ gap: 8, paddingBottom: 16 }}>
                      {rows.map((r, i) => (
                        <Text key={i} style={{ color: 'white' }} selectable>
                          {r.formula} →{' '}
                          {formatConcentration(r.concentration).text}
                        </Text>
                      ))}
                      {dry && (
                        <Text style={{ color: '#D8EFFA' }}>
                          Laskelmassa ei huomioida kuiva-aineen viemää
                          tilavuutta.
                        </Text>
                      )}
                    </View>
                  )}
                </View>
                <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
                  {(last.warning || warning) && (
                    <Text style={{ color: '#744710', paddingTop: 12 }}>
                      {last.warning || 'Tarkista arvot'}
                    </Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    style={[
                      styles.row,
                      { minHeight: 55, paddingHorizontal: 4 },
                    ]}
                    onPress={() => {
                      hide();
                      Keyboard.dismiss();
                      setPreview(true);
                    }}
                  >
                    <Eye size={20} color="#136789" />
                    <Text style={[ui.buttonText, { flex: 1 }]}>
                      Esikatsele muistiinpanoa
                    </Text>
                    <ChevronRight size={19} color="#136789" />
                  </Pressable>
                  {action}
                </View>
              </View>
            )}
            {(!last || !f.name.trim()) && (
              <Text style={ui.small}>
                {!last
                  ? 'Täytä vaiheiden kentät kelvollisilla arvoilla.'
                  : 'Kirjoita valmisteen nimi tallentaaksesi.'}
              </Text>
            )}
            {!preview && error}
            <Text style={ui.small}>
              Portfolio-prototyyppi · Ei kliiniseen käyttöön.
            </Text>
          </ScrollView>
          {toast && saved && (
            <SavedToast stack={stackName} open={openCard} hide={hide} />
          )}
          {clear && (
            <Sheet title="Tyhjennetäänkö kentät?" close={() => C(false)}>
              <Text>
                Laskurin tiedot poistetaan. Tallennetut muistiinpanot säilyvät.
              </Text>
              <Button label="Tyhjennä kentät" primary onPress={reset} />
              <Button label="Peruuta" onPress={() => C(false)} />
            </Sheet>
          )}
          {preview && last && (
            <Sheet
              title="Muistiinpanon esikatselu"
              close={() => setPreview(false)}
            >
              <View style={styles.row}>
                <Folder size={18} color="#136789" />
                <Text style={[ui.small, { flex: 1 }]}>
                  Omat pinot → {stackName}
                </Text>
              </View>
              <Text style={ui.title}>
                {f.name.trim() || 'Nimetön valmiste'}
              </Text>
              <Text selectable style={{ lineHeight: 22 }}>
                {lines(rows)}
              </Text>
              {!f.name.trim() && (
                <Text>Kirjoita valmisteen nimi tallentaaksesi.</Text>
              )}
              {error}
              {action}
            </Sheet>
          )}
        </View>
      </SafeAreaView>
    </SwipeScreen>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  reset: {
    height: 44,
    width: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D8E1E5',
  },
  card: {
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#D8E1E5',
  },
  result: {
    backgroundColor: '#136789',
    paddingHorizontal: 18,
    paddingTop: 18,
    gap: 15,
  },
  save: {
    backgroundColor: '#136789',
    justifyContent: 'center',
    borderRadius: 15,
    minHeight: 51,
    padding: 10,
  },
});
