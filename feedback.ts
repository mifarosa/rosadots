import * as Haptics from 'expo-haptics';
import { play, SoundName } from './sounds';

// What a player hears and feels for everything that happens. Vibration is only
// a bonus: a phone without a motor (or a simulator) just does nothing.
const buzz = (p: Promise<void>) => void p.catch(() => {});

// Box after box in one turn climbs a ladder of five sounds.
const boxSound = (streak: number) => `box${Math.min(Math.max(streak, 1), 5)}` as SoundName;

export const feedback = {
  // a button
  tap: () => play('tap'),
  // a line was selected
  select: () => {
    play('select');
    buzz(Haptics.selectionAsync());
  },
  // a line was drawn
  draw: () => {
    play('draw');
    buzz(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  },
  // boxes were won: `streak` of them in this turn so far
  capture: (streak: number) => {
    play(boxSound(streak));
    buzz(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  },
  // the game ended; `happy` when somebody on this phone won
  finish: (happy: boolean) => {
    play(happy ? 'win' : 'end');
    buzz(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
  },
  // a star of the result card popped in (0, 1, 2)
  star: (index: number) => play(boxSound(index * 2 + 1)),
  // an animal does a flip
  hop: () => {
    play('hop');
    buzz(Haptics.selectionAsync());
  },
};
