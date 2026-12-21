import {
  formatConcentration,
  calc,
  type Form,
  type Row,
  type Step,
} from './math';
export const initial = (): Form => ({
  type: 'dry',
  name: '',
  amount: '',
  unit: '',
  vol: '',
  take: '',
  plus: '',
  sol: '',
  steps: [],
});
// Property order can differ between a restored card and a new calculation.
export function sameForm(a: Form, b: Form) {
  const sameStep = (x: Step, y: Step) =>
    x.take === y.take && x.plus === y.plus && x.sol === y.sol;
  return (
    a.type === b.type &&
    a.name === b.name &&
    a.amount === b.amount &&
    a.unit === b.unit &&
    a.vol === b.vol &&
    sameStep(a, b) &&
    a.steps.length === b.steps.length &&
    a.steps.every((step, i) => sameStep(step, b.steps[i]))
  );
}
export function evaluate(f: Form) {
  const r = calc(f);
  if (!f.sol.trim()) r.errors.sol = 'Kirjoita liuottimen tai laimentimen nimi.';
  f.steps.forEach((s, i) => {
    if (!s.sol.trim()) r.errors['s' + i + 'sol'] = 'Kirjoita laimentimen nimi.';
  });
  if (f.steps.length > 4) r.errors.steps = 'Enintään viisi vaihetta.';
  if (Object.keys(r.errors).length) r.rows = [];
  return r;
}
export const lines = (rows: Row[]) =>
  rows
    .map(
      (r) =>
        r.summary +
        ' → ' +
        r.volume +
        ', ' +
        formatConcentration(r.concentration).text,
    )
    .join('\n');

export const invalidDilutionMessage =
  'Laskelman tiedot ovat puutteelliset tai virheelliset. Tulosta ei voi näyttää.';

// A single unreadable record must not prevent opening the rest of the stack.
function isStep(value: unknown): value is Step {
  if (!value || typeof value !== 'object') return false;
  const step = value as Partial<Step>;
  return (
    typeof step.take === 'string' &&
    typeof step.plus === 'string' &&
    typeof step.sol === 'string'
  );
}

function isForm(value: unknown): value is Form {
  if (!value || typeof value !== 'object') return false;
  const f = value as Partial<Form>;
  return (
    (f.type === 'dry' || f.type === 'liq') &&
    typeof f.name === 'string' &&
    !!f.name.trim() &&
    typeof f.amount === 'string' &&
    typeof f.vol === 'string' &&
    (f.unit === 'mg' || f.unit === 'µg' || f.unit === 'g') &&
    isStep(value) &&
    Array.isArray(f.steps) &&
    f.steps.length <= 4 &&
    f.steps.every(isStep)
  );
}

// Only the inputs are authoritative, never cached rows or a handwritten copy.
export function savedDilution(input: unknown) {
  if (!input || typeof input !== 'object') return null;
  // Older cards omitted fields not used by the selected calculation mode.
  const form = { take: '', plus: '', vol: '', ...input };
  if (!isForm(form)) return null;
  try {
    const { rows } = evaluate(form);
    if (!rows.length) return null;
    return { form, text: lines(rows) };
  } catch {
    return null;
  }
}
