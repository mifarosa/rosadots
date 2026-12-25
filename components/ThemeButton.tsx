import { Settings } from '../theme';
import { RoundButton } from './Buttons';

// Switches between the day and the night version of the worlds.
export function ThemeButton({ settings, onSettings }: { settings: Settings; onSettings: (s: Settings) => void }) {
  const night = settings.theme === 'dark';
  return (
    <RoundButton
      icon={night ? '🌙' : '☀️'}
      label="Gece"
      on={night}
      onPress={() => onSettings({ ...settings, theme: night ? 'light' : 'dark' })}
    />
  );
}
