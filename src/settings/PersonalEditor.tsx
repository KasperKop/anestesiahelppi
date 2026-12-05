import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button, ui } from '../ui/primitives';
import { useSettings } from './context';
import { drugs } from './model';
import {
  MassUnit,
  PersonalDrug,
  parsePersonalNumber,
  personalValues,
  validPersonal,
} from './personal';

export function PersonalEditor({
  initial,
  close,
}: {
  initial?: PersonalDrug;
  close: () => void;
}) {
  const { weight, settings, busy, savePersonal, removePersonal } =
    useSettings();
  const [id] = useState(
    () =>
      initial?.id ??
      'own-' +
        Date.now().toString(36) +
        '-' +
        Math.random().toString(36).slice(2),
  );
  const [name, setName] = useState(initial?.name ?? '');
  const [strength, setStrength] = useState(
    String(initial?.strength ?? '').replace('.', ','),
  );
  const [dose, setDose] = useState(
    String(initial?.dosePerKg ?? '').replace('.', ','),
  );
  const [su, setSU] = useState<MassUnit>(initial?.strengthUnit ?? 'mg');
  const [du, setDU] = useState<MassUnit>(initial?.doseUnit ?? 'mg');
  const [confirm, setConfirm] = useState(false);
  const d = {
    id,
    name: name.trim(),
    strength: parsePersonalNumber(strength),
    strengthUnit: su,
    dosePerKg: parsePersonalNumber(dose),
    doseUnit: du,
  };
  const duplicate = [...drugs, ...(settings.personal ?? [])].some(
    (x) => x.id !== id && x.name.trim().toLowerCase() === d.name.toLowerCase(),
  );
  const ok = validPersonal(d) && !duplicate;
  const preview = ok ? personalValues(d, weight) : null;
  const field = (
    label: string,
    value: string,
    set: (s: string) => void,
    numeric = false,
  ) => (
    <View style={{ gap: 4 }}>
      <Text style={ui.body}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        editable={!busy}
        maxLength={numeric ? 20 : 80}
        inputMode={numeric ? 'decimal' : 'text'}
        value={value}
        onChangeText={set}
        style={ui.input}
      />
      {numeric && !!value && !Number.isFinite(parsePersonalNumber(value)) && (
        <Text accessibilityRole="alert">
          Anna kelvollinen nollaa suurempi luku.
        </Text>
      )}
    </View>
  );
  const units = (
    value: MassUnit,
    set: (u: MassUnit) => void,
    denom: string,
  ) => (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {(['mg', 'µg'] as const).map((u) => (
        <Button
          key={u}
          label={u + '/' + denom}
          primary={value === u}
          icon={value === u ? 'check' : undefined}
          disabled={busy}
          onPress={() => set(u)}
        />
      ))}
    </View>
  );
  return (
    <>
      <Button label="Takaisin asetuksiin" onPress={close} disabled={busy} />
      <Text accessibilityRole="header" style={ui.heading}>
        {initial ? 'Muokkaa omaa lääkettä' : 'Lisää oma lääke'}
      </Text>
      {field('Lääkkeen nimi', name, setName)}
      {duplicate && (
        <Text accessibilityRole="alert">
          Nimi on jo käytössä. Käytä erottuvaa nimeä.
        </Text>
      )}
      {field('Vahvuus (' + su + '/ml)', strength, setStrength, true)}
      {units(su, setSU, 'ml')}
      {field('Annos painokiloa kohti (' + du + '/kg)', dose, setDose, true)}
      {units(du, setDU, 'kg')}
      <View style={ui.panel}>
        <Text style={ui.title}>Esikatselu · {weight} kg</Text>
        <Text accessibilityLiveRegion="polite" style={ui.body}>
          {preview
            ? preview.value + ' · ' + preview.volume
            : 'Täytä nimi, vahvuus ja annos nähdäksesi tuloksen.'}
        </Text>
      </View>
      <Button
        label="Tallenna lääke"
        primary
        disabled={!ok || busy}
        onPress={async () => {
          if (ok && (await savePersonal(d))) close();
        }}
      />
      {initial &&
        (!confirm ? (
          <Button
            label="Poista lääke"
            disabled={busy}
            onPress={() => setConfirm(true)}
          />
        ) : (
          <View style={ui.panel}>
            <Text style={ui.body}>
              Poistetaanko {initial.name} kaikilta painokorteilta?
            </Text>
            <Button
              label="Vahvista poisto"
              disabled={busy}
              onPress={async () => {
                if (await removePersonal(id)) close();
              }}
            />
            <Button label="Peruuta" onPress={() => setConfirm(false)} />
          </View>
        ))}
    </>
  );
}
