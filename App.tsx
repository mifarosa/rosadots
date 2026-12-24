import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { emptyProgress, parseProgress, Progress, record, STAGES } from './campaign';
import { DEFAULT_OPTIONS, GameOptions } from './config';
import { LookProvider, makeLook } from './look';
import { ONLINE_URL } from './online/config';
import { OnlineSession } from './online/session';
import { roomStorage } from './online/storage';
import { Campaign } from './screens/Campaign';
import { Game } from './screens/Game';
import { Menu } from './screens/Menu';
import { Online } from './screens/Online';
import { Setup } from './screens/Setup';
import { loadJson, PROGRESS_KEY, saveJson, SETTINGS_KEY } from './storage';
import { DEFAULT_SETTINGS, parseSettings, Settings } from './theme';

// menu -> campaign map -> stage
// menu -> setup (board, difficulty, colors) -> game      (against the computer, or two people)
// menu -> online
type Screen =
  | { name: 'menu' }
  | { name: 'campaign' }
  | { name: 'stage'; index: number }
  | { name: 'setup'; mode: 'cpu' | 'friend' }
  | { name: 'game'; size: number; options: GameOptions }
  | { name: 'online' };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [options, setOptions] = useState<GameOptions>(DEFAULT_OPTIONS);
  const [ready, setReady] = useState(false); // saved settings and progress are loaded
  const look = useMemo(() => makeLook(settings), [settings]);
  const session = useMemo(() => new OnlineSession(ONLINE_URL, roomStorage), []);

  useEffect(() => {
    Promise.all([loadJson(SETTINGS_KEY), loadJson(PROGRESS_KEY)]).then(([s, p]) => {
      setSettings(parseSettings(s));
      setProgress(parseProgress(p));
      setReady(true);
    });
  }, []);

  const changeSettings = (s: Settings) => {
    setSettings(s);
    void saveJson(SETTINGS_KEY, s);
  };
  const finishStage = (index: number, stars: number) => {
    if (stars === 0) return;
    const next = record(progress, index, stars);
    setProgress(next);
    void saveJson(PROGRESS_KEY, next);
  };

  if (!ready) return null;

  const menu = () => setScreen({ name: 'menu' });
  const map = () => setScreen({ name: 'campaign' });

  return (
    <SafeAreaProvider>
      <LookProvider value={look}>
        <SafeAreaView style={[styles.root, { backgroundColor: look.theme.bg }]}>
          <StatusBar style={look.theme.statusBar} />
          {screen.name === 'menu' && (
            <Menu
              onCampaign={map}
              onCpu={() => setScreen({ name: 'setup', mode: 'cpu' })}
              onFriend={() => setScreen({ name: 'setup', mode: 'friend' })}
              onOnline={() => setScreen({ name: 'online' })}
            />
          )}
          {screen.name === 'campaign' && (
            <Campaign progress={progress} onPlay={(index) => setScreen({ name: 'stage', index })} onBack={menu} />
          )}
          {screen.name === 'stage' && (
            // The key restarts the game when the next stage (or the same one again) starts.
            <Game
              key={screen.index}
              size={STAGES[screen.index].size}
              options={{ opponent: 'cpu', level: STAGES[screen.index].level }}
              campaign={{
                stage: STAGES[screen.index],
                hasNext: screen.index + 1 < STAGES.length,
                onFinish: (stars) => finishStage(screen.index, stars),
                onNext: () => setScreen({ name: 'stage', index: screen.index + 1 }),
                onMap: map,
              }}
              onExit={map}
            />
          )}
          {screen.name === 'setup' && (
            <Setup
              mode={screen.mode}
              settings={settings}
              options={options}
              onSettings={changeSettings}
              onOptions={setOptions}
              onStart={(size) =>
                setScreen({ name: 'game', size, options: { ...options, opponent: screen.mode === 'cpu' ? 'cpu' : 'friend' } })
              }
              onBack={menu}
            />
          )}
          {screen.name === 'game' && <Game size={screen.size} options={screen.options} onExit={menu} />}
          {screen.name === 'online' && (
            <Online session={session} settings={settings} onSettings={changeSettings} onExit={menu} />
          )}
        </SafeAreaView>
      </LookProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
