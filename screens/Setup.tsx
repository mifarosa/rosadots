import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Level } from '../ai';
import { PrimaryButton, Segmented } from '../components/Buttons';
import { ColorField, Field } from '../components/Fields';
import { TopBar, useBarSpace } from '../components/TopBar';
import { GameOptions, LOCAL_SIZES, SIZE_ANIMALS } from '../config';
import { Settings } from '../theme';

const SIZE_OPTIONS = LOCAL_SIZES.map((n) => ({ value: String(n), label: `${n}x${n}`, icon: SIZE_ANIMALS[n] }));
const LEVEL_OPTIONS: Array<{ value: Level; label: string; icon: string }> = [
  { value: 'easy', label: 'Kolay', icon: '🐣' },
  { value: 'medium', label: 'Orta', icon: '🦊' },
  { value: 'hard', label: 'Zor', icon: '🐲' },
];

// Before a game on this phone: board size, difficulty, animals.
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
  const space = useBarSpace();
  const [size, setSize] = useState(4);
  const cpu = mode === 'cpu';
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.setup, { paddingTop: space.top, paddingBottom: space.bottom + 90 }]}>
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
        {/* The computer simply takes another color. */}
        <ColorField
          who="p1"
          name={cpu ? 'Senin hayvanın' : '1. oyuncu'}
          settings={settings}
          onSettings={onSettings}
          hideOther={cpu}
        />
        {!cpu && <ColorField who="p2" name="2. oyuncu" settings={settings} onSettings={onSettings} />}
      </ScrollView>
      {/* Always in reach, however long the choices are. */}
      <View style={[styles.start, { bottom: space.bottom }]} pointerEvents="box-none">
        <PrimaryButton label="Başla!" onPress={() => onStart(size)} />
      </View>
      <TopBar title={cpu ? 'Bilgisayara karşı' : 'İki kişi'} onBack={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  setup: { alignSelf: 'center', width: '100%', maxWidth: 480, gap: 12, paddingHorizontal: 14 },
  start: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
