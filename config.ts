import { Level } from './ai';

// Choices made on the setup screen that are not about looks.
export interface GameOptions {
  opponent: 'friend' | 'cpu';
  level: Level;
}

// Board sizes for games on one phone (online rooms use BOARD_SIZES from game.ts).
export const LOCAL_SIZES = [3, 4, 5, 6, 8, 12];

export const DEFAULT_OPTIONS: GameOptions = { opponent: 'friend', level: 'medium' };

// Every board size has an animal, so children who cannot read yet can choose too.
export const SIZE_ANIMALS: Record<number, string> = { 3: '🐜', 4: '🐭', 5: '🐱', 6: '🐶', 8: '🐻', 12: '🐘' };
