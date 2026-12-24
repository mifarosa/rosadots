import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Level } from '../ai';
import { PrimaryButton, QuietButton, Segmented } from '../components/Buttons';
import { ColorField, Field } from '../components/Fields';
import { GameOptions, LOCAL_SIZES } from '../config';
import { useLook } from '../look';
import { Settings } from '../theme';

const SIZE_OPTIONS = LOCAL_SIZES.map((n) => ({ value: String(n), label: `${n}x${n}` }));
const LEVEL_OPTIONS: Array<{ value: Level; label: string }> = [
  { value: 'easy', label: '🐣 Kolay' },
  { value: 'medium', label: '🦊 Orta' },
  { value: 'hard', label: '🐲 Zor' },
];

// Before a game on this phone: board size, difficulty, theme and colors.
export function Setup({
  mode,
  settings,
  options,
  onSettings,
  onOptions,
  onStart,
  onBack,
}: {
  mode: 'cpu' | 'friend';
  settings: Settings;
  options: GameOptions;
  onSettings: (s: Settings) => void;
  onOptions: (o: GameOptions) => void;
  onStart: (size: number) => void;
  onBack: () => void;
}) {
  const { theme } = useLook();
  const [size, setSize] = useState(4);
  const cpu = mode === 'cpu';
  return (
    <ScrollView contentContainerStyle={styles.setup}>
      <Text style={[styles.title, { color: theme.ink }]}>{cpu ? '🤖 Bilgisayara karşı' : '👥 İki kişi'}</Text>
      <Field title="Tahta">
        <Segmented value={String(size)} onChange={(v) => setSize(Number(v))} options={SIZE_OPTIONS} />
      </Field>
      {cpu && (
        <Field title="Zorluk">
          <Segmented value={options.level} onChange={(level) => onOptions({ ...options, level })} options={LEVEL_OPTIONS} />
        </Field>
      )}
      <Field title="Tema">
        <Segmented
          value={settings.theme}
          onChange={(t) => onSettings({ ...settings, theme: t })}
          options={[
            { value: 'light', label: '☀️ Açık' },
            { value: 'dark', label: '🌙 Koyu' },
          ]}
        />
      </Field>
      <ColorField who="p1" name={cpu ? 'Senin rengin' : 'Oyuncu 1'} settings={settings} onSettings={onSettings} />
      <ColorField who="p2" name={cpu ? 'Bilgisayarın rengi' : 'Oyuncu 2'} settings={settings} onSettings={onSettings} />
      <PrimaryButton label="Başla! 🚀" onPress={() => onStart(size)} />
      <QuietButton label="Geri" onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  setup: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 16 },
  title: { fontSize: 28, fontWeight: '900' },
});
