import { SwipeScreen } from '../src/ui/SwipeScreen';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SettingsProvider } from '../src/settings/context';
import SettingsScreen from '../src/settings/SettingsScreen';
import { emptySettings } from '../src/settings/model';
import { readSettings, writeSettings } from '../src/settings/storage';
jest.mock('../src/ui/SwipeScreen', () => ({
  SwipeScreen: jest.fn(jest.requireActual('../src/ui/SwipeScreen').SwipeScreen),
}));
jest.mock('../src/settings/storage', () => ({
  readSettings: jest.fn(),
  writeSettings: jest.fn(),
}));
const read = jest.mocked(readSettings);
const write = jest.mocked(writeSettings);
function App() {
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 34 },
      }}
    >
      <SettingsProvider>
        <SettingsScreen />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
beforeEach(() => {
  read.mockReset().mockResolvedValue(emptySettings());
  write.mockReset().mockResolvedValue();
});
it('saves, reloads and restores a custom dose', async () => {
  const view = await render(<App />);
  await fireEvent.press(await screen.findByLabelText('Valmiit lääkkeet'));
  await fireEvent.press(await screen.findByLabelText('Muokkaa: Fentanyyli'));
  await fireEvent.changeText(
    screen.getByLabelText('Annos painokiloa kohti'),
    '0,8',
  );
  expect(screen.getByText('Painolla 15 kg: 12 µg')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Tallenna'));
  await waitFor(() => expect(write).toHaveBeenCalledTimes(1));
  expect(screen.getByText('Muokattu')).toBeTruthy();
  const persisted = write.mock.calls[0][0];
  expect(persisted.overrides.fentanyl.dosePerKg).toBe(0.8);
  await view.unmount();
  read.mockResolvedValue(persisted);
  await render(<App />);
  await fireEvent.press(await screen.findByLabelText('Valmiit lääkkeet'));
  await screen.findByText('Muokattu');
  await fireEvent.press(
    screen.getByLabelText('Palauta valmiiden lääkkeiden oletusannokset'),
  );
  await fireEvent.press(screen.getByLabelText('Peruuta'));
  expect(write).toHaveBeenCalledTimes(1);
  await fireEvent.press(
    screen.getByLabelText('Palauta valmiiden lääkkeiden oletusannokset'),
  );
  await fireEvent.press(screen.getByLabelText('Palauta oletukset'));
  await waitFor(() => expect(write).toHaveBeenLastCalledWith(emptySettings()));
  expect(screen.queryByText('Muokattu')).toBeNull();
});
it('requires confirmation after each significant edit and blocks invalid input', async () => {
  await render(<App />);
  await fireEvent.press(await screen.findByLabelText('Valmiit lääkkeet'));
  await fireEvent.press(await screen.findByLabelText('Muokkaa: Fentanyyli'));
  const input = screen.getByLabelText('Annos painokiloa kohti');
  await fireEvent.changeText(input, '0');
  expect(screen.getByLabelText('Tallenna')).toBeDisabled();
  await fireEvent.changeText(input, '0,4');
  expect(screen.getByLabelText('Tallenna')).toBeDisabled();
  await fireEvent.press(screen.getByLabelText('Olen tarkistanut arvon'));
  expect(screen.getByLabelText('Tallenna')).not.toBeDisabled();
  await fireEvent.changeText(input, '0,3');
  expect(screen.getByLabelText('Tallenna')).toBeDisabled();
  expect(write).not.toHaveBeenCalled();
});
it('shows a storage failure and falls back to defaults', async () => {
  read.mockRejectedValueOnce(new Error('corrupt'));
  write.mockRejectedValueOnce(new Error('quota'));
  await render(<App />);
  await screen.findByText(
    'Asetuksia ei voitu lukea. Käytössä ovat oletusannokset.',
  );
  await fireEvent.press(screen.getByLabelText('Valmiit lääkkeet'));
  await fireEvent.press(screen.getByLabelText('Muokkaa: Fentanyyli'));
  await fireEvent.changeText(
    screen.getByLabelText('Annos painokiloa kohti'),
    '0,8',
  );
  await fireEvent.press(screen.getByLabelText('Tallenna'));
  await screen.findByText(/Asetusten tallennus epäonnistui/);
  await fireEvent.press(
    screen.getByLabelText('Takaisin valmiisiin lääkkeisiin'),
  );
  expect(screen.queryByText('Muokattu')).toBeNull();
});
it('changes an existing personal medicine in place and deletes only after confirmation', async () => {
  await render(<App />);
  await fireEvent.press(await screen.findByLabelText('Omat lääkkeet'));
  await fireEvent.press(await screen.findByLabelText('Lisää oma lääke'));
  await fireEvent.changeText(
    screen.getByLabelText('Lääkkeen nimi'),
    'Testivalmiste',
  );
  await fireEvent.changeText(screen.getByLabelText('Vahvuus (mg/ml)'), '2');
  await fireEvent.press(screen.getByLabelText('µg/kg'));
  await fireEvent.changeText(
    screen.getByLabelText('Annos painokiloa kohti (µg/kg)'),
    '100',
  );
  expect(screen.getByText('1500 µg · 0,75 ml')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Tallenna lääke'));
  await fireEvent.press(await screen.findByText('Testivalmiste'));
  await fireEvent.changeText(screen.getByLabelText('Vahvuus (mg/ml)'), '4');
  await fireEvent.press(screen.getByLabelText('Tallenna lääke'));
  expect(write.mock.calls[1][0].personal).toHaveLength(1);
  expect(write.mock.calls[1][0].personal?.[0].id).toBe(
    write.mock.calls[0][0].personal?.[0].id,
  );
  await fireEvent.press(await screen.findByText('Testivalmiste'));
  await fireEvent.press(screen.getByLabelText('Poista lääke'));
  expect(write).toHaveBeenCalledTimes(2);
  await fireEvent.press(screen.getByLabelText('Vahvista poisto'));
  expect(write.mock.calls[2][0].personal).toEqual([]);
});
it('saves and clears a strength without replacing the original table', async () => {
  await render(<App />);
  await fireEvent.press(await screen.findByLabelText('Valmiit lääkkeet'));
  for (const value of ['2,5', '']) {
    await fireEvent.press(await screen.findByLabelText('Muokkaa: Propofoli'));
    const input = screen.getByLabelText('Vahvuus');
    await fireEvent.changeText(input, '0');
    expect(screen.getByLabelText('Tallenna')).toBeDisabled();
    await fireEvent.changeText(input, value);
    await fireEvent.press(screen.getByLabelText('Tallenna'));
    await screen.findByLabelText('Muokkaa: Propofoli');
    expect(
      write.mock.calls[write.mock.calls.length - 1]?.[0].overrides,
    ).toEqual({});
    expect(
      write.mock.calls[write.mock.calls.length - 1]?.[0].strengths?.propofol,
    ).toBe(value || undefined);
  }
});

it('returns one level per back swipe and only enables tab navigation at the root', async () => {
  await render(<App />);
  const back = () =>
    jest.mocked(SwipeScreen).mock.calls.at(-1)?.[0].onSwipeBack;
  await screen.findByLabelText('Omat lääkkeet');
  expect(back()).toBeUndefined();
  for (const [menu, action] of [
    ['Omat lääkkeet', 'Lisää oma lääke'],
    ['Valmiit lääkkeet', 'Muokkaa: Fentanyyli'],
  ]) {
    await fireEvent.press(screen.getByLabelText(menu));
    await fireEvent.press(screen.getByLabelText(action));
    await act(async () => back()?.());
    expect(screen.getByLabelText(action)).toBeTruthy();
    await act(async () => back()?.());
    expect(screen.getByLabelText(menu)).toBeTruthy();
    expect(back()).toBeUndefined();
  }
  expect(write).not.toHaveBeenCalled();
});
it('includes strength-only edits in the modified list', async () => {
  read.mockResolvedValueOnce({
    ...emptySettings(),
    strengths: { propofol: '2' },
  });
  await render(<App />);
  await fireEvent.press(await screen.findByLabelText('Valmiit lääkkeet'));
  await fireEvent.press(screen.getByText('Muokatut (1)'));
  expect(screen.getByLabelText('Muokkaa: Propofoli')).toBeTruthy();
  expect(screen.queryByLabelText('Muokkaa: Fentanyyli')).toBeNull();
});
