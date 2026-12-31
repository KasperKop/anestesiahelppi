import { fireEvent, render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { GuideProvider } from '../src/guide/Guide';
import Storage from '../src/guide/storage';
jest.mock('../src/guide/storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));
const app = (
  <GuideProvider>
    <Text>Sisältö</Text>
  </GuideProvider>
);
test('terms are readable before acceptance and the current acceptance survives reopening', async () => {
  const v = await render(app);
  expect(v.queryByText('Sisältö')).toBeNull();
  expect(v.getByText('Hyväksy ja aloita')).toBeDisabled();
  await fireEvent.press(v.getByText('Käyttöehdot'));
  expect(v.getByText('Käytön rajat')).toBeOnTheScreen();
  await fireEvent.press(v.getByText('Palaa'));
  await fireEvent.press(v.getByRole('checkbox'));
  await fireEvent.press(v.getByText('Hyväksy ja aloita'));
  await fireEvent.press(v.getByText('Siirry suoraan sovellukseen'));
  expect(v.getByText('Sisältö')).toBeOnTheScreen();
  const value = jest.mocked(Storage.setItem).mock.calls[0][1];
  if (typeof value !== 'string')
    throw new Error('Expected serialized acceptance');
  expect(JSON.parse(value)).toEqual({
    version: 1,
    acceptedAt: expect.any(String),
  });
  await v.unmount();
  jest.mocked(Storage.getItem).mockResolvedValueOnce(value);
  const reopened = await render(app);
  expect(reopened.getByText('Sisältö')).toBeOnTheScreen();
});
test.each(['invalid', '{"version":0,"acceptedAt":"2025-01-01"}'])(
  'invalid or outdated acceptance %s and unavailable storage',
  async (value) => {
    jest.mocked(Storage.getItem).mockResolvedValueOnce(value);
    jest.mocked(Storage.setItem).mockRejectedValueOnce(new Error());
    const v = await render(app);
    await fireEvent.press(v.getByRole('checkbox'));
    await fireEvent.press(v.getByText('Hyväksy ja aloita'));
    expect(v.getByText(/Tallennus ei onnistunut/)).toBeOnTheScreen();
    await fireEvent.press(v.getByText('Siirry suoraan sovellukseen'));
    expect(v.getByText('Sisältö')).toBeOnTheScreen();
  },
);
