import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { chooseMove } from '../ai';
import { QuietButton } from '../components/Buttons';
import { GameView } from '../components/GameView';
import { ResultAction, ResultCard } from '../components/ResultCard';
import { SoundButton } from '../components/SoundButton';
import { Stage, starsFor } from '../campaign';
import { GameOptions } from '../config';
import { applyMove, isLegal, isOver, Move, newGame, undo, undoTo, winner } from '../game';
import { useLook } from '../look';
import { PALETTE } from '../theme';

// The computer shows its chosen line for a moment before drawing it.
const CPU_THINK_MS = 600;
const CPU_SHOW_MS = 450;

const same = (a: Move, b: Move) => a.kind === b.kind && a.r === b.r && a.c === b.c;

// Set when the game is a stage of the adventure.
export interface CampaignInfo {
  stage: Stage;
  hasNext: boolean;
  onFinish: (stars: number) => void; // called once when the game ends
  onNext: () => void;
  onMap: () => void;
}

// One phone: two people taking turns, or one person against the computer.
export function Game({
  size,
  options,
  campaign,
  onExit,
}: {
  size: number;
  options: GameOptions;
  campaign?: CampaignInfo;
  onExit: () => void;
}) {
  const { theme, animals, animalNames } = useLook();
  const palette = PALETTE[theme.id];
  const vsCpu = options.opponent === 'cpu';
  const [state, setState] = useState(() => newGame(size));
  // Line selected but not confirmed yet (the human's, or the computer's while it "thinks").
  const [pending, setPending] = useState<Move | null>(null);
  // True after a tap that did not land close enough to any line.
  const [missed, setMissed] = useState(false);
  // The result card was put away to look at the board.
  const [hidden, setHidden] = useState(false);

  const over = isOver(state);
  const cpuTurn = vsCpu && !over && state.current === 1;
  const slip = campaign?.stage.slip ?? 0;

  // Computer move: think, show the chosen line, then draw it. Any state change
  // (undo, new game) cancels the timers through the cleanup.
  useEffect(() => {
    if (!cpuTurn) return;
    let draw: ReturnType<typeof setTimeout> | undefined;
    const think = setTimeout(() => {
      const move = chooseMove(state, options.level, Math.random, slip);
      setPending(move);
      draw = setTimeout(() => {
        setPending(null);
        setState(applyMove(state, move));
      }, CPU_SHOW_MS);
    }, CPU_THINK_MS);
    return () => {
      clearTimeout(think);
      if (draw) clearTimeout(draw);
    };
  }, [state, cpuTurn, options.level, slip]);

  // An adventure stage reports its result once, when the game ends.
  const stars = over ? starsFor(state.scores[0], state.scores[1]) : 0;
  const onFinish = useRef(campaign?.onFinish);
  onFinish.current = campaign?.onFinish;
  useEffect(() => {
    if (over) onFinish.current?.(stars);
  }, [over, stars]);

  const confirm = () => {
    if (pending && isLegal(state, pending)) setState(applyMove(state, pending));
    setPending(null);
  };

  // First tap selects a line, tapping the same line again confirms it.
  const onTap = (m: Move) => {
    if (over || cpuTurn) return;
    setMissed(false);
    if (pending && same(pending, m)) confirm();
    else setPending(m);
  };

  const reset = (next: typeof state) => {
    setPending(null);
    setMissed(false);
    setHidden(false);
    setState(next);
  };
  const again = () => reset(newGame(size));

  // In the adventure the computer is the stage's mascot, otherwise a robot.
  // Two people are simply their animals.
  const rival = campaign ? campaign.stage : { name: 'Bilgisayar', emoji: '🤖' };
  const names: [string, string] = vsCpu ? ['Sen', rival.name] : animalNames;
  const faces: [string, string] = vsCpu ? [animals[0], rival.emoji] : animals;

  // What the card at the end of the game says and offers.
  function result(): { hero: string; title: string; stars?: number; party: boolean; actions: ResultAction[] } {
    const w = winner(state);
    const draw = w === 'draw';
    if (!vsCpu) {
      return {
        hero: w === 'draw' || w === null ? '🤝' : faces[w],
        title: w === 'draw' || w === null ? 'Berabere!' : `${names[w]} kazandı!`,
        party: true,
        actions: [
          { label: 'Bir daha!', onPress: again },
          { label: 'Menü', onPress: onExit, quiet: true },
        ],
      };
    }
    const won = w === 0;
    const base = {
      hero: won ? animals[0] : draw ? '🤝' : rival.emoji,
      title: won ? (stars === 3 ? 'Muhteşem!' : 'Harikasın!') : draw ? 'Berabere!' : 'Bir daha dene!',
      party: won,
    };
    if (!campaign) {
      return {
        ...base,
        actions: [
          { label: 'Bir daha!', onPress: again },
          { label: 'Menü', onPress: onExit, quiet: true },
        ],
      };
    }
    const actions: ResultAction[] = [];
    if (won && campaign.hasNext) {
      actions.push({ label: 'Sonraki bölüm', onPress: campaign.onNext });
      actions.push({ label: 'Tekrar oyna', onPress: again, color: palette.mavi });
    } else {
      actions.push({ label: won ? 'Tekrar oyna' : 'Tekrar dene', onPress: again });
    }
    actions.push({ label: 'Harita', onPress: campaign.onMap, quiet: true });
    return { ...base, stars, actions };
  }

  return (
    <View style={styles.fill}>
      <GameView
        state={state}
        pending={pending}
        missed={missed}
        bottom={0}
        kinds={['local', vsCpu ? 'cpu' : 'local']}
        names={names}
        avatars={faces}
        // Face to face: the top panel is upside down, unless the computer sits there.
        flipTop={!vsCpu}
        onTap={onTap}
        onMiss={() => !over && !cpuTurn && setMissed(true)}
        onConfirm={confirm}
        footer={
          <>
            <QuietButton label={campaign ? 'Harita' : 'Menü'} onPress={campaign ? campaign.onMap : onExit} />
            <QuietButton
              label="Geri Al"
              disabled={state.history.length === 0}
              onPress={() => reset(vsCpu ? undoTo(state, 0) : undo(state))}
            />
            <QuietButton label={campaign ? 'Yeniden' : 'Yeni Oyun'} onPress={again} />
            <SoundButton small />
          </>
        }
      />
      {over && !hidden && (
        <ResultCard {...result()} faces={faces} scores={state.scores} onLook={() => setHidden(true)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
