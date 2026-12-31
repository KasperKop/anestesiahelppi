import { GuideLinks } from '@/src/guide/links';
import { SwipeScreen } from '@/src/ui/SwipeScreen';
import { useDockScroll, useDockPadding } from '@/src/ui/useDockScroll';
import { PersonalEditor } from './PersonalEditor';
import { PersonalDrug } from './personal';
import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  CircleHelp,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react-native';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ui } from '../ui/primitives';
import { Icon } from '../ui/Icon';
import { colors, radii, spacing } from '../theme/tokens';
import { useSettings } from './context';
import {
  calculateDose,
  validStrength,
  presetVolume,
  defaultValue,
  doseLabel,
  Drug,
  drugs,
  formatNumber,
  isRange,
  parseDose,
  significantDeviation,
} from './model';

export function ModifiedBadge() {
  return (
    <View style={styles.badge}>
      <Icon name="pencil" size={12} color="#704600" />
      <Text style={styles.badgeText}>Muokattu</Text>
    </View>
  );
}
export function SettingsNotice() {
  const { error } = useSettings();
  return error ? (
    <Text accessibilityRole="alert" style={styles.warning}>
      {error}
    </Text>
  ) : null;
}
function Disclaimer() {
  return (
    <Text style={styles.note}>
      Ei kliiniseen käyttöön. Tarkista annokset aina yksikön omasta ohjeesta.
    </Text>
  );
}
function Editor({ drug, close }: { drug: Drug; close: () => void }) {
  const { settings, weight, save, reset, busy } = useSettings();
  const initial =
    settings.overrides[drug.id] ??
    (drug.defaultDose === 'table' ? undefined : drug.defaultDose);
  const [low, setLow] = useState(
    initial ? formatNumber(initial.dosePerKg) : '',
  );
  const [high, setHigh] = useState(
    initial?.maxDosePerKg === undefined
      ? ''
      : formatNumber(initial.maxDosePerKg),
  );
  const [touched, setTouched] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const dose = parseDose(drug, low, high);
  const [strength, setStrength] = useState(settings.strengths?.[drug.id] ?? '');
  const badStrength = !!strength && !validStrength(strength);
  const table = drug.defaultDose === 'table' && !initial && !low && !high;
  const amount = dose
    ? calculateDose(drug, weight, dose)
    : table
      ? defaultValue(drug, weight)
      : '–';
  const volume = presetVolume(amount, drug, strength);
  const warning = dose ? significantDeviation(drug, dose) : false;
  const error =
    touched && !dose && !table
      ? 'Anna nollaa suurempi luku, enintään 2 desimaalia. Vaihteluvälin yläraja ei saa alittaa alarajaa.'
      : '';
  const field = (
    label: string,
    value: string,
    setValue: (v: string) => void,
    id: string,
  ) => (
    <View style={{ gap: spacing.sm }}>
      <Text nativeID={`${id}-label`} style={ui.body}>
        {label}
      </Text>
      <View style={styles.fieldRow}>
        <TextInput
          accessibilityLabel={label}
          aria-labelledby={`${id}-label`}
          aria-describedby={error ? 'dose-error' : 'dose-default'}
          aria-invalid={!!error}
          inputMode="decimal"
          keyboardType="decimal-pad"
          value={value}
          editable={!busy}
          maxLength={16}
          onChangeText={(v) => {
            setValue(v);
            setTouched(true);
            setConfirmed(false);
          }}
          onFocus={(event) => {
            if (Platform.OS === 'web') {
              const target = event.target as unknown as {
                scrollIntoView?: (options: object) => void;
              };
              target.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
            }
          }}
          style={[
            ui.input,
            { flex: 1, minWidth: 0 },
            !!error && { borderColor: '#926000' },
          ]}
        />
        <Text style={ui.body}>{drug.unit}/kg</Text>
      </View>
    </View>
  );
  return (
    <>
      {field(
        isRange(drug) ? 'Annoksen alaraja' : 'Annos painokiloa kohti',
        low,
        setLow,
        'dose-low',
      )}
      {isRange(drug) && field('Annoksen yläraja', high, setHigh, 'dose-high')}
      <Text nativeID="dose-default" style={styles.note}>
        {drug.defaultDose === 'table'
          ? `Oletus: painokohtainen taulukko. Painolla ${weight} kg: ${defaultValue(drug, weight)}. Uusi vaihteluväli koskee kaikkia painoja; palautus palauttaa taulukon.`
          : `Oletus: ${doseLabel(drug.defaultDose, drug.unit)}`}
      </Text>
      {!!error && (
        <Text
          nativeID="dose-error"
          accessibilityRole="alert"
          style={styles.warning}
        >
          {error}
        </Text>
      )}
      <Text style={ui.body}>Vahvuus (valinnainen)</Text>
      <View style={styles.fieldRow}>
        <TextInput
          accessibilityLabel="Vahvuus"
          inputMode="decimal"
          keyboardType="decimal-pad"
          style={[ui.input, { flex: 1, minWidth: 0 }]}
          value={strength}
          editable={!busy}
          onChangeText={(v) => {
            setStrength(v);
            setConfirmed(false);
          }}
          aria-invalid={badStrength}
        />
        <Text style={ui.body}>{drug.unit}/ml</Text>
      </View>
      {badStrength ? (
        <Text accessibilityRole="alert" style={styles.warning}>
          Anna positiivinen luku, enintään 9 numeroa ennen ja jälkeen pilkun.
        </Text>
      ) : (
        <Text style={styles.note}>
          Tarkista vahvuus valmisteesta. Tyhjennä kenttä ja tallenna, jos haluat
          poistaa vahvuuden ja tilavuuden.
        </Text>
      )}
      <View style={styles.preview}>
        <Text accessibilityLiveRegion="polite" style={ui.body}>
          Painolla {weight} kg: {amount}
          {volume ? ' · ' + volume : ''}
        </Text>
      </View>
      {warning && (
        <View style={{ gap: spacing.sm }}>
          <Text accessibilityRole="alert" style={styles.warning}>
            Arvo poikkeaa oletuksesta merkittävästi. Tarkista.
            {drug.defaultDose === 'table'
              ? ' Vertailu kattaa taulukon kaikki painot.'
              : ''}
          </Text>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityLabel="Olen tarkistanut arvon"
            accessibilityState={{ checked: confirmed }}
            onPress={() => setConfirmed(!confirmed)}
            style={styles.confirm}
          >
            <Icon name={confirmed ? 'check' : 'square'} color="#704600" />
            <Text style={[ui.body, { flex: 1 }]}>Olen tarkistanut arvon</Text>
          </Pressable>
        </View>
      )}
      <Button
        primary
        label="Tallenna"
        disabled={
          badStrength ||
          (!dose && !(table && (strength || settings.strengths?.[drug.id]))) ||
          busy ||
          (warning && !confirmed)
        }
        onPress={async () => {
          if (await save(drug.id, dose, strength)) close();
        }}
      />
      <Button
        label="Palauta oletus"
        disabled={busy || !settings.overrides[drug.id]}
        onPress={async () => {
          if (await reset(drug.id)) close();
        }}
      />
      <Text style={styles.note}>
        Muutos päivittää kaikki painokortit. Asetukset tallennetaan vain tälle
        laitteelle ja selaimelle.
      </Text>
    </>
  );
}
function MedicineMenu({
  open,
  modified,
}: {
  modified: number;
  open: (page: 'own' | 'preset') => void;
}) {
  const { settings } = useSettings();
  const [expanded, setExpanded] = useState(true);
  const [help, setHelp] = useState(false);
  const n = settings.personal?.length ?? 0;
  return (
    <>
      <View style={styles.bar}>
        <Text
          accessibilityRole="header"
          style={[ui.heading, { fontSize: 30, flex: 1 }]}
        >
          Asetukset
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tietoa asetuksista"
          accessibilityState={{ expanded: help }}
          style={styles.circle}
          onPress={() => setHelp(!help)}
        >
          <CircleHelp color="#136489" size={23} />
        </Pressable>
      </View>
      {help && (
        <Text style={styles.description}>
          Omat lääkkeet ja muutokset valmiiden lääkkeiden annoksiin ja
          vahvuuksiin näkyvät tämän laitteen kaikilla painokorteilla.
        </Text>
      )}
      <View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Lääkkeet"
          accessibilityState={{ expanded }}
          style={[styles.bar, { minHeight: 50 }]}
          onPress={() => setExpanded(!expanded)}
        >
          <Text style={[ui.title, { fontSize: 21, flex: 1 }]}>Lääkkeet</Text>
          {expanded ? (
            <ChevronDown size={20} color={colors.textSecondary} />
          ) : (
            <Icon name="next" size={20} />
          )}
        </Pressable>
        {expanded &&
          (
            [
              {
                page: 'own',
                title: 'Omat lääkkeet',
                description:
                  'Lisää lääke tai muokkaa sen vahvuutta ja annosta.',
                summary: n === 1 ? '1 oma lääke' : n + ' omaa lääkettä',
              },
              {
                page: 'preset',
                title: 'Valmiit lääkkeet',
                description:
                  'Muuta painokohtaista annosta tai palauta oletusannos.',
                summary: drugs.length + ' lääkettä',
              },
            ] as const
          ).map((item) => (
            <Pressable
              key={item.page}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              accessibilityHint={item.description + ' ' + item.summary}
              onPress={() => open(item.page)}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && { backgroundColor: colors.supportingSurface },
              ]}
            >
              <View style={styles.symbol}>
                <SlidersHorizontal size={23} color="#12668a" />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.name}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>
                <View style={[ui.row, { marginTop: 4 }]}>
                  <Text style={ui.small}>{item.summary}</Text>
                  {item.page === 'preset' && modified > 0 && (
                    <Text style={{ color: '#805200', fontSize: 13 }}>
                      ● {modified} muokattu
                    </Text>
                  )}
                </View>
              </View>
              <Icon name="next" size={19} color={colors.textSecondary} />
            </Pressable>
          ))}
      </View>
      <Text style={[ui.heading, { fontSize: 21, marginTop: 20 }]}>
        Tietoa ja ohjeet
      </Text>
      <GuideLinks />
    </>
  );
}
export default function SettingsScreen() {
  const onDockScroll = useDockScroll();
  const dockPadding = useDockPadding();
  const { settings, ready, busy, reset } = useSettings();
  const [editing, setEditing] = useState<Drug>();
  const [page, setPage] = useState<'menu' | 'own' | 'preset'>('menu');
  const [modifiedOnly, setModifiedOnly] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [personal, setPersonal] = useState<PersonalDrug | 'new'>();
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState('');
  const count = Object.keys(settings.overrides).length;
  const changed = drugs.filter(
    (d) => settings.overrides[d.id] || settings.strengths?.[d.id],
  );
  function back() {
    Keyboard.dismiss();
    if (personal) setPersonal(undefined);
    else if (editing) setEditing(undefined);
    else {
      setPage('menu');
      setModifiedOnly(false);
      setNotice('');
    }
  }
  const title = personal
    ? personal === 'new'
      ? 'Lisää oma lääke'
      : 'Muokkaa omaa lääkettä'
    : (editing?.name ??
      (page === 'own' ? 'Omat lääkkeet' : 'Valmiit lääkkeet'));
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [page, personal, editing]);
  return (
    <SwipeScreen
      path="/settings"
      disabled={busy || confirmReset}
      onSwipeBack={page === 'menu' ? undefined : back}
    >
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            ref={scroll}
            onScroll={onDockScroll}
            scrollEventThrottle={16}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={[
              ui.page,
              { padding: spacing.md, gap: spacing.md },
              dockPadding,
            ]}
          >
            <SettingsNotice />
            {page !== 'menu' && (
              <View style={styles.bar}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    personal
                      ? 'Takaisin omiin lääkkeisiin'
                      : editing
                        ? 'Takaisin valmiisiin lääkkeisiin'
                        : 'Takaisin asetuksiin'
                  }
                  style={styles.circle}
                  disabled={busy}
                  onPress={back}
                >
                  <Icon name="previous" />
                </Pressable>
                <Text
                  accessibilityRole="header"
                  style={[ui.heading, { flex: 1, fontSize: 23 }]}
                >
                  {title}
                </Text>
              </View>
            )}
            {!ready ? (
              <Text style={ui.body}>Ladataan asetuksia…</Text>
            ) : personal ? (
              <PersonalEditor
                initial={personal === 'new' ? undefined : personal}
                close={back}
              />
            ) : editing ? (
              <Editor key={editing.id} drug={editing} close={back} />
            ) : (
              <>
                {page === 'menu' ? (
                  <MedicineMenu modified={changed.length} open={setPage} />
                ) : page === 'own' ? (
                  <>
                    <Text style={styles.description}>
                      Lisää oma lääke kaikille painokorteille. Napauta lääkkeen
                      nimeä, kun haluat muokata sitä tai poistaa sen.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Lisää oma lääke"
                      style={styles.add}
                      onPress={() => setPersonal('new')}
                    >
                      <Icon name="plus" color="white" size={18} />
                      <Text style={{ fontWeight: '700', color: 'white' }}>
                        Lisää oma lääke
                      </Text>
                    </Pressable>
                    {!settings.personal?.length ? (
                      <Text style={ui.small}>
                        Et ole vielä lisännyt omia lääkkeitä.
                      </Text>
                    ) : (
                      <View>
                        {(settings.personal ?? []).map((d) => (
                          <Pressable
                            accessibilityRole="button"
                            key={d.id}
                            onPress={() => setPersonal(d)}
                            style={styles.listRow}
                          >
                            <View style={{ flex: 1 }}>
                              <Text style={styles.name}>{d.name}</Text>
                              <Text style={styles.note}>
                                {String(d.strength).replace('.', ',')}{' '}
                                {d.strengthUnit}
                                /ml · {String(d.dosePerKg).replace(
                                  '.',
                                  ',',
                                )}{' '}
                                {d.doseUnit}/kg
                              </Text>
                            </View>
                            <Icon name="pencil" size={18} />
                          </Pressable>
                        ))}
                      </View>
                    )}
                  </>
                ) : (
                  <>
                    <Text style={styles.description}>
                      Valitse lääke, jonka annosta tai vahvuutta haluat muuttaa.
                      Voit palauttaa oletusannoksen myös yhdelle lääkkeelle
                      kerrallaan.
                    </Text>
                    {!!notice && (
                      <Text
                        accessibilityLiveRegion="polite"
                        style={styles.note}
                      >
                        {notice}
                      </Text>
                    )}
                    <View style={ui.row}>
                      {[false, true].map((value) => (
                        <Pressable
                          key={String(value)}
                          accessibilityRole="button"
                          accessibilityState={{
                            selected: modifiedOnly === value,
                          }}
                          onPress={() => setModifiedOnly(value)}
                          style={[
                            styles.chip,
                            modifiedOnly === value && {
                              backgroundColor: '#dceef6',
                            },
                          ]}
                        >
                          <Text
                            style={[
                              ui.buttonText,
                              modifiedOnly !== value && {
                                color: colors.textSecondary,
                              },
                            ]}
                          >
                            {value
                              ? 'Muokatut (' + changed.length + ')'
                              : 'Kaikki (' + drugs.length + ')'}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                    {modifiedOnly && !changed.length && (
                      <Text style={ui.small}>Ei muokattuja lääkkeitä.</Text>
                    )}
                    <View>
                      {(modifiedOnly ? changed : drugs).map((drug) => {
                        const override = settings.overrides[drug.id];
                        return (
                          <Pressable
                            key={drug.id}
                            accessibilityRole="button"
                            accessibilityLabel={`Muokkaa: ${drug.name}`}
                            onPress={() => {
                              setNotice('');
                              setEditing(drug);
                            }}
                            style={({ pressed }) => [
                              styles.listRow,
                              pressed && {
                                backgroundColor: colors.supportingSurface,
                              },
                            ]}
                          >
                            <View style={{ flex: 1, gap: spacing.xs }}>
                              <Text style={styles.name}>{drug.name}</Text>
                              <Text style={styles.description}>
                                {override
                                  ? doseLabel(override, drug.unit)
                                  : drug.defaultDose === 'table'
                                    ? 'Painokohtainen taulukko'
                                    : doseLabel(drug.defaultDose, drug.unit)}
                              </Text>
                              {settings.strengths?.[drug.id] && (
                                <Text style={styles.note}>
                                  {settings.strengths[drug.id]} {drug.unit}/ml
                                </Text>
                              )}
                              {!!override && (
                                <>
                                  <ModifiedBadge />
                                  <Text style={styles.note}>
                                    Oletus:{' '}
                                    {drug.defaultDose === 'table'
                                      ? 'painokohtainen taulukko'
                                      : doseLabel(drug.defaultDose, drug.unit)}
                                  </Text>
                                </>
                              )}
                            </View>
                            <Icon name="pencil" size={20} />
                          </Pressable>
                        );
                      })}
                    </View>
                    {!!count && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Palauta valmiiden lääkkeiden oletusannokset"
                        disabled={busy}
                        onPress={() => setConfirmReset(true)}
                        style={[styles.bar, { minHeight: 44 }]}
                      >
                        <RotateCcw size={18} color="#136489" />
                        <Text style={[ui.buttonText, { flex: 1 }]}>
                          Palauta kaikki oletusannokset
                        </Text>
                      </Pressable>
                    )}
                  </>
                )}
                <Disclaimer />
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
        <Modal
          visible={confirmReset}
          transparent
          animationType="fade"
          onRequestClose={() => {
            if (!busy) setConfirmReset(false);
          }}
        >
          <View style={styles.overlay}>
            <View accessibilityViewIsModal style={styles.dialog}>
              <Text accessibilityRole="header" style={ui.title}>
                Palautetaanko valmiiden lääkkeiden annokset?
              </Text>
              <Text style={ui.body}>
                {count} lääkkeen muutos poistetaan. Alkuperäiset annokset
                palautuvat. Vahvuudet, omat lääkkeet, muistiinpanot ja
                tallennetut kortit säilyvät.
              </Text>
              <Button
                primary
                label="Palauta oletukset"
                disabled={busy}
                onPress={async () => {
                  const ok = await reset();
                  setConfirmReset(false);
                  if (ok) {
                    setModifiedOnly(false);
                    setNotice('Oletusannokset palautettu.');
                  }
                }}
              />
              <Button
                label="Peruuta"
                disabled={busy}
                onPress={() => setConfirmReset(false)}
              />
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SwipeScreen>
  );
}
const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#FFF0CA',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  badgeText: { color: '#704600', fontSize: 11, fontWeight: '700' },
  note: { fontSize: 13, lineHeight: 20, color: '#505B64' },
  warning: {
    color: '#704600',
    backgroundColor: '#FFF0CA',
    padding: spacing.md,
    borderRadius: radii.md,
    fontSize: 14,
    lineHeight: 22,
  },
  fieldRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  preview: {
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.supportingSurface,
  },
  confirm: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  symbol: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#d9eef8',
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 19,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  name: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  description: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 24,
  },
  add: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#12668a',
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 24,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 14,
    minHeight: 64,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: spacing.md,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
});
