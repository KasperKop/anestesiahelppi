import { decodeSettings } from '../src/settings/model';
import {
  personalValues,
  parsePersonalNumber,
  PersonalDrug,
} from '../src/settings/personal';
const drug: PersonalDrug = {
  id: 'own-test',
  name: 'Esimerkki',
  dosePerKg: 0.1,
  doseUnit: 'mg',
  strength: 2,
  strengthUnit: 'mg',
};
it('applies the same mass and volume at all weights regardless of the input unit pair', () => {
  for (let kg = 3; kg <= 30; kg++)
    for (const doseUnit of ['mg', 'µg'] as const)
      for (const strengthUnit of ['mg', 'µg'] as const) {
        const d = {
          ...drug,
          doseUnit,
          strengthUnit,
          dosePerKg: doseUnit === 'mg' ? 0.1 : 100,
          strength: strengthUnit === 'mg' ? 2 : 2000,
        };
        expect(personalValues(d, kg)).toEqual({
          value:
            (doseUnit === 'mg' ? kg / 10 : kg * 100)
              .toString()
              .replace('.', ',') +
            ' ' +
            doseUnit,
          volume: (kg / 20).toString().replace('.', ',') + ' ml',
        });
      }
});
it('validates input and reads personal medicines alongside existing settings', () => {
  expect(parsePersonalNumber('0,05')).toBe(0.05);
  for (const invalid of ['', '0', '-1', '1e3', '1.2,3'])
    expect(parsePersonalNumber(invalid)).toBeNaN();
  const data = { version: 1, overrides: {}, personal: [drug] };
  expect(decodeSettings(JSON.stringify(data))).toEqual(data);
  expect(() =>
    decodeSettings(
      JSON.stringify({ ...data, personal: [{ ...drug, strength: 0 }] }),
    ),
  ).toThrow();
});
