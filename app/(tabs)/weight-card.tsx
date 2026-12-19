import { SwipeScreen } from '@/src/ui/SwipeScreen';
import { useDockScroll, useDockPadding } from '@/src/ui/useDockScroll';
import { useCallback, useRef, useState } from 'react';
import { Icon } from '@/src/ui/Icon';
import { Button, ui } from '@/src/ui/primitives';
import { useSettings } from '@/src/settings/context';
import { personalValues } from '@/src/settings/personal';
import { drugs, resolveDrug, presetVolume } from '@/src/settings/model';
import { SettingsNotice } from '@/src/settings/SettingsScreen';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import {
  Modal,
  useWindowDimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { weightAgeLabel } from '@/src/data/weightAges';
import { MedicationValue, weightCards } from '@/src/data/weightCards';
import { colors, radii } from '@/src/theme/tokens';

type DataRowProps = {
  compact?: boolean;
  inverted?: boolean;
  label: string;
  unit?: string;
  value: string;
};

function DataRow({ compact, inverted, label, unit, value }: DataRowProps) {
  return (
    <View
      style={[
        styles.dataRow,
        compact && styles.compactDataRow,
        inverted && styles.invertedDataRow,
      ]}
    >
      <Text style={[styles.dataLabel, inverted && styles.invertedText]}>
        {label}
      </Text>
      <Text style={[styles.dataValue, inverted && styles.invertedText]}>
        {value}
        {unit ? <Text style={styles.dataUnit}> {unit}</Text> : null}
      </Text>
    </View>
  );
}

const quantity = (text: string) =>
  text.replace(/[-–]/g, '–').replace(/ (mg|µg|ml)$/, '\u00a0$1');
function MedicationRow({
  item,
  onShowDefault,
  strength,
  volume,
  anaesthesia = false,
}: {
  item: MedicationValue & { modified?: boolean; defaultValue?: string };
  strength?: string;
  volume?: string;
  anaesthesia?: boolean;
  onShowDefault?: () => void;
}) {
  const Row = item.modified ? Pressable : View;
  return (
    <Row
      {...(item.modified
        ? {
            accessibilityRole: 'button' as const,
            accessibilityLabel: `${item.name}, ${item.value}. ${strength && volume ? strength + ', ' + volume + '. ' : ''}Muokattu annos. Näytä oletusannos.`,
            onPress: onShowDefault,
          }
        : {})}
      style={[styles.medicationRow, anaesthesia && { minHeight: 60, gap: 8 }]}
    >
      {item.modified && (
        <View pointerEvents="none" style={{ position: 'absolute', left: -9 }}>
          <Icon name="pencil" size={10} color="#704600" />
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text
          style={[
            styles.medicationLabel,
            anaesthesia && { fontSize: 15, fontWeight: '600' },
          ]}
        >
          {item.name}
        </Text>
        {!!strength && (
          <Text style={{ fontSize: 13, color: colors.textSecondary }}>
            {strength}
          </Text>
        )}
      </View>
      <View style={{ alignItems: 'flex-end', maxWidth: '56%', gap: 2 }}>
        <Text
          style={[
            styles.medicationValue,
            anaesthesia && { fontSize: 17, fontWeight: '800' },
          ]}
        >
          {anaesthesia ? quantity(item.value) : item.value}
        </Text>
        {!!volume && (
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: '#106589',
              textAlign: 'right',
            }}
          >
            {quantity(volume)}
          </Text>
        )}
      </View>
    </Row>
  );
}

export default function WeightCardScreen() {
  const onDockScroll = useDockScroll();
  const dockPadding = useDockPadding();
  const { width, fontScale } = useWindowDimensions();
  const page = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef([0, 0]);
  const narrow = width < 370;
  const { settings, ready } = useSettings();
  const [detail, setDetail] = useState<{
    name: string;
    value: string;
    defaultValue: string;
  }>();
  const params = useLocalSearchParams<{ weight?: string }>();
  const requestedWeight = Math.round(Number(params.weight));
  const card = weightCards[requestedWeight];
  useFocusEffect(
    useCallback(() => {
      page.current?.scrollTo({ y: 0, animated: false });
      setDetail(undefined);
    }, [setDetail]),
  );

  if (!card) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <View style={styles.missingContainer}>
          <Text style={styles.missingWeight}>{requestedWeight || 3} kg</Text>
          <Text style={styles.missingTitle}>Lähdetiedot puuttuvat</Text>
          <Text style={styles.missingText}>
            Painotaulukossa on tiedot painoille 3–30 kg. Valitse paino tältä
            väliltä.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate('/')}
            style={styles.missingButton}
          >
            <Text style={styles.missingButtonText}>Palaa painon valintaan</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!ready)
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <Text style={{ padding: 24 }}>Ladataan annosasetuksia…</Text>
      </SafeAreaView>
    );
  const medicines = drugs.map((drug) => {
    const row = resolveDrug(drug, card.weight, settings.overrides);
    const strength = settings.strengths?.[drug.id];
    return {
      ...row,
      strength: strength ? strength + ' ' + drug.unit + '/ml' : undefined,
      volume: presetVolume(row.value, drug, strength),
    };
  });
  return (
    <SwipeScreen path="/weight-card" disabled={!!detail}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScrollView
          onScroll={onDockScroll}
          scrollEventThrottle={16}
          ref={page}
          contentContainerStyle={[styles.container, dockPadding]}
          showsVerticalScrollIndicator={false}
        >
          <SettingsNotice />
          <View style={styles.heroRow}>
            <Pressable
              accessibilityLabel="Palaa painon valintaan"
              accessibilityRole="button"
              onPress={() => router.navigate('/')}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.backButtonPressed,
              ]}
            >
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>
            <View style={styles.hero}>
              <Text accessibilityRole="header" style={styles.weightValue}>
                {card.weight}
                <Text style={styles.weightUnit}> kg</Text>
              </Text>
              <Text
                accessibilityLabel={`Painoa vastaava ikäarvio: ${weightAgeLabel(card.weight)}`}
                style={{
                  fontSize: 14,
                  lineHeight: 16,
                  color: '#454B52',
                  textAlign: 'center',
                }}
              >
                {weightAgeLabel(card.weight)}
              </Text>
            </View>
            <View style={styles.heroSpacer} />
          </View>

          <View style={styles.quickFacts}>
            <View style={styles.quickFact}>
              <Text style={styles.quickLabel}>SYKE</Text>
              <Text style={styles.quickValue}>{card.heartRate}</Text>
              <Text style={styles.quickUnit}>/min</Text>
            </View>
            <View style={styles.quickDivider} />
            <View style={styles.quickFact}>
              <Text style={styles.quickLabel}>RR SYS</Text>
              <Text style={styles.quickValue}>
                {card.systolicBloodPressure}
              </Text>
              <Text style={styles.quickUnit}>mmHg</Text>
            </View>
            <View style={styles.quickDivider} />
            <View style={styles.quickFact}>
              <Text style={styles.quickLabel}>VERIVOLYYMI</Text>
              <Text style={styles.quickValue}>{card.bloodVolume}</Text>
              <Text style={styles.quickUnit}>ml</Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 6 }}>
            {['Anestesialääkkeet', 'Elvytyslääkkeet'].map((label, i) => (
              <Pressable
                accessibilityRole="button"
                key={label}
                onPress={() =>
                  page.current?.scrollTo({
                    y: offsets.current[i],
                    animated: true,
                  })
                }
                style={{
                  flex: 1,
                  minHeight: 48,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 4,
                }}
              >
                <Icon
                  name={i ? 'activity' : 'pill'}
                  size={18}
                  color={i ? '#ae2b21' : '#106589'}
                />
                <Text
                  style={{
                    flexShrink: 1,
                    fontSize: 14,
                    fontWeight: '700',
                    textAlign: 'center',
                    color: i ? '#ae2b21' : '#106589',
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
          <View
            style={[
              styles.grid,
              width / fontScale < 365 && { flexDirection: 'column' },
            ]}
          >
            <View style={width / fontScale < 365 ? undefined : styles.column}>
              <View style={[styles.sectionCard, styles.clinicalCard]}>
                <View style={[styles.sectionHeadingRow, narrow && { gap: 4 }]}>
                  <View
                    style={[
                      styles.sectionIcon,
                      narrow && styles.smallSectionIcon,
                    ]}
                  >
                    <Text style={styles.sectionIconText}>A</Text>
                  </View>
                  <View style={styles.headingCopy}>
                    <Text style={styles.sectionEyebrow}>VÄLINEET</Text>
                    <Text style={styles.sectionTitle}>Ilmatie</Text>
                  </View>
                </View>
                <DataRow
                  compact
                  label="Laryngoskooppi"
                  value={card.laryngoscopeBlade}
                />
                <DataRow
                  compact
                  label="Intubaatioputki"
                  unit="mm"
                  value={card.endotrachealTube}
                />
              </View>
            </View>
            <View style={width / fontScale < 365 ? undefined : styles.column}>
              <View style={[styles.sectionCard, styles.clinicalCard]}>
                <View style={[styles.sectionHeadingRow, narrow && { gap: 4 }]}>
                  <View
                    style={[
                      styles.sectionIcon,
                      styles.ventilationIcon,
                      narrow && styles.smallSectionIcon,
                    ]}
                  >
                    <Text style={styles.sectionIconText}>V</Text>
                  </View>
                  <View style={styles.headingCopy}>
                    <Text style={styles.sectionEyebrow}>HENGITYS</Text>
                    <Text style={styles.sectionTitle}>Ventilaatio</Text>
                  </View>
                </View>
                <DataRow
                  compact
                  label="Hengitystaajuus"
                  unit="/min"
                  value={card.respiratoryRate}
                />
                <DataRow
                  compact
                  label="Kertahengitystilavuus"
                  unit="ml"
                  value={card.tidalVolume}
                />
              </View>
            </View>
          </View>
          <View
            onLayout={(e) => {
              offsets.current[0] = e.nativeEvent.layout.y;
            }}
            style={[styles.sectionCard, styles.placeholderCard]}
          >
            <View style={[styles.sectionHeadingRow, narrow && { gap: 4 }]}>
              <Icon name="pill" size={22} />
              <View style={styles.headingCopy}>
                <Text style={styles.sectionTitle}>Anestesialääkitys</Text>
              </View>
            </View>
            {medicines.map((item) => (
              <MedicationRow
                key={item.id}
                anaesthesia
                strength={item.strength}
                volume={item.volume}
                item={item}
                onShowDefault={() => setDetail(item)}
              />
            ))}
            {settings.personal?.map((d) => {
              const result = personalValues(d, card.weight);
              return (
                <MedicationRow
                  key={d.id}
                  anaesthesia
                  item={{ name: d.name, value: result.value }}
                  strength={
                    String(d.strength).replace('.', ',') +
                    ' ' +
                    d.strengthUnit +
                    '/ml'
                  }
                  volume={result.volume}
                />
              );
            })}
          </View>
          <View
            onLayout={(e) => {
              offsets.current[1] = e.nativeEvent.layout.y;
            }}
            style={[styles.sectionCard, styles.placeholderCard]}
          >
            <View style={[styles.sectionHeadingRow, narrow && { gap: 4 }]}>
              <View
                style={[
                  styles.emergencyIcon,
                  narrow && styles.smallSectionIcon,
                ]}
              >
                <Icon name="activity" size={20} color={colors.critical} />
              </View>
              <View style={styles.headingCopy}>
                <Text style={styles.emergencyTitle}>Elvytyslääkitys</Text>
              </View>
            </View>
            {card.emergencyValues.map((item) => (
              <MedicationRow item={item} key={item.name} />
            ))}
          </View>

          <Text style={styles.prototypeText}>
            PORTFOLIOPROTOTYYPPI · EI KLIINISEEN KÄYTTÖÖN
          </Text>
        </ScrollView>
        <Modal
          visible={!!detail}
          transparent
          animationType="fade"
          onRequestClose={() => setDetail(undefined)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.45)',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <View
              accessibilityViewIsModal
              style={[
                ui.panel,
                { width: '100%', maxWidth: 440, alignSelf: 'center' },
              ]}
            >
              <Text accessibilityRole="header" style={ui.title}>
                {detail?.name}
              </Text>
              <Text style={ui.body}>Muokattu annos: {detail?.value}</Text>
              <Text style={ui.body}>Oletus: {detail?.defaultValue}</Text>
              <Button label="Sulje" onPress={() => setDetail(undefined)} />
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </SwipeScreen>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.canvas, flex: 1 },
  container: { gap: 12, padding: 16 },
  heroRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  backButtonPressed: { backgroundColor: colors.supportingSurface },
  backIcon: {
    color: colors.interactivePressed,
    fontSize: 32,
    lineHeight: 34,
    marginTop: -2,
  },
  hero: { alignItems: 'center' },
  heroSpacer: { width: 42 },
  weightValue: {
    color: colors.textPrimary,
    fontSize: 56,
    fontWeight: '800',
    letterSpacing: -3,
    lineHeight: 60,
  },
  weightUnit: { fontSize: 16, fontWeight: '800', letterSpacing: 0 },
  eyebrow: {
    color: colors.interactivePressed,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  quickFacts: {
    backgroundColor: colors.supportingSurface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  quickFact: { alignItems: 'center', flex: 1, gap: 1 },
  quickDivider: { backgroundColor: colors.border, width: 1 },
  quickLabel: {
    color: colors.interactivePressed,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  quickValue: { color: colors.textPrimary, fontSize: 18, fontWeight: '900' },
  quickUnit: { color: colors.textSecondary, fontSize: 10, fontWeight: '700' },
  grid: { flexDirection: 'row', gap: 10 },
  column: { flex: 1, minWidth: 0, gap: 10 },
  sectionCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 12,
  },
  clinicalCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  placeholderCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },

  sectionHeadingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
    marginBottom: 8,
  },
  headingCopy: { flex: 1, minWidth: 0 },
  smallSectionIcon: { width: 22, height: 30, borderRadius: 8 },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: colors.interactive,
    borderRadius: 12,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  ventilationIcon: { backgroundColor: colors.interactivePressed },
  sectionIconText: { color: colors.surface, fontSize: 14, fontWeight: '900' },
  sectionEyebrow: {
    color: colors.interactivePressed,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  sectionTitle: { color: colors.textPrimary, fontSize: 17, fontWeight: '900' },
  emergencyIcon: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },

  emergencyTitle: { color: '#ae2b21', fontSize: 17, fontWeight: '900' },
  dataRow: {
    alignItems: 'flex-start',
    borderBottomColor: '#E6EBED',
    borderBottomWidth: 1,
    gap: 4,
    paddingTop: 11,
    paddingBottom: 8,
    paddingHorizontal: 4,
  },
  compactDataRow: { minHeight: 48 },
  invertedDataRow: { backgroundColor: 'rgba(255,255,255,0.13)' },
  dataLabel: {
    color: colors.textPrimary,
    fontSize: 10,
    fontWeight: '600',
  },
  dataValue: { color: colors.textPrimary, fontSize: 15, fontWeight: '900' },
  dataUnit: { color: colors.textSecondary, fontSize: 9, fontWeight: '700' },
  invertedText: { color: colors.surface },
  medicationRow: {
    alignItems: 'center',
    borderBottomColor: '#E6EBED',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },

  medicationLabel: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  medicationValue: {
    color: colors.textPrimary,
    fontSize: 15,

    textAlign: 'right',
    fontWeight: '900',
    marginLeft: 4,
  },

  prototypeText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  missingContainer: {
    alignItems: 'center',
    flex: 1,
    gap: 14,
    justifyContent: 'center',
    padding: 28,
  },
  missingWeight: {
    color: colors.interactivePressed,
    fontSize: 20,
    fontWeight: '900',
  },
  missingTitle: { color: colors.textPrimary, fontSize: 26, fontWeight: '900' },
  missingText: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  missingButton: {
    backgroundColor: colors.interactive,
    borderRadius: radii.pill,
    marginTop: 10,
    paddingHorizontal: 22,
    paddingVertical: 15,
  },
  missingButtonText: { color: colors.surface, fontSize: 15, fontWeight: '800' },
});
