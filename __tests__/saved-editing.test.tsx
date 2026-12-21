import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import SavedScreen from '../app/(tabs)/saved';
import { MemoryProvider } from '../src/memory/context';
import {
  changeMemory,
  decodeMemory,
  emptyMemory,
  MemoryState,
} from '../src/memory/model';
import { readMemory, writeMemory } from '../src/memory/storage';
jest.mock('../src/memory/storage', () => ({
  readMemory: jest.fn(),
  writeMemory: jest.fn(),
}));
let stored: MemoryState;
beforeEach(() => {
  stored = changeMemory(
    changeMemory(emptyMemory(), {
      type: 'saveNote',
      id: 'one',
      text: 'Ensimmäinen\nAlkuperäinen teksti',
    }),
    { type: 'saveNote', id: 'two', text: 'Toinen' },
  );
  jest
    .mocked(readMemory)
    .mockReset()
    .mockImplementation(async () => decodeMemory(JSON.stringify(stored)));
  jest
    .mocked(writeMemory)
    .mockReset()
    .mockImplementation(async (next) => {
      stored = decodeMemory(JSON.stringify(next));
    });
});
function renderSaved() {
  return render(
    <MemoryProvider>
      <SavedScreen />
    </MemoryProvider>,
  );
}
async function openFirst() {
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Omat muistiinpanot (2)' }),
  );
  expect(screen.queryByRole('button', { name: 'Luo pino' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Siirrä ylemmäs' })).toBeNull();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Avaa kortti: Ensimmäinen' }),
  );
}
it('edits the same note, preserves identity and order, and reloads the replacement', async () => {
  const before = stored.cards[0];
  const view = await renderSaved();
  await openFirst();

  await fireEvent.press(
    screen.getByRole('button', { name: 'Muokkaa korttia' }),
  );
  await fireEvent.changeText(
    screen.getByLabelText('Muistiinpanon teksti'),
    'Uusi otsikko\nMuokattu sisältö',
  );
  await fireEvent.press(
    screen.getByRole('button', { name: 'Tallenna muutokset' }),
  );
  await waitFor(() =>
    expect(stored.cards[0].answer.body).toBe('Uusi otsikko\nMuokattu sisältö'),
  );
  expect(stored.cards).toHaveLength(2);
  expect(stored.cards[0]).toMatchObject({
    id: before.id,
    stackId: before.stackId,
    savedAt: before.savedAt,
    position: before.position,
    answer: {
      id: before.answer.id,
      createdAt: before.answer.createdAt,
      title: 'Uusi otsikko',
    },
  });
  expect(stored.cards[0].updatedAt).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Muokkaa korttia' }),
  );
  expect(screen.getByRole('button', { name: 'Siirrä ylemmäs' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Siirrä alemmas' }));
  expect(screen.getByRole('button', { name: 'Siirrä alemmas' })).toBeDisabled();
  expect(
    screen.getByRole('button', { name: 'Siirrä ylemmäs' }),
  ).not.toBeDisabled();
  await view.unmount();
  await renderSaved();
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Omat muistiinpanot (2)' }),
  );
  expect(
    screen.getByRole('button', { name: 'Avaa kortti: Uusi otsikko' }),
  ).toBeTruthy();
});
it('cancel leaves the note untouched; empty input and failed writes do not overwrite it', async () => {
  const original = JSON.stringify(stored);
  await renderSaved();
  await openFirst();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Muokkaa korttia' }),
  );
  await fireEvent.changeText(
    screen.getByLabelText('Muistiinpanon teksti'),
    'Peruttava',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Peruuta' }));
  expect(JSON.stringify(stored)).toBe(original);
  await fireEvent.press(
    screen.getByRole('button', { name: 'Muokkaa korttia' }),
  );
  await fireEvent.changeText(
    screen.getByLabelText('Muistiinpanon teksti'),
    '   ',
  );
  expect(
    screen.getByRole('button', { name: 'Tallenna muutokset' }),
  ).toBeDisabled();
  await fireEvent.changeText(
    screen.getByLabelText('Muistiinpanon teksti'),
    'Yritä uudelleen',
  );
  jest
    .mocked(writeMemory)
    .mockRejectedValueOnce(new Error('Tallennustila täynnä'));
  await fireEvent.press(
    screen.getByRole('button', { name: 'Tallenna muutokset' }),
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Tallennustila täynnä',
  );
  expect(screen.getByLabelText('Muistiinpanon teksti')).toHaveDisplayValue(
    'Yritä uudelleen',
  );
  expect(JSON.stringify(stored)).toBe(original);
});
it('rejects attempts to edit research answers or missing notes', () => {
  expect(() =>
    changeMemory(stored, { type: 'editNote', id: 'missing', text: 'Teksti' }),
  ).toThrow();
  const withAnswer: MemoryState = {
    ...stored,
    cards: [
      {
        ...stored.cards[0],
        answer: { ...stored.cards[0].answer, mode: 'demo' },
      },
    ],
  };
  expect(() =>
    changeMemory(withAnswer, {
      type: 'editNote',
      id: withAnswer.cards[0].id,
      text: 'Teksti',
    }),
  ).toThrow('Vain omaa muistiinpanoa');
});

it('keeps the measured shelf mounted when returning from a stack', async () => {
  await renderSaved();
  const cover = { name: 'Omat muistiinpanot (2)' };
  const initial = await screen.findByRole('button', cover);
  await fireEvent.press(initial);
  expect(screen.queryByRole('button', cover)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Lista' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Omat pinot' }));
  expect(screen.getByRole('button', cover)).toBe(initial);
});

