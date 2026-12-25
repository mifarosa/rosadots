import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { PrimaryButton, QuietButton, Segmented } from '../components/Buttons';
import { ColorField, Field } from '../components/Fields';
import { TopBar, useBarSpace } from '../components/TopBar';
import { Txt } from '../components/Txt';
import { SIZE_ANIMALS } from '../config';
import { FONT } from '../fonts';
import { BOARD_SIZES } from '../game';
import { useLook } from '../look';
import { OnlineSession, OnlineSnapshot } from '../online/session';
import { ErrorReason, normalizeCode, ROOM_CODE_LENGTH, TURN_SECONDS } from '../protocol';
import { Settings } from '../theme';

const ERROR_TEXT: Partial<Record<ErrorReason, string>> = {
  bad_message: 'Bir şeyler ters gitti, tekrar dene',
  not_found: 'Böyle bir oda bulunamadı',
  full: 'Bu oda dolu',
  bad_token: 'Oda bulunamadı',
  rate_limited: 'Çok hızlı denedin, biraz bekle',
  server_busy: 'Sunucu şu an dolu, biraz sonra dene',
};

const SIZE_OPTIONS = BOARD_SIZES.map((n) => ({ value: String(n), label: `${n}x${n}`, icon: SIZE_ANIMALS[n] }));
const TIME_OPTIONS = TURN_SECONDS.map((s) => ({ value: String(s), label: s === 0 ? 'Süresiz' : `${s} sn` }));

// Before there is a room: make one, join one by code, or find a stranger.
export function OnlineLobby({
  snap,
  session,
  settings,
  onSettings,
  onBack,
}: {
  snap: OnlineSnapshot;
  session: OnlineSession;
  settings: Settings;
  onSettings: (s: Settings) => void;
  onBack: () => void;
}) {
  const { theme } = useLook();
  const space = useBarSpace();
  const [size, setSize] = useState(6);
  const [turnSeconds, setTurnSeconds] = useState(0);
  const [code, setCode] = useState('');
  const connected = snap.link === 'online';
  const color = settings.p1;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.lobby, { paddingTop: space.top, paddingBottom: space.bottom }]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {!connected && <Txt style={[styles.status, { color: theme.onSky }]}>Sunucuya bağlanılıyor…</Txt>}
        {snap.error && ERROR_TEXT[snap.error] && (
          <Txt big style={styles.error} onPress={session.dismissError}>
            {ERROR_TEXT[snap.error]}
          </Txt>
        )}

        <ColorField who="p1" name="Senin hayvanın" settings={settings} onSettings={onSettings} solo />
        <Field title="Tahta ne kadar büyük olsun?">
          <Segmented value={String(size)} onChange={(v) => setSize(Number(v))} options={SIZE_OPTIONS} />
        </Field>

        <Field title={snap.queued ? 'Rakip aranıyor…' : 'Hemen oynamak ister misin?'}>
          {snap.queued ? (
            <QuietButton label="Vazgeç" onPress={session.cancelQuick} />
          ) : (
            <PrimaryButton label="Hızlı eşleşme" disabled={!connected} onPress={() => session.quick(size, color)} />
          )}
        </Field>

        <Field title="Arkadaşını çağır">
          <Segmented value={String(turnSeconds)} onChange={(v) => setTurnSeconds(Number(v))} options={TIME_OPTIONS} />
          <PrimaryButton
            label="Oda kur"
            disabled={!connected}
            onPress={() => session.create(size, turnSeconds, color)}
          />
        </Field>

        <Field title="Arkadaşının kodu var mı?">
          <TextInput
            value={code}
            onChangeText={(t) => setCode(normalizeCode(t))}
            placeholder="KODU YAZ"
            placeholderTextColor={theme.muted}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={ROOM_CODE_LENGTH}
            style={[styles.input, { color: theme.ink, borderColor: theme.border, backgroundColor: theme.cells[0] }]}
          />
          <PrimaryButton
            label="Koda katıl"
            disabled={!connected || code.length !== ROOM_CODE_LENGTH}
            onPress={() => session.join(code, color)}
          />
        </Field>
      </ScrollView>
      <TopBar title="Online oyun" onBack={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  lobby: {
    flexGrow: 1,
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    gap: 12,
    paddingHorizontal: 14,
  },
  status: { fontSize: 16 },
  error: {
    fontSize: 17,
    textAlign: 'center',
    color: '#ffffff',
    backgroundColor: '#d92436',
    paddingHorizontal: 18,
    borderRadius: 18,
    overflow: 'hidden',
  },
  input: {
    width: 220,
    height: 62,
    borderWidth: 3,
    borderRadius: 20,
    fontFamily: FONT.big,
    fontSize: 26,
    letterSpacing: 4,
    textAlign: 'center',
    padding: 0,
  },
});
