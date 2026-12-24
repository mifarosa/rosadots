import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLook } from '../look';
import { shade, textOn } from '../theme';

// A chunky button with a thick darker edge that sinks when pressed.
function Chunky({
  color,
  disabled,
  onPress,
  style,
  children,
}: {
  color: string;
  disabled?: boolean;
  onPress: () => void;
  style: object;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        style,
        {
          backgroundColor: color,
          borderBottomColor: shade(color, 0.3),
          borderBottomWidth: pressed ? 2 : 6,
          transform: [{ translateY: pressed ? 4 : 0 }],
        },
        disabled && styles.disabled,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  color,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string; // defaults to player 1's color
}) {
  const { colors } = useLook();
  const base = color ?? colors[0];
  return (
    <Chunky color={base} disabled={disabled} onPress={onPress} style={styles.primary}>
      <Text style={[styles.primaryText, { color: textOn(base) }]}>{label}</Text>
    </Chunky>
  );
}

// Big rounded "draw" button painted in a player's color.
export function ConfirmButton({
  color,
  onPress,
  disabled,
}: {
  color: string;
  onPress: () => void;
  disabled: boolean;
}) {
  return (
    <Chunky color={color} disabled={disabled} onPress={onPress} style={styles.confirm}>
      <Text style={[styles.confirmText, { color: textOn(color) }]}>✓ Çiz</Text>
    </Chunky>
  );
}

// Small outlined button for secondary actions.
export function QuietButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { theme } = useLook();
  return (
    <Pressable
      disabled={disabled}
      style={({ pressed }) => [
        styles.quiet,
        { borderColor: theme.border },
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <Text style={[styles.quietText, { color: theme.muted }]}>{label}</Text>
    </Pressable>
  );
}

// Pick one of a few options, shown side by side; the chosen one is filled in.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  const { theme, colors } = useLook();
  return (
    <View style={styles.segRow}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[
              styles.seg,
              on
                ? { backgroundColor: colors[0], borderColor: shade(colors[0], 0.3) }
                : { backgroundColor: theme.panel, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.segText, { color: on ? textOn(colors[0]) : theme.ink }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  primary: { width: 270, height: 62, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 20, fontWeight: '800' },
  confirm: { height: 54, paddingHorizontal: 22, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  confirmText: { fontSize: 19, fontWeight: '800' },
  quiet: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5 },
  quietText: { fontWeight: '700', fontSize: 13 },
  segRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  seg: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4 },
  segText: { fontSize: 16, fontWeight: '800' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.35 },
});