const form = {
  type: 'dry' as const,
  name: 'Testi',
  amount: '1',
  unit: 'mg',
  vol: '2',
  sol: 'Testi',
  take: '',
  plus: '',
  steps: [],
};
function saveExample() {
  stored = changeMemory(stored, {
    type: 'saveDilution',
    id: 'calc',
    form,
    edit: false,
  });
}
async function openExample() {
  await renderSaved();
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Laimennukset (1)' }),
  );
  await fireEvent.press(
    screen.getByRole('button', { name: 'Avaa kortti: Testi' }),
  );
}
it('shows the latest calculation separately from the preserved personal text', async () => {
  saveExample();
  const card = stored.cards[2];
  const text = 'Oma teksti ' + card.answer.body;
  stored = changeMemory(stored, {
    type: 'editCard',
    id: 'calc',
    title: 'Ennen',
    text,
    stackId: card.stackId,
  });
  stored = changeMemory(stored, {
    type: 'saveDilution',
    id: 'calc',
    form: { ...form, amount: '2' },
    edit: true,
  });
  await openExample();
  expect(screen.queryByText(/0,5 mg\/ml/)).toBeNull();
  expect(screen.getAllByText(/→ 2 ml, 1 mg\/ml/).length).toBeGreaterThan(0);
  expect(
    screen.getByRole('button', { name: 'Kopioi laskurin tulos' }),
  ).toBeTruthy();
  await fireEvent.press(screen.getByText('Näytä oma teksti'));
  expect(screen.getByText(text)).toBeTruthy();
  expect(screen.getByText(/Oma teksti ei päivity/)).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', { name: 'Muokkaa korttia' }),
  );
  expect(screen.getByLabelText('Muistiinpanon teksti')).toHaveDisplayValue(
    text,
  );
});
it('isolates a broken calculation and only deletes it after confirmation', async () => {
  saveExample();
  const otherCards = stored.cards.slice(0, 2);
  Reflect.deleteProperty(stored.cards[2].dilution!.form, 'steps');
  await openExample();
  expect(
    screen.getAllByText(/Laskelman tiedot ovat puutteelliset/).length,
  ).toBeGreaterThan(0);
  expect(screen.queryByText('Avaa laskurissa')).toBeNull();
  expect(screen.queryByText(/Kopioi/)).toBeNull();
  await fireEvent.press(screen.getByText('Poista kortti'));
  expect(stored.cards).toHaveLength(3);
  await fireEvent.press(screen.getByText('Poista kortti pysyvästi'));
  await waitFor(() => expect(stored.cards).toEqual(otherCards));
});
