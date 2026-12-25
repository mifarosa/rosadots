import { createContext, useContext } from 'react';
import { RoundButton } from './Buttons';

// Whether sounds are on, and how to flip it. App.tsx keeps and saves the choice.
const SoundContext = createContext({ on: true, toggle: () => {} });
export const SoundProvider = SoundContext.Provider;

// Speaker button, on the menu and next to the game's small buttons.
export function SoundButton({ small }: { small?: boolean }) {
  const { on, toggle } = useContext(SoundContext);
  return <RoundButton small={small} mute icon={on ? '🔊' : '🔇'} label="Ses" on={on} onPress={toggle} />;
}
