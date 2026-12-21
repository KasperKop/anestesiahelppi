import { SwipeScreen } from '@/src/ui/SwipeScreen';
import { useDockScroll, useDockPadding } from '@/src/ui/useDockScroll';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { readBrowseMode, writeBrowseMode } from '@/src/memory/browse';
import {
  Clipboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMemory } from '@/src/memory/context';
import type { MemoryAction, SavedCard } from '@/src/memory/model';
import { AnswerCard } from '@/src/chat/AnswerCard';
import { Button, Input, ui } from '@/src/ui/primitives';
import { Icon } from '@/src/ui/Icon';
import { Deck, Shelf, Tool, display, s, Group } from '@/src/memory/Deck';

export default function SavedScreen() {
  const onDockScroll = useDockScroll();
  const dockPadding = useDockPadding();
  const { state, ready, busy, error, act, retry } = useMemory();
  const shelf = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [selected, select] = useState<string | null | undefined>();
  const [homeList, homeMode] = useState(false),
    [cardList, cardMode] = useState(false);
  const chosen = useRef(false);
  useEffect(() => {
    let mounted = true;
    void readBrowseMode().then((value) => {
      if (mounted && !chosen.current) cardMode(value);
    });
    return () => {
      mounted = false;
    };
  }, []);
  function switchCards(list: boolean) {
    chosen.current = true;
    cardMode(list);
    void writeBrowseMode(list);
  }
  const [recent, remember] = useState<string[]>([]);
  const [openId, setOpen] = useState('');
  const [stackForm, form] = useState<'new' | 'rename' | null>(null);
  const [name, setName] = useState('');
  const [editing, edit] = useState(false),
    [confirm, ask] = useState(false),
    [picking, pick] = useState(false);
  const [draft, update] = useState({
    title: '',
    text: '',
    stackId: null as string | null,
  });
  const [problem, report] = useState('');
  const [source, showSource] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const params = useLocalSearchParams();
  const [visit, visited] = useState('');
  const request = params?.stackId + ':' + params?.visit;
  if (typeof params?.stackId === 'string' && request !== visit) {
    visited(request);
    select(params.stackId || null);
    setOpen(typeof params.cardId === 'string' ? params.cardId : '');
    pick(false);
    showSource(false);
    report('');
    form(null);
    edit(false);
    ask(false);
  }
  const groups: Group[] = [
    ...state.stacks,
    { id: null, name: 'Järjestämättömät' },
  ].map((g) => ({
    ...g,
    cards: state.cards
      .filter((c) => c.stackId === g.id)
      .sort((a, b) => a.position - b.position),
  }));
  const group = groups.find((g) => g.id === selected);

  const opened = state.cards.find((c) => c.id === openId);
  const destination = groups.find((g) => g.id === opened?.stackId);
  const index = destination?.cards.findIndex((c) => c.id === openId) ?? -1;
  const recentCards = recent
    .map((id) => state.cards.find((c) => c.id === id))
    .filter((c): c is SavedCard => !!c);
  function reset() {
    ask(false);
    pick(false);
    edit(false);
    report('');
    showSource(false);
  }
  function close() {
    reset();
    setOpen('');
    form(null);
  }
  function open(c: SavedCard) {
    reset();
    setOpen(c.id);
    remember([c.id, ...recent.filter((id) => id !== c.id)].slice(0, 2));
  }
  async function perform(action: MemoryAction, done?: () => void) {
    report('');
    try {
      await act(action);
      done?.();
    } catch (e) {
      report(e instanceof Error ? e.message : 'Tallennus epäonnistui.');
    }
  }
  if (!ready)
    return (
      <SafeAreaView style={ui.page}>
        <Text style={ui.body}>{error || 'Avataan tietopankkia…'}</Text>
        {!!error && (
          <Button label="Yritä avata tietopankki uudelleen" onPress={retry} />
        )}
      </SafeAreaView>
    );

  function header(group?: Group) {
    return (
      <>
        <View style={s.row}>
          {group && (
            <Tool
              label="Omat pinot"
              icon="left"
              onPress={() => select(undefined)}
            />
          )}
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            style={[ui.heading, { flex: 1, fontSize: 20 }]}
          >
            {group?.name ?? 'Omat pinot'}
          </Text>
          {!group && (
            <Tool
              label={homeList ? 'Näytä kannet' : 'Lista'}
              icon={homeList ? 'grid' : 'list'}
              onPress={() => homeMode(!homeList)}
            />
          )}
          {!group ? (
            <Button
              label="Luo pino"
              icon="plus"
              disabled={busy}
              onPress={() => {
                reset();
                setName('');
                form('new');
              }}
            />
          ) : (
            group.id && (
              <Tool
                icon="pencil"
                label="Muokkaa pinoa"
                onPress={() => {
                  reset();
                  setName(group.name);
                  form('rename');
                }}
              />
            )
          )}
        </View>
      </>
    );
  }
  const info = opened ? display(opened) : null;
  return (
    <SwipeScreen path="/saved" disabled={!!group || !!opened || !!stackForm}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View
          style={[ui.page, { flex: 1, padding: 16, paddingBottom: 8, gap: 12 }]}
          accessibilityElementsHidden={!!opened || !!stackForm}
          importantForAccessibility={
            opened || stackForm ? 'no-hide-descendants' : 'auto'
          }
          aria-hidden={!!opened || !!stackForm}
          onTouchStart={(e) => {
            touch.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(e) => {
            const start = touch.current;
            touch.current = null;
            if (!group || opened || stackForm || !start) return;
            const dx = e.nativeEvent.pageX - start.x;
            if (dx > 75 && dx > 2 * Math.abs(e.nativeEvent.pageY - start.y))
              select(undefined);
          }}
        >
          {/* Keep the shelf mounted to retain the scroll position. */}
          <View
            style={[
              { flex: 1, gap: 12 },
              group && { opacity: 0 },
              group &&
                Platform.OS === 'web' &&
                ({ visibility: 'hidden' } as ViewStyle),
            ]}
            pointerEvents={group ? 'none' : 'auto'}
            aria-hidden={!!group}
            accessibilityElementsHidden={!!group}
            importantForAccessibility={group ? 'no-hide-descendants' : 'auto'}
          >
            {header()}
            <ScrollView
              onScroll={onDockScroll}
              scrollEventThrottle={16}
              ref={shelf}
              contentContainerStyle={[{ gap: 14 }, dockPadding]}
            >
              <Shelf
                key={groups.length}
                groups={groups}
                list={homeList}

                enter={(g) => {
                  select(g.id);
                }}
              />
              {!!recentCards.length && (
                <Text style={ui.title}>Viimeksi avatut</Text>
              )}
              {recentCards.map((c) => (
                <Pressable
                  key={c.id}
                  style={[s.tile, s.row, { padding: 12 }]}
                  accessibilityRole="button"
                  onPress={() => open(c)}
                >
                  <Icon name="note" />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[ui.body, { fontWeight: '700' }]}
                      numberOfLines={1}
                    >
                      {display(c).title}
                    </Text>
                    <Text style={ui.small}>
                      {groups.find((g) => g.id === c.stackId)?.name}
                    </Text>
                  </View>
                  <Icon name="right" />
                </Pressable>
              ))}
              <Text style={ui.small}>
                Tallennetut vastaukset ja omat muistiinpanot tällä laitteella.{' '}
                {Platform.OS === 'web'
                  ? 'Selaintietojen poistaminen poistaa myös kortit.'
                  : 'Sovelluksen poistaminen poistaa myös paikalliset kortit.'}
              </Text>
            </ScrollView>
          </View>
          {group ? (
            <View
              style={[
                StyleSheet.absoluteFill,
                { padding: 16, gap: 12 },
                dockPadding,
              ]}
            >
              {header(group)}
              <View style={s.row}>
                <Text style={[ui.small, { flex: 1 }]}>
                  {group.cards.length}{' '}
                  {group.cards.length === 1 ? 'kortti' : 'korttia'}
                </Text>
                <Tool
                  label="Kortit"
                  icon="layers"
                  active={!cardList}
                  onPress={() => switchCards(false)}
                />
                <Tool
                  label="Lista"
                  icon="list"
                  active={cardList}
                  onPress={() => switchCards(true)}
                />
              </View>

              <Deck
                key={String(group.id) + cardList}
                group={group}
                list={cardList}
                open={open}
              />
              {group.id && (
                <Button
                  icon="plus"
                  label="Luo muistiinpano"
                  onPress={() =>
                    router.navigate({
                      pathname: '/',
                      params: { target: group.id, compose: String(Date.now()) },
                    })
                  }
                />
              )}
            </View>
          ) : null}
        </View>
        <Modal
          visible={!!stackForm || !!opened}
          transparent
          animationType="fade"
          onRequestClose={() => {
            if (!busy) close();
          }}
        >
          <KeyboardAvoidingView
            style={{
              flex: 1,
              backgroundColor: 'rgba(16,36,49,.46)',
              padding: 16,
            }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <SafeAreaView style={{ flex: 1, justifyContent: 'center' }}>
              <ScrollView
                key={String(editing) + String(confirm)}
                keyboardShouldPersistTaps="handled"
                style={{
                  flexGrow: 0,
                  width: '100%',
                  maxWidth: 480,
                  alignSelf: 'center',
                  borderRadius: 24,
                  backgroundColor: 'white',
                }}
                contentContainerStyle={{ gap: 14, padding: 16 }}
              >
                <View style={s.row}>
                  <Text style={[ui.title, { flex: 1 }]}>
                    {stackForm === 'new'
                      ? 'Luo uusi pino'
                      : stackForm
                        ? 'Muokkaa pinoa'
                        : editing
                          ? 'Muokkaa korttia'
                          : destination?.name}
                  </Text>
                  {!confirm && (editing || stackForm === 'rename') && (
                    <Tool
                      label={editing ? 'Poista kortti' : 'Poista pino'}
                      icon="trash"
                      disabled={busy}
                      onPress={() => ask(true)}
                    />
                  )}
                  {opened && !editing && !info?.invalid && (
                    <Tool
                      label="Muokkaa korttia"
                      icon="pencil"
                      onPress={() => {
                        reset();
                        update({
                          title: opened.custom?.title ?? info!.title,
                          text: opened.custom?.text ?? info!.text,
                          stackId: opened.stackId,
                        });
                        edit(true);
                      }}
                    />
                  )}
                  <Tool
                    label="Sulje"
                    icon="close"
                    disabled={busy}
                    onPress={close}
                  />
                </View>
                {confirm ? (
                  <>
                    <Text style={ui.body}>
                      {opened
                        ? 'Poistetaanko kortti ”' + info?.title + '” pysyvästi?'
                        : 'Poistetaanko pino ”' +
                          name +
                          '”? Kortit siirtyvät Järjestämättömiin.'}
                    </Text>
                    <Button
                      label="Peruuta"
                      onPress={() => ask(false)}
                      disabled={busy}
                    />
                    <Button
                      label={
                        opened
                          ? 'Poista kortti pysyvästi'
                          : 'Poista pino ja säilytä kortit'
                      }
                      disabled={busy}
                      onPress={() => {
                        if (opened)
                          void perform(
                            { type: 'remove', id: opened.id },
                            close,
                          );
                        else if (group?.id)
                          void perform(
                            { type: 'deleteStack', id: group.id },
                            () => {
                              close();
                              select(undefined);
                            },
                          );
                      }}
                    />
                  </>
                ) : stackForm ? (
                  <>
                    <Text style={ui.body}>Pinon nimi</Text>
                    <Input
                      label={
                        stackForm === 'new' ? 'Pinon nimi' : 'Pinon uusi nimi'
                      }
                      value={name}
                      onChangeText={setName}
                    />
                    <Button
                      label={
                        stackForm === 'new' ? 'Luo uusi pino' : 'Tallenna nimi'
                      }
                      primary
                      disabled={busy || !name.trim()}
                      onPress={() => {
                        if (stackForm === 'new') {
                          void perform({ type: 'createStack', name }, () => {
                            requestAnimationFrame(() =>
                              shelf.current?.scrollToEnd(),
                            );
                            close();
                          });
                        } else if (group?.id)
                          void perform(
                            { type: 'renameStack', id: group.id, name },
                            close,
                          );
                      }}
                    />
                    <Button label="Peruuta" disabled={busy} onPress={close} />
                  </>
                ) : (
                  opened &&
                  info &&
                  destination &&
                  (editing ? (
                    <>
                      <Text style={ui.body}>Otsikko</Text>
                      <Input
                        label="Otsikko"
                        value={draft.title}
                        maxLength={Math.max(
                          120,
                          opened.custom?.title.length ?? info.title.length,
                        )}
                        onChangeText={(title) => update({ ...draft, title })}
                      />
                      <Text style={ui.body}>
                        Teksti · Älä kirjoita potilastietoja.
                      </Text>
                      <TextInput
                        accessibilityLabel="Muistiinpanon teksti"
                        multiline
                        textAlignVertical="top"
                        editable={!busy}
                        maxLength={Math.max(
                          10000,
                          opened.custom?.text.length ?? info.text.length,
                        )}
                        style={[ui.input, { minHeight: 130, maxHeight: 240 }]}
                        value={draft.text}
                        onChangeText={(text) => update({ ...draft, text })}
                      />
                      {(opened.dilution || opened.answer.mode !== 'note') && (
                        <Text style={ui.small}>
                          Muokkaat omaa tekstiä.{' '}
                          {opened.dilution
                            ? 'Muuta laskennan arvoja laskurissa. Oma teksti ei päivity laskelman mukana.'
                            : 'Alkuperäinen vastaus lähteineen säilyy.'}
                        </Text>
                      )}
                      <Text style={ui.body}>Pino</Text>
                      <Pressable
                        style={[ui.input, s.row]}
                        accessibilityRole="button"
                        accessibilityLabel="Vaihda pinoa"
                        accessibilityState={{ expanded: picking }}
                        onPress={() => pick(!picking)}
                      >
                        <Text style={[ui.body, { flex: 1 }]}>
                          {groups.find((g) => g.id === draft.stackId)?.name}
                        </Text>
                        <Icon name={picking ? 'up' : 'down'} />
                      </Pressable>
                      {picking &&
                        groups.map((g) => (
                          <Button
                            key={g.id ?? 'inbox'}
                            label={g.name}
                            primary={draft.stackId === g.id}
                            onPress={() => {
                              update({ ...draft, stackId: g.id });
                              pick(false);
                            }}
                          />
                        ))}
                      <Button
                        label="Tallenna muutokset"
                        primary
                        disabled={
                          busy || !draft.title.trim() || !draft.text.trim()
                        }
                        onPress={() => {
                          const title =
                            !opened.dilution &&
                            opened.answer.mode === 'note' &&
                            draft.title === info.title &&
                            info.title === info.text.split('\n')[0].slice(0, 80)
                              ? draft.text.trim().split('\n')[0].slice(0, 80)
                              : draft.title;
                          void perform(
                            {
                              type: 'editCard',
                              id: opened.id,
                              ...draft,
                              title,
                            },
                            () => {
                              if (group && opened.stackId !== draft.stackId)
                                select(draft.stackId);
                              reset();
                            },
                          );
                        }}
                      />
                      <Button label="Peruuta" disabled={busy} onPress={reset} />
                      <View style={s.row}>
                        <Text style={[ui.small, { flex: 1 }]}>
                          Kortin järjestys
                        </Text>
                        <Tool
                          icon="up"
                          label="Siirrä ylemmäs"
                          disabled={busy || index <= 0}
                          onPress={() =>
                            void perform({
                              type: 'reorder',
                              id: opened.id,
                              direction: -1,
                            })
                          }
                        />
                        <Tool
                          icon="down"
                          label="Siirrä alemmas"
                          disabled={
                            busy || index >= destination.cards.length - 1
                          }
                          onPress={() =>
                            void perform({
                              type: 'reorder',
                              id: opened.id,
                              direction: 1,
                            })
                          }
                        />
                      </View>
                    </>
                  ) : (
                    <>
                      <Text style={ui.label}>
                        {info.kind.toLocaleUpperCase('fi')}
                      </Text>
                      {opened.custom && !opened.dilution && !info.invalid && (
                        <Text style={ui.small}>Oma muokkaus</Text>
                      )}
                      {(opened.answer.mode === 'note' ||
                        opened.custom ||
                        info.invalid) && (
                        <>
                          <Text accessibilityRole="header" style={ui.heading}>
                            {info.title}
                          </Text>
                          <Text selectable style={ui.body}>
                            {info.text}
                          </Text>
                        </>
                      )}
                      {opened.custom && (
                        <Button
                          label={
                            opened.dilution || info.invalid
                              ? source
                                ? 'Piilota oma teksti'
                                : 'Näytä oma teksti'
                              : source
                                ? 'Piilota alkuperäinen'
                                : 'Näytä alkuperäinen vastaus'
                          }
                          onPress={() => showSource(!source)}
                        />
                      )}
                      {(opened.dilution || info.invalid) &&
                        source &&
                        opened.custom && (
                          <>
                            <Text style={{ color: '#744710' }}>
                              Oma teksti ei päivity laskelman mukana. Se voi
                              sisältää aiempia arvoja.
                            </Text>
                            <Text style={ui.title}>{opened.custom.title}</Text>
                            <Text selectable style={ui.body}>
                              {opened.custom.text}
                            </Text>
                          </>
                        )}
                      {!info.invalid &&
                        opened.answer.mode !== 'note' &&
                        (!opened.custom || source) && (
                          <>
                            <Text style={ui.small}>KYSYMYS</Text>
                            <Text style={ui.body}>
                              {opened.answer.question}
                            </Text>
                            <AnswerCard answer={opened.answer} />
                          </>
                        )}
                      {info.invalid && (
                        <Button
                          label="Poista kortti"
                          disabled={busy}
                          onPress={() => ask(true)}
                        />
                      )}
                      {opened.dilution && !info.invalid && (
                        <>
                          <Button
                            label="Avaa laskurissa"
                            onPress={() => {
                              close();
                              router.navigate({
                                pathname: '/calculator',
                                params: {
                                  cardId: opened.id,
                                  visit: String(Date.now()),
                                },
                              });
                            }}
                          />
                          <Button
                            label={
                              opened.custom
                                ? 'Kopioi laskurin tulos'
                                : 'Kopioi teksti'
                            }
                            onPress={async () => {
                              try {
                                const text = info.title + '\n' + info.text;
                                if (Platform.OS === 'web')
                                  await navigator.clipboard.writeText(text);
                                else Clipboard.setString(text);
                              } catch {
                                report(
                                  'Kopiointi ei onnistunut. Valitse teksti kopioitavaksi.',
                                );
                              }
                            }}
                          />
                        </>
                      )}
                      <Text style={ui.small}>
                        Tallennettu{' '}
                        {new Date(opened.savedAt).toLocaleString('fi-FI')}
                        {opened.updatedAt
                          ? ' · Muokattu ' +
                            new Date(opened.updatedAt).toLocaleString('fi-FI')
                          : ''}
                      </Text>
                      <Button label="Sulje kortti" onPress={close} />
                    </>
                  ))
                )}
                {!!problem && (
                  <Text accessibilityRole="alert" style={ui.body}>
                    {problem}
                  </Text>
                )}
              </ScrollView>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    </SwipeScreen>
  );
}
