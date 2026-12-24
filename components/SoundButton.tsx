import { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useLook } from '../look';

// Whether sounds are on, and how to flip it. App.tsx keeps and saves the choice.
const SoundContext = createContext({ on: true, toggle: () => {} });
export const SoundProvider = SoundContext.Provider;

// Round speaker button, on the menu and next to the game's small buttons.
export function SoundButton() {
  const { theme } = useLook();
  const { on, toggle } = useContext(SoundContext);
  return (
    <Pressable
      onPress={toggle}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel="Ses"
      accessibilityState={{ checked: on }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.panel, borderColor: theme.border },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.icon, !on && styles.off]}>{on ? '🔊' : '🔇'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 17 },
  off: { opacity: 0.6 },
  pressed: { opacity: 0.7 },
});
