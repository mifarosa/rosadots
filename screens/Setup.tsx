import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Level } from '../ai';
import { PrimaryButton, QuietButton, Segmented } from '../components/Buttons';
import { ColorField, Field } from '../components/Fields';
import { Txt } from '../components/Txt';
import { GameOptions, LOCAL_SIZES, SIZE_ANIMALS } from '../config';
import { useLook } from '../look';
import { Settings } from '../theme';

const SIZE_OPTIONS = LOCAL_SIZES.map((n) => ({ value: String(n), label: `${n}x${n}`, icon: SIZE_ANIMALS[n] }));
const LEVEL_OPTIONS: Array<{ value: Level; label: string; icon: string }> = [
  { value: 'easy', label: 'Kolay', icon: '🐣' },
  { value: 'medium', label: 'Orta', icon: '🦊' },
  { value: 'hard', label: 'Zor', icon: '🐲' },
];

// Before a game on this phone: board size, difficulty, animals, day or night.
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
      <Txt big style={[styles.title, { color: theme.onSky }]}>
        {cpu ? 'Bilgisayara karşı' : 'İki kişi'}
      </Txt>
      <Field title="Tahta ne kadar büyük olsun?">
        <Segmented value={String(size)} onChange={(v) => setSize(Number(v))} options={SIZE_OPTIONS} />
      </Field>
      {cpu && (
        <Field title="Bilgisayar ne kadar akıllı?">
          <Segmented
            value={options.level}
            onChange={(level) => onOptions({ ...options, level })}
            options={LEVEL_OPTIONS}
          />
        </Field>
      )}
      <ColorField who="p1" name={cpu ? 'Senin hayvanın' : '1. oyuncu'} settings={settings} onSettings={onSettings} />
      <ColorField
        who="p2"
        name={cpu ? 'Bilgisayarın rengi' : '2. oyuncu'}
        settings={settings}
        onSettings={onSettings}
        plain={cpu}
      />
      <Field title="Gündüz mü, gece mi?">
        <Segmented
          value={settings.theme}
          onChange={(t) => onSettings({ ...settings, theme: t })}
          options={[
            { value: 'light', label: 'Gündüz', icon: '☀️' },
            { value: 'dark', label: 'Gece', icon: '🌙' },
          ]}
        />
      </Field>
      <PrimaryButton label="Başla!" onPress={() => onStart(size)} />
      <QuietButton label="Geri" onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  setup: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    gap: 12,
    padding: 14,
  },
  title: { fontSize: 34, marginBottom: -4 },
});
