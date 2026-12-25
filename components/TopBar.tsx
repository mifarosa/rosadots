import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLook } from '../look';
import { shade } from '../theme';
import { QuietButton } from './Buttons';
import { Txt } from './Txt';

const BAR = 56;

// How much room a scrolling screen leaves for the bar above and the phone's
// own strip below. The content itself runs behind both.
export function useBarSpace() {
  const { top, bottom } = useSafeAreaInsets();
  return { top: top + BAR + 14, bottom: bottom + 14 };
}

// The bar of the scrolling screens. It lies over the content and covers the
// clock area too, so cards slide under it instead of being cut off in the sky.
export function TopBar({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  const { theme } = useLook();
  const { top } = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        { paddingTop: top, height: top + BAR, backgroundColor: theme.panel },
        { boxShadow: `0px 5px 0px ${shade(theme.border, 0.06)}` },
      ]}
    >
      <View style={styles.side}>
        <QuietButton label="Geri" onPress={onBack} />
      </View>
      <Txt big style={[styles.title, { color: theme.ink }]} numberOfLines={1} adjustsFontSizeToFit>
        {title}
      </Txt>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  side: { width: 66, alignItems: 'flex-start' },
  right: { alignItems: 'flex-end' },
  title: { flex: 1, fontSize: 24, textAlign: 'center' },
});
