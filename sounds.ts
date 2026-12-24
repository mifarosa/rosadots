import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

// The files are made by tools/makeSounds.ts.
const FILES = {
  tap: require('./assets/sounds/tap.wav'),
  select: require('./assets/sounds/select.wav'),
  draw: require('./assets/sounds/draw.wav'),
  box1: require('./assets/sounds/box1.wav'),
  box2: require('./assets/sounds/box2.wav'),
  box3: require('./assets/sounds/box3.wav'),
  box4: require('./assets/sounds/box4.wav'),
  box5: require('./assets/sounds/box5.wav'),
  hop: require('./assets/sounds/hop.wav'),
  win: require('./assets/sounds/win.wav'),
  end: require('./assets/sounds/end.wav'),
};
export type SoundName = keyof typeof FILES;

let on = true;
const players: Partial<Record<SoundName, AudioPlayer>> = {};

// Loads every sound once, so the first tap is not late. The game respects the
// phone's silent switch and never stops music that is already playing.
export function loadSounds(): void {
  setAudioModeAsync({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  }).catch(() => {});
  for (const name of Object.keys(FILES) as SoundName[]) {
    try {
      players[name] ??= createAudioPlayer(FILES[name], { updateInterval: 60_000 });
    } catch {
      // Without sound the game still works.
    }
  }
}

export function setSoundOn(value: boolean): void {
  on = value;
}

export function play(name: SoundName): void {
  const player = players[name];
  if (!on || !player) return;
  try {
    player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // Without sound the game still works.
  }
}
