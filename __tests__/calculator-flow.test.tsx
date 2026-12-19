import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import Calculator from '../app/(tabs)/calculator';
import { MemoryProvider } from '../src/memory/context';
import { emptyMemory } from '../src/memory/model';
import { readMemory, writeMemory } from '../src/memory/storage';
jest.mock('../src/memory/storage', () => ({
  readMemory: jest.fn(),
  writeMemory: jest.fn(),
}));
jest.mock('expo-router', () => ({
  router: { navigate: jest.fn() },
  useLocalSearchParams: () => ({}),
}));
test('save only confirms a persisted dilution, keeps inputs and updates the same note', async () => {
  (readMemory as jest.Mock).mockResolvedValue(emptyMemory());
  (writeMemory as jest.Mock)
    .mockRejectedValueOnce(Error('Tallennus epäonnistui.'))
    .mockResolvedValue(undefined);
  const screen = await render(
    <MemoryProvider>
      <Calculator />
    </MemoryProvider>,
  );
  const tap = (name: string) => fireEvent.press(screen.getByText(name));
  const fill = (name: string, value: string) =>
    fireEvent.changeText(screen.getByLabelText(name), value);
  await fill('Valmisteen nimi (ja vaikuttava aine)', 'Testi');
  await fill('Kuiva-aineen määrä', '1');
  await tap('Valitse');
  await tap('mg');
  await fill('Liuottimen tilavuus (ml)', '2');
  await tap('Aqua');
  await tap('Näytä laskenta');
  await tap('Piilota laskenta');
  await tap('Esikatsele muistiinpanoa');
  await tap('Tallenna muistiinpanoksi');
  expect(await screen.findByText('Tallennus epäonnistui.')).toBeTruthy();
  expect(screen.queryByText('Muistiinpano tallennettu')).toBeNull();
  await tap('Tallenna muistiinpanoksi');
  expect(await screen.findByText('Muistiinpano tallennettu')).toBeTruthy();
  expect(screen.getByDisplayValue('Testi')).toBeTruthy();
  const id = (writeMemory as jest.Mock).mock.calls[1][0].cards[0].id;
  await tap('Tallennettu laimennuksiin');
  expect(router.navigate).toHaveBeenCalledWith(
    expect.objectContaining({
      params: expect.objectContaining({ cardId: id }),
    }),
  );
  expect(writeMemory).toHaveBeenCalledTimes(2);
  await fill('Kuiva-aineen määrä', '2');
  await tap('Tallenna muutokset');
  await waitFor(() => expect(writeMemory).toHaveBeenCalledTimes(3));
  expect((writeMemory as jest.Mock).mock.calls[2][0].cards).toEqual([
    expect.objectContaining({ id }),
  ]);
  await fireEvent.press(screen.getByLabelText('Tyhjennä kentät'));
  await tap('Peruuta');
  expect(screen.getByDisplayValue('Testi')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Tyhjennä kentät'));
  await tap('Tyhjennä kentät');
  expect(screen.queryByDisplayValue('Testi')).toBeNull();
  expect(writeMemory).toHaveBeenCalledTimes(3);
});
