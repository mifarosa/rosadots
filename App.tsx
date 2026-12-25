import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { emptyProgress, parseProgress, Progress, record, STAGES } from './campaign';
import { Scene } from './components/Scene';
import { SoundProvider } from './components/SoundButton';
import { DEFAULT_OPTIONS, GameOptions } from './config';
import { feedback } from './feedback';
import { FONT_FILES } from './fonts';
import { LookProvider, makeLook } from './look';
import { ONLINE_URL } from './online/config';
import { OnlineSession } from './online/session';
import { roomStorage } from './online/storage';
import { Campaign } from './screens/Campaign';
import { Game } from './screens/Game';
import { Menu } from './screens/Menu';
import { Online } from './screens/Online';
import { Setup } from './screens/Setup';
import { loadSounds, setSoundOn } from './sounds';
import { loadJson, PROGRESS_KEY, saveJson, SETTINGS_KEY } from './storage';
import { DEFAULT_SETTINGS, parseSettings, Settings } from './theme';
import { WorldId, worldForSize } from './worlds';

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

const FULL_SCREEN: Screen['name'][] = ['campaign', 'setup', 'online'];

// The scenery behind each screen.
function worldOf(screen: Screen): WorldId {
  switch (screen.name) {
    case 'stage':
      return STAGES[screen.index].world;
    case 'game':
      return worldForSize(screen.size);
    case 'online':
      return 'uzay';
    default:
      return 'cayir';
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [options, setOptions] = useState<GameOptions>(DEFAULT_OPTIONS);
  const [ready, setReady] = useState(false); // saved settings and progress are loaded
  const [fontsLoaded, fontsFailed] = useFonts(FONT_FILES);
  const look = useMemo(() => makeLook(settings), [settings]);
  const session = useMemo(() => new OnlineSession(ONLINE_URL, roomStorage), []);

  useEffect(() => {
    loadSounds();
    Promise.all([loadJson(SETTINGS_KEY), loadJson(PROGRESS_KEY)]).then(([s, p]) => {
      setSettings(parseSettings(s));
      setProgress(parseProgress(p));
      setReady(true);
    });
  }, []);

  useEffect(() => setSoundOn(settings.sound), [settings.sound]);

  const changeSettings = (s: Settings) => {
    setSettings(s);
    void saveJson(SETTINGS_KEY, s);
  };
  const toggleSound = () => {
    const sound = !settings.sound;
    setSoundOn(sound);
    feedback.capture(1); // switching it on can be heard at once
    changeSettings({ ...settings, sound });
  };
  const finishStage = (index: number, stars: number) => {
    if (stars === 0) return;
    const next = record(progress, index, stars);
    setProgress(next);
    void saveJson(PROGRESS_KEY, next);
  };

  // Without the font the game still works, in the phone's own font.
  if (!ready || !(fontsLoaded || fontsFailed)) return null;

  const menu = () => setScreen({ name: 'menu' });
  const map = () => setScreen({ name: 'campaign' });

  return (
    <SafeAreaProvider>
      <LookProvider value={look}>
        <SoundProvider value={{ on: settings.sound, toggle: toggleSound }}>
          <View style={styles.root}>
            <Scene world={worldOf(screen)} bare={screen.name !== 'stage' && screen.name !== 'game'} />
            {/* Scrolling screens run to the edges of the screen; their TopBar keeps clear of the clock. */}
            <SafeAreaView style={styles.root} edges={FULL_SCREEN.includes(screen.name) ? [] : undefined}>
              <StatusBar style={look.theme.statusBar} />
              {screen.name === 'menu' && (
                <Menu
                  progress={progress}
                  settings={settings}
                  onSettings={changeSettings}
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
                    setScreen({
                      name: 'game',
                      size,
                      options: { ...options, opponent: screen.mode === 'cpu' ? 'cpu' : 'friend' },
                    })
                  }
                  onBack={menu}
                />
              )}
              {screen.name === 'game' && <Game size={screen.size} options={screen.options} onExit={menu} />}
              {screen.name === 'online' && (
                <Online session={session} settings={settings} onSettings={changeSettings} onExit={menu} />
              )}
            </SafeAreaView>
          </View>
        </SoundProvider>
      </LookProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
