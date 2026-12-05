export type MassUnit = 'mg' | 'µg';
export type PersonalDrug = {
  id: string;
  name: string;
  strength: number;
  strengthUnit: MassUnit;
  dosePerKg: number;
  doseUnit: MassUnit;
};

const unit = (v: unknown) => v === 'mg' || v === 'µg';
const positive = (v: unknown): v is number =>
  typeof v === 'number' &&
  Number.isFinite(v) &&
  v > 0 &&
  v <= 1e12 &&
  v >= 1e-12;

export function parsePersonalNumber(text: string) {
  const n = Number(text.trim().replace(',', '.'));
  return /^\d+(?:[.,]\d+)?$/.test(text.trim()) && positive(n) ? n : NaN;
}
export function validPersonal(d: PersonalDrug) {
  return (
    !!d &&
    typeof d.id === 'string' &&
    /^own-[\w-]+$/.test(d.id) &&
    typeof d.name === 'string' &&
    !!d.name.trim() &&
    d.name.length <= 80 &&
    unit(d.doseUnit) &&
    unit(d.strengthUnit) &&
    positive(d.dosePerKg) &&
    positive(d.strength)
  );
}
export function weightDose(weight: number, perKg: number, minimum = 0) {
  return Math.max(minimum, weight * perKg);
}
const fmt = new Intl.NumberFormat('fi-FI', {
  useGrouping: false,
  maximumSignificantDigits: 6,
});
export function personalValues(d: PersonalDrug, weight: number) {
  const mass = weightDose(weight, d.dosePerKg);
  const factor =
    d.doseUnit === d.strengthUnit ? 1 : d.doseUnit === 'mg' ? 1000 : 0.001;
  return {
    value: fmt.format(mass) + ' ' + d.doseUnit,
    volume: fmt.format((mass * factor) / d.strength) + ' ml',
  };
}
