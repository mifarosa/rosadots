import * as Haptics from 'expo-haptics';

// Small vibrations that make the game feel alive. They are only a bonus: a
// phone without a vibration motor (or a simulator) just does nothing.
const run = (p: Promise<void>) => void p.catch(() => {});

export const feedback = {
  select: () => run(Haptics.selectionAsync()), // a line was selected
  draw: () => run(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)), // a line was drawn
  capture: () => run(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), // a box was won
  finish: () => run(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)), // the game ended
};
