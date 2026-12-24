import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/Buttons';
import { useLook } from '../look';
import { COLOR_IDS, PALETTE } from '../theme';

const MASCOTS = ['🐷', '🐳', '🦊', '🐸'];

// An animal that hops now and then.
function Mascot({ emoji, delay }: { emoji: string; delay: number }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const hop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(y, { toValue: -14, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.delay(1400),
      ]),
    );
    hop.start();
    return () => hop.stop();
  }, [y, delay]);
  return <Animated.Text style={[styles.mascot, { transform: [{ translateY: y }] }]}>{emoji}</Animated.Text>;
}

export function Menu({
  onCampaign,
  onCpu,
  onFriend,
  onOnline,
}: {
  onCampaign: () => void;
  onCpu: () => void;
  onFriend: () => void;
  onOnline: () => void;
}) {
  const { theme } = useLook();
  const palette = PALETTE[theme.id];
  return (
    <View style={styles.menu}>
      <View style={styles.mascots}>
        {MASCOTS.map((m, i) => (
          <Mascot key={m} emoji={m} delay={i * 350} />
        ))}
      </View>
      {/* Every letter of the title has its own color. */}
      <Text style={styles.title}>
        {'Rosadots'.split('').map((ch, i) => (
          <Text key={i} style={{ color: palette[COLOR_IDS[i % COLOR_IDS.length]] }}>
            {ch}
          </Text>
        ))}
      </Text>
      <Text style={[styles.subtitle, { color: theme.muted }]}>Noktalar ve Kutular</Text>
      <View style={styles.buttons}>
        <PrimaryButton label="🗺️  Macera" color={palette.turuncu} onPress={onCampaign} />
        <PrimaryButton label="🤖  Bilgisayara karşı" color={palette.mavi} onPress={onCpu} />
        <PrimaryButton label="👥  İki kişi" color={palette.yesil} onPress={onFriend} />
        <PrimaryButton label="🌐  Online" color={palette.mor} onPress={onOnline} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  menu: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  mascots: { flexDirection: 'row', gap: 10, height: 56 },
  mascot: { fontSize: 40 },
  title: { fontSize: 54, fontWeight: '900', letterSpacing: 1 },
  subtitle: { fontSize: 17, fontWeight: '700', marginBottom: 22 },
  buttons: { gap: 14 },
});
