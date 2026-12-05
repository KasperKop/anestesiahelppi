import { useState } from 'react';
import { Icon } from '@/src/ui/Icon';
import { Button, ui } from '@/src/ui/primitives';
import { useSettings } from '@/src/settings/context';
import { personalValues } from '@/src/settings/personal';
import { drugs, resolveDrug } from '@/src/settings/model';
import { SettingsNotice } from '@/src/settings/SettingsScreen';
import { router, useLocalSearchParams } from 'expo-router';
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

function MedicationRow({
  inverted,
  item,
  onShowDefault,
}: {
  inverted?: boolean;
  item: MedicationValue & { modified?: boolean; defaultValue?: string };
  onShowDefault?: () => void;
}) {
  const Row = item.modified ? Pressable : View;
  return (
    <Row
      {...(item.modified
        ? {
            accessibilityRole: 'button' as const,
            accessibilityLabel: `${item.name}, ${item.value}. Muokattu annos. Näytä oletusannos.`,
            onPress: onShowDefault,
            hitSlop: { top: 5, bottom: 5, left: 0, right: 0 },
          }
        : {})}
      style={[styles.medicationRow, inverted && styles.invertedMedicationRow]}
    >
      {item.modified && (
        <View pointerEvents="none" style={{ position: 'absolute', left: -9 }}>
          <Icon name="pencil" size={10} color="#704600" />
        </View>
      )}
      <Text
        numberOfLines={1}
        style={[
          styles.medicationLabel,
          inverted && styles.invertedMedicationText,
        ]}
      >
        {item.name}
      </Text>
      <Text
        numberOfLines={1}
        style={[
          styles.medicationValue,
          inverted && styles.invertedMedicationText,
        ]}
      >
        {item.value}
      </Text>
    </Row>
  );
}

export default function WeightCardScreen() {
  const { width } = useWindowDimensions();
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

  if (!card) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.missingContainer}>
          <Text style={styles.missingWeight}>{requestedWeight || 3} kg</Text>
          <Text style={styles.missingTitle}>Lähdetiedot puuttuvat</Text>
          <Text style={styles.missingText}>
            Painotaulukossa on tiedot painoille 3–30 kg. Valitse paino tältä
            väliltä.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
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
      <SafeAreaView style={styles.safeArea}>
        <Text style={{ padding: 24 }}>Ladataan annosasetuksia…</Text>
      </SafeAreaView>
    );
  const medicines = drugs.map((drug) =>
    resolveDrug(drug, card.weight, settings.overrides),
  );
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <SettingsNotice />
        <View style={styles.heroRow}>
          <Pressable
            accessibilityLabel="Palaa painon valintaan"
            accessibilityRole="button"
            onPress={() => router.back()}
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
            <Text style={styles.quickValue}>{card.systolicBloodPressure}</Text>
            <Text style={styles.quickUnit}>mmHg</Text>
          </View>
          <View style={styles.quickDivider} />
          <View style={styles.quickFact}>
            <Text style={styles.quickLabel}>VERIVOLYYMI</Text>
            <Text style={styles.quickValue}>{card.bloodVolume}</Text>
            <Text style={styles.quickUnit}>ml</Text>
          </View>
        </View>

        <View style={styles.grid}>
          <View style={styles.column}>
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

            <View
              style={[
                styles.sectionCard,
                styles.placeholderCard,
                !!settings.personal?.length && { height: 334 },
              ]}
            >
              <View style={[styles.sectionHeadingRow, narrow && { gap: 4 }]}>
                <View
                  style={[
                    styles.sectionIcon,
                    narrow && styles.smallSectionIcon,
                  ]}
                >
                  <Text style={styles.sectionIconText}>Rx</Text>
                </View>
                <View style={styles.headingCopy}>
                  <Text style={styles.sectionEyebrow}>ANESTESIA</Text>
                  <Text style={styles.sectionTitle}>Lääkitys</Text>
                </View>
              </View>
              {settings.personal?.length ? (
                <ScrollView
                  nestedScrollEnabled
                  style={{ flex: 1 }}
                  accessibilityLabel="Anestesialääkkeiden luettelo"
                  persistentScrollbar
                >
                  {medicines.map((item) => (
                    <MedicationRow
                      key={item.id}
                      item={item}
                      onShowDefault={() => setDetail(item)}
                    />
                  ))}
                  {settings.personal.map((d) => {
                    const result = personalValues(d, card.weight);
                    return (
                      <View
                        key={d.id}
                        style={[
                          styles.medicationRow,
                          { flexWrap: 'wrap', paddingVertical: 5, gap: 3 },
                        ]}
                      >
                        <Text
                          style={[
                            styles.medicationLabel,
                            { flexGrow: 1, flexShrink: 1, flexBasis: 55 },
                          ]}
                        >
                          {d.name}
                        </Text>
                        <View
                          style={{
                            alignItems: 'flex-end',
                            maxWidth: '100%',
                            marginLeft: 'auto',
                          }}
                        >
                          <Text
                            style={[styles.medicationValue, { fontSize: 11 }]}
                          >
                            {result.value}
                          </Text>
                          <Text
                            style={{
                              color: colors.textSecondary,
                              fontSize: 10,
                            }}
                          >
                            {result.volume}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              ) : (
                <>
                  {medicines.map((item) => (
                    <MedicationRow
                      item={item}
                      key={item.name}
                      onShowDefault={() => setDetail(item)}
                    />
                  ))}
                </>
              )}
            </View>
          </View>

          <View style={styles.column}>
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

            <View style={[styles.sectionCard, styles.emergencyCard]}>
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
                  <Text style={styles.emergencyEyebrow}>ELVYTYS</Text>
                  <Text style={styles.emergencyTitle}>Lääkitys</Text>
                </View>
              </View>
              {card.emergencyValues.map((item) => (
                <MedicationRow inverted item={item} key={item.name} />
              ))}
            </View>
          </View>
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
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.canvas, flex: 1 },
  container: { gap: 12, padding: 16, paddingBottom: 22 },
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
    minHeight: 334,
  },
  emergencyCard: {
    backgroundColor: colors.critical,
    borderColor: colors.critical,
    minHeight: 334,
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
  emergencyEyebrow: {
    color: colors.surface,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  emergencyTitle: { color: colors.surface, fontSize: 17, fontWeight: '900' },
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
    minHeight: 34,
    paddingHorizontal: 4,
  },
  invertedMedicationRow: { borderBottomColor: 'rgba(255,255,255,0.2)' },
  medicationLabel: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 9,
    fontWeight: '700',
  },
  medicationValue: {
    color: colors.textPrimary,
    fontSize: 9,
    fontWeight: '900',
    marginLeft: 4,
  },
  invertedMedicationText: { color: colors.surface },
  prototypeText: {
    color: colors.textSecondary,
    fontSize: 8,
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
