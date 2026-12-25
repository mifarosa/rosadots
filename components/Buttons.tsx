import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { feedback } from '../feedback';
import { useLook } from '../look';
import { shade, SUN, textOn } from '../theme';
import { Txt } from './Txt';

// The thick darker edge of a chunky button, which sinks when pressed. It is a
// hard shadow, not a border: a one-sided border does not follow round corners
// on iPhone. `ring` adds an outline around the button.
export const edge = (color: string, pressed: boolean, ring?: string) => {
  const down = pressed ? 2 : 6;
  const dark = shade(color, 0.28);
  return {
    backgroundColor: color,
    marginBottom: 6,
    boxShadow: ring
      ? `0px 0px 0px 5px ${ring}, 0px ${down}px 0px 5px ${shade(ring, 0.28)}`
      : `0px ${down}px 0px ${dark}`,
    transform: [{ translateY: pressed ? 4 : 0 }],
  };
};

// Runs a button's action with the tap sound.
export const tapped = (action: () => void) => () => {
  feedback.tap();
  action();
};

function Chunky({
  color,
  disabled,
  mute,
  onPress,
  style,
  label,
  children,
}: {
  color: string;
  disabled?: boolean;
  mute?: boolean; // the action makes its own sound
  onPress: () => void;
  style: object;
  label?: string; // for screen readers, when the content is more than one text
  children: ReactNode;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={mute ? onPress : tapped(onPress)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [style, edge(color, pressed), disabled && styles.disabled]}
    >
      {children}
    </Pressable>
  );
}

// The yellow "do it" button; other colors for a second choice next to it.
export function PrimaryButton({
  label,
  onPress,
  disabled,
  color = SUN,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
}) {
  return (
    <Chunky color={color} disabled={disabled} onPress={onPress} style={styles.primary}>
      <Txt big style={[styles.primaryText, { color: textOn(color) }]}>
        {label}
      </Txt>
    </Chunky>
  );
}

// The "draw" button of a player. Without a selected line it is only a quiet
// shape on the panel; `ink` is the panel's text color.
export function ConfirmButton({ onPress, disabled, ink }: { onPress: () => void; disabled: boolean; ink: string }) {
  if (disabled) {
    return (
      <View style={[styles.confirm, styles.confirmOff, { borderColor: ink }]} accessibilityElementsHidden>
        <Txt big style={[styles.confirmText, { color: ink }]}>
          Çiz!
        </Txt>
      </View>
    );
  }
  return (
    <Chunky mute color={SUN} onPress={onPress} style={styles.confirm}>
      <Txt big style={[styles.confirmText, { color: textOn(SUN) }]}>
        Çiz!
      </Txt>
    </Chunky>
  );
}

// A big picture button for the menu.
export function Tile({
  icon,
  label,
  hint,
  color,
  wide,
  onPress,
}: {
  icon: string;
  label: string;
  hint?: string;
  color: string;
  wide?: boolean; // picture beside the text instead of above it
  onPress: () => void;
}) {
  const ink = textOn(color);
  return (
    <Chunky
      color={color}
      onPress={onPress}
      label={hint ? `${label}, ${hint}` : label}
      style={wide ? styles.wideTile : styles.tile}
    >
      <Text style={wide ? styles.wideIcon : styles.tileIcon}>{icon}</Text>
      <View style={wide ? styles.wideText : undefined}>
        <Txt big style={[wide ? styles.wideLabel : styles.tileLabel, { color: ink }]}>
          {label}
        </Txt>
        {hint && <Txt style={[styles.hint, { color: ink }]}>{hint}</Txt>}
      </View>
    </Chunky>
  );
}

// Small button for secondary actions.
export function QuietButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const { theme } = useLook();
  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.quiet,
        { backgroundColor: theme.panel, borderColor: theme.border },
        disabled && styles.quietOff,
        pressed && styles.pressed,
      ]}
      onPress={tapped(onPress)}
    >
      <Txt style={[styles.quietText, { color: theme.ink }]}>{label}</Txt>
    </Pressable>
  );
}

// Round on/off button with a picture.
export function RoundButton({
  icon,
  label,
  on,
  small,
  mute,
  onPress,
}: {
  icon: string;
  label: string;
  on: boolean;
  small?: boolean;
  mute?: boolean; // the action makes its own sound
  onPress: () => void;
}) {
  const { theme } = useLook();
  const size = small ? 36 : 50;
  return (
    <Pressable
      onPress={mute ? onPress : tapped(onPress)}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      style={({ pressed }) => [
        styles.round,
        { width: size, height: size, borderRadius: size / 2 },
        small
          ? { backgroundColor: theme.panel, borderWidth: 2, borderColor: theme.border }
          : edge(theme.panel, pressed),
      ]}
    >
      <Text style={{ fontSize: size * 0.48 }}>{icon}</Text>
    </Pressable>
  );
}

// Pick one of a few options, shown side by side; the chosen one is filled in.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ value: T; label: string; icon?: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  const { theme, colors } = useLook();
  return (
    <View style={styles.segRow}>
      {options.map((o, i) => {
        const on = o.value === value;
        const candy = theme.cells[i % theme.cells.length];
        return (
          <Pressable
            key={o.value}
            onPress={tapped(() => onChange(o.value))}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={({ pressed }) => [
              styles.seg,
              options.length === 4 && styles.narrow,
              edge(on ? colors[0] : candy, pressed),
            ]}
          >
            {o.icon && <Text style={styles.segIcon}>{o.icon}</Text>}
            <Txt big style={[styles.segText, { color: on ? textOn(colors[0]) : theme.ink }]}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  primary: { width: 264, height: 66, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 24 },
  confirm: { height: 56, paddingHorizontal: 20, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  confirmOff: { paddingHorizontal: 14, borderWidth: 2, borderStyle: 'dashed', opacity: 0.45, marginBottom: 6 },
  confirmText: { fontSize: 22 },
  round: { alignItems: 'center', justifyContent: 'center' },
  tile: { flex: 1, height: 122, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  tileIcon: { fontSize: 46 },
  tileLabel: { fontSize: 20, textAlign: 'center' },
  wideTile: {
    alignSelf: 'stretch',
    height: 104,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 14,
  },
  wideIcon: { fontSize: 54 },
  wideText: { flex: 1 },
  wideLabel: { fontSize: 28, marginBottom: -8 },
  hint: { fontSize: 16 },
  quiet: { paddingVertical: 5, paddingHorizontal: 14, borderRadius: 18, borderWidth: 2 },
  quietText: { fontSize: 14 },
  quietOff: { opacity: 0.45 },
  segRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  seg: {
    minWidth: 84,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignItems: 'center',
  },
  narrow: { minWidth: 72, paddingHorizontal: 6 },
  segIcon: { fontSize: 30 },
  segText: { fontSize: 17 },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
});
