import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { newId } from '../chat/types';
import { Button, ui } from '../ui/primitives';
import { Icon } from '../ui/Icon';
import { useMemory } from './context';
import { defaultNotesStack, NOTES_STACK_NAME } from './model';
import { conversationStyles } from '../chat/ConversationPane';

export function NoteComposer({ compact = false }: { compact?: boolean }) {
  const memory = useMemory();
  const [text, setText] = useState('');
  const [selected, setSelected] = useState<string>();
  const [open, setOpen] = useState(false);
  const [receipt, setReceipt] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const locked = useRef(false);
  const stacks = memory.state.stacks;
  const fallback = defaultNotesStack(stacks);
  const choices = [
    { id: undefined, name: fallback?.name ?? NOTES_STACK_NAME },
    ...stacks.filter((s) => s.id !== fallback?.id),
  ];
  const target = choices.find((s) => s.id === selected) ?? choices[0];
  const unavailable = !memory.ready || memory.busy || saving;
  const saved = memory.state.cards.find((c) => c.answer.id === receipt);
  const params = useLocalSearchParams();
  const destination =
    typeof params?.target === 'string' ? params.target : undefined;
  const [visit, setVisit] = useState<unknown>();
  if (params?.compose && visit !== params.compose) {
    setVisit(params.compose);
    setSelected(destination);
    setReceipt('');
  }

  async function save() {
    if (locked.current || unavailable || !text.trim()) return;
    locked.current = true;
    setSaving(true);
    setError('');
    setReceipt('');
    try {
      const id = newId();
      await memory.act({
        type: 'saveNote',
        id,
        text,
        stackId: target.id,
      });
      setText('');
      setSelected(undefined);
      setOpen(false);
      setReceipt(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tallennus epäonnistui.');
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }
  return (
    <View style={conversationStyles.composer} testID="notes-composer">
      <Text style={ui.small}>Muistiinpano</Text>
      <TextInput
        accessibilityLabel="Oma muistiinpano"
        placeholder="Kirjoita muistiinpano…"
        placeholderTextColor="#6B7280"
        multiline
        maxLength={10000}
        value={text}
        editable={!saving}
        onChangeText={(v) => {
          setText(v);
          setReceipt('');
        }}
        style={[
          ui.input,
          conversationStyles.input,
          compact && { maxHeight: 56 },
        ]}
      />
      <Text style={ui.small}>Tallenna pinoon</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Tallenna pinoon: ' + target.name}
        accessibilityState={{ expanded: open, disabled: unavailable }}
        disabled={unavailable}
        onPress={() => setOpen(!open)}
        style={[
          ui.input,
          {
            minHeight: 44,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          },
        ]}
      >
        <Text style={[ui.body, { flex: 1 }]}>{target.name}</Text>
        <Icon name={open ? 'up' : 'down'} size={18} />
      </Pressable>
      {open && (
        <ScrollView
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          style={{
            maxHeight: 220,
            borderColor: '#C7CDD2',
            borderWidth: 1,
            borderRadius: 12,
          }}
        >
          {choices.map((s) => (
            <Pressable
              key={s.id ?? 'default-note-destination'}
              accessibilityRole="button"
              accessibilityLabel={'Valitse pino: ' + s.name}
              accessibilityState={{ selected: target.id === s.id }}
              disabled={unavailable}
              onPress={() => {
                setSelected(s.id);
                setOpen(false);
              }}
              style={{
                minHeight: 44,
                paddingHorizontal: 12,
                paddingVertical: 8,
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: target.id === s.id ? '#E8F4F9' : '#FFFFFF',
              }}
            >
              <Text style={[ui.body, { flex: 1 }]}>{s.name}</Text>
              {target.id === s.id && <Icon name="check" size={18} />}
            </Pressable>
          ))}
        </ScrollView>
      )}
      <Button
        label="Tallenna muistiinpano"
        icon="heart"
        primary
        disabled={unavailable || !text.trim()}
        onPress={() => void save()}
      />
      <View style={{ minHeight: 50 }}>
        {saved && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tallennettu · Avaa kortti"
            onPress={() =>
              router.navigate({
                pathname: '/saved',
                params: {
                  cardId: saved.id,
                  stackId: saved.stackId ?? '',
                  visit: newId(),
                },
              })
            }
            style={{ alignItems: 'center', gap: 4, padding: 5 }}
          >
            <Text accessibilityLiveRegion="polite" style={ui.small}>
              Tallennettu pinoon:{' '}
              {stacks.find((s) => s.id === saved.stackId)?.name ??
                'Järjestämättömät'}
              .
            </Text>
            <Text style={ui.buttonText}>Avaa kortti →</Text>
          </Pressable>
        )}
      </View>

      {!!(error || memory.error) && (
        <Text accessibilityRole="alert" style={ui.body}>
          {error || memory.error}
        </Text>
      )}
    </View>
  );
}
