import { ReactNode, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { feedback } from '../feedback';
import { GameState, isOver, Move, Player } from '../game';
import { useLook } from '../look';
import { Board } from './Board';
import { PanelKind, PlayerPanel } from './PlayerPanel';

// The game screen shared by local, computer and online play: two player
// panels with the board between them and a footer. It only draws; the parent
// owns the game state and decides what a tap means.
export function GameView({
  state,
  pending,
  missed,
  bottom,
  kinds,
  names,
  avatars,
  flipTop,
  clock = null,
  offline = [false, false],
  banner,
  footer,
  onTap,
  onMiss,
  onConfirm,
}: {
  state: GameState;
  pending: Move | null;
  missed: boolean;
  bottom: Player; // whose panel sits at the bottom of the screen
  kinds: [PanelKind, PanelKind]; // per player
  names: [string, string]; // per player
  avatars?: [string, string]; // per player; each color's animal by default
  flipTop: boolean; // turn the top panel upside down (two people around one phone)
  clock?: { player: Player; seconds: number } | null;
  offline?: [boolean, boolean];
  banner?: ReactNode; // optional strip between the board and the bottom panel
  footer: ReactNode;
  onTap: (m: Move) => void;
  onMiss: () => void;
  onConfirm: () => void;
}) {
  const { theme, animals } = useLook();
  // Free space between the two panels, measured at layout time.
  const [area, setArea] = useState({ w: 0, h: 0 });
  const boardSize = Math.min(area.w, area.h) - 8;

  // Little vibrations: a line selected, a line drawn, a box won, game over.
  const moves = state.history.length;
  const boxes = state.scores[0] + state.scores[1];
  const before = useRef({ moves, boxes, over: isOver(state) });
  useEffect(() => {
    const prev = before.current;
    const over = isOver(state);
    if (moves > prev.moves) {
      if (over) feedback.finish();
      else if (boxes > prev.boxes) feedback.capture();
      else feedback.draw();
    }
    before.current = { moves, boxes, over };
  }, [moves, boxes, state]);
  useEffect(() => {
    if (pending) feedback.select();
  }, [pending]);

  const faces = avatars ?? animals;
  const panel = (p: Player, flipped: boolean) => (
    <PlayerPanel
      p={p}
      name={names[p]}
      avatar={faces[p]}
      kind={kinds[p]}
      state={state}
      pending={pending}
      missed={missed}
      flipped={flipped}
      offline={offline[p]}
      seconds={clock?.player === p ? clock.seconds : null}
      onConfirm={onConfirm}
    />
  );

  return (
    <View style={styles.game}>
      {panel((1 - bottom) as Player, flipTop)}
      <View
        style={styles.boardArea}
        onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      >
        {boardSize > 0 && (
          <View style={[styles.card, { backgroundColor: theme.panel, borderColor: theme.border }]}>
            <Board state={state} size={boardSize - 16} pending={pending} onTap={onTap} onMiss={onMiss} />
          </View>
        )}
      </View>
      {banner}
      {panel(bottom, false)}
      <View style={styles.footer}>{footer}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  game: { flex: 1, alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6, gap: 6 },
  boardArea: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  // The board sits on a rounded "sheet of paper".
  card: { padding: 8, borderRadius: 24, borderWidth: 2, borderBottomWidth: 5 },
  // Extra space above keeps the quiet buttons away from the bottom panel.
  footer: { flexDirection: 'row', gap: 10, marginTop: 14, marginBottom: 6 },
});
