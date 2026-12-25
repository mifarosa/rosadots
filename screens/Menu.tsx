import { useRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { nextStage, Progress, STAGES } from '../campaign';
import { Tile } from '../components/Buttons';
import { Logo } from '../components/Logo';
import { SoundButton } from '../components/SoundButton';
import { ThemeButton } from '../components/ThemeButton';
import { Txt } from '../components/Txt';
import { feedback } from '../feedback';
import { useLook } from '../look';
import { useLoop } from '../motion';
import { ANIMAL_NAMES, COLOR_ANIMALS, COLOR_IDS, ColorId, PALETTE, Settings } from '../theme';

// An animal on the meadow. It hops now and then, and does a flip when tapped.
function Animal({ id, size, delay }: { id: ColorId; size: number; delay: number }) {
  const hop = useLoop(true, (v) => [
    Animated.delay(delay),
    Animated.timing(v, { toValue: 1, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    Animated.timing(v, { toValue: 0, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    Animated.delay(2600 - delay),
  ]);
  const flip = useRef(new Animated.Value(0)).current;
  const onPress = () => {
    feedback.hop();
    flip.setValue(0);
    Animated.timing(flip, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };
  return (
    <Pressable onPress={onPress} accessibilityLabel={ANIMAL_NAMES[id]} hitSlop={6}>
      <Animated.Text
        style={[
          {
            fontSize: size,
            transform: [
              { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -16] }) },
              { translateY: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -90, 0] }) },
              { rotate: flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
            ],
          },
        ]}
      >
        {COLOR_ANIMALS[id]}
      </Animated.Text>
    </Pressable>
  );
}

export function Menu({
  progress,
  settings,
  onSettings,
  onCampaign,
  onCpu,
  onFriend,
  onOnline,
}: {
  progress: Progress;
  settings: Settings;
  onSettings: (s: Settings) => void;
  onCampaign: () => void;
  onCpu: () => void;
  onFriend: () => void;
  onOnline: () => void;
}) {
  const { theme } = useLook();
  const palette = PALETTE[theme.id];
  const { width } = useWindowDimensions();
  const next = nextStage(progress);
  return (
    <ScrollView contentContainerStyle={styles.menu}>
      <View style={styles.switches}>
        <ThemeButton settings={settings} onSettings={onSettings} />
        <SoundButton />
      </View>
      <View style={styles.title}>
        <Logo size={Math.min(84, width * 0.18)} />
        <Txt big style={[styles.subtitle, { color: theme.onSky }]}>
          Noktaları birleştir, kutuları kap!
        </Txt>
      </View>
      <View style={styles.tiles}>
        <Tile
          wide
          icon={STAGES[next].emoji}
          label="Macera"
          hint={`Bölüm ${next + 1}: ${STAGES[next].name}`}
          color={palette.turuncu}
          onPress={onCampaign}
        />
        <View style={styles.pair}>
          <Tile icon="🤖" label="Bilgisayar" color={palette.mavi} onPress={onCpu} />
          <Tile icon="👫" label="İki kişi" color={palette.pembe} onPress={onFriend} />
        </View>
        <Tile wide icon="🚀" label="Online" hint="Uzaktaki arkadaşınla" color={palette.mor} onPress={onOnline} />
      </View>
      <View style={styles.animals}>
        {COLOR_IDS.map((id, i) => (
          <Animal key={id} id={id} size={Math.min(44, width / 10)} delay={i * 380} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  menu: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 18,
    gap: 18,
  },
  switches: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between' },
  title: { alignItems: 'center' },
  subtitle: { fontSize: 19, marginTop: -8 },
  tiles: { alignSelf: 'stretch', maxWidth: 460, gap: 14 },
  pair: { flexDirection: 'row', gap: 14 },
  animals: { flexDirection: 'row', gap: 8 },
});
