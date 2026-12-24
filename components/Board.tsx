import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, GestureResponderEvent, Pressable, StyleSheet, View } from 'react-native';
import { adjacentBoxes, Cell, GameState, Move } from '../game';
import { useLook } from '../look';
import { useLoop, usePop } from '../motion';
import { pickMove } from '../pickMove';
import { PALETTE, shade, SUN } from '../theme';
import { DotFace } from './DotFace';

interface Line {
  m: Move;
  owner: Cell;
}

// Every line of the board, free ones first so drawn lines paint on top of the
// guides where they meet at a dot.
function allLines(s: GameState): Line[] {
  const toLines = (rows: Cell[][], kind: 'h' | 'v') =>
    rows.flatMap((row, r) => row.map((owner, c) => ({ m: { kind, r, c } as Move, owner })));
  const lines = [...toLines(s.h, 'h'), ...toLines(s.v, 'v')];
  return lines.sort((a, b) => Number(b.owner === null) - Number(a.owner === null));
}

const key = (m: Move) => `${m.kind}${m.r}-${m.c}`;

interface Grid {
  rows: number;
  cols: number;
  cell: number;
  pad: number;
}

// Candy-colored tiles of the empty boxes. They never change during a game.
const Tiles = memo(function Tiles({ rows, cols, cell, pad, gap, cells }: Grid & { gap: number; cells: string[] }) {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => (
      <View
        key={`${r}-${c}`}
        style={{
          position: 'absolute',
          left: pad + c * cell + gap,
          top: pad + r * cell + gap,
          width: cell - gap * 2,
          height: cell - gap * 2,
          borderRadius: cell * 0.16,
          backgroundColor: cells[(r * 2 + c) % cells.length],
        }}
      />
    )),
  );
});

const Dots = memo(function Dots({ rows, cols, cell, pad, dot, color }: Grid & { dot: number; color: string }) {
  return Array.from({ length: rows + 1 }, (_, r) =>
    Array.from({ length: cols + 1 }, (_, c) => (
      <View
        key={`${r}-${c}`}
        style={{
          position: 'absolute',
          left: pad + c * cell - dot,
          top: pad + r * cell - dot,
          width: dot * 2,
          height: dot * 2,
          borderRadius: dot,
          backgroundColor: color,
        }}
      />
    )),
  );
});

// A won box: the winner's animal moves in.
function Home({ frame, color, face, size }: { frame: object; color: string; face: string; size: number }) {
  const pop = usePop(0, 4);
  const rotate = pop.interpolate({ inputRange: [0, 1], outputRange: ['-25deg', '0deg'] });
  return (
    <Animated.View
      style={[styles.home, frame, { borderRadius: size * 0.16, backgroundColor: color, transform: [{ scale: pop }] }]}
    >
      <View style={[styles.window, { width: size * 0.78, height: size * 0.78, borderRadius: size * 0.39 }]} />
      <Animated.Text style={[styles.face, { fontSize: size * 0.56, transform: [{ rotate }] }]}>{face}</Animated.Text>
    </Animated.View>
  );
}

const SPARKS = [...Object.values(PALETTE.light), SUN, '#ffffff', PALETTE.light.pembe, SUN];

// Sparks that fly out of a box that was just won.
function Burst({ x, y, reach }: { x: number; y: number; reach: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const fly = Animated.timing(t, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    fly.start();
    return () => fly.stop();
  }, [t]);
  return SPARKS.map((color, i) => {
    const angle = (i / SPARKS.length) * Math.PI * 2;
    const far = reach * (i % 2 ? 1 : 0.7);
    const size = Math.max(6, reach * 0.14);
    return (
      <Animated.View
        key={i}
        style={{
          position: 'absolute',
          left: x - size / 2,
          top: y - size / 2,
          width: size,
          height: size,
          borderRadius: i % 3 ? size / 2 : 2,
          backgroundColor: color,
          opacity: t.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
          transform: [
            { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * far] }) },
            { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * far] }) },
          ],
        }}
      />
    );
  });
}

// The newest line grows from one dot to the other.
function NewLine({ kind, style }: { kind: 'h' | 'v'; style: object }) {
  const grow = usePop(0, 7);
  return (
    <Animated.View
      style={[
        styles.abs,
        style,
        kind === 'h'
          ? { transformOrigin: 'left', transform: [{ scaleX: grow }] }
          : { transformOrigin: 'top', transform: [{ scaleY: grow }] },
      ]}
    />
  );
}

// The selected line pulses until it is confirmed.
function Pending({ halo, line }: { halo: object; line: object }) {
  const pulse = useLoop(true, (v) => [
    Animated.timing(v, { toValue: 1, duration: 420, useNativeDriver: true }),
    Animated.timing(v, { toValue: 0, duration: 420, useNativeDriver: true }),
  ]);
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] });
  return (
    <>
      <Animated.View style={[styles.abs, halo, { opacity }]} />
      <View style={[styles.abs, line]} />
    </>
  );
}

export function Board({
  state,
  size,
  faces,
  pending,
  onTap,
  onMiss,
}: {
  state: GameState;
  size: number;
  faces: [string, string]; // the emoji that moves into a won box, per player
  pending: Move | null;
  onTap: (m: Move) => void;
  onMiss: () => void;
}) {
  const { theme, colors, tints } = useLook();
  const { rows, cols } = state;
  const dot = Math.max(5, Math.min(12, size / (cols * 6)));
  const pad = dot + 4;
  const cell = Math.floor((size - pad * 2) / Math.max(rows, cols));
  const thick = Math.max(5, Math.min(13, cell / 5));
  const guide = Math.max(2, thick * 0.4);
  const grid = { rows, cols, cell, pad };

  // Rectangle of a line with thickness `t`, centered on the line.
  const rect = (m: Move, t: number) =>
    m.kind === 'h'
      ? { left: pad + m.c * cell, top: pad + m.r * cell - t / 2, width: cell, height: t, borderRadius: t / 2 }
      : { left: pad + m.c * cell - t / 2, top: pad + m.r * cell, width: t, height: cell, borderRadius: t / 2 };

  // Where the finger touched down. Some platforms (the web) report no position
  // when the press ends, so this is the fallback.
  const touchDown = useRef<{ x: number; y: number } | null>(null);
  const onPressIn = (e: GestureResponderEvent) => {
    touchDown.current = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
  };
  const onPress = (e: GestureResponderEvent) => {
    const end = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
    const at = Number.isFinite(end.x) && Number.isFinite(end.y) ? end : touchDown.current;
    const m = at && pickMove(state, at.x - pad, at.y - pad, cell);
    if (m) onTap(m);
    else onMiss();
  };

  const last = state.history[state.history.length - 1];
  const justWon = last ? adjacentBoxes(state, last).filter(([r, c]) => state.owner[r][c] !== null) : [];
  // The two dots at the ends of the selected line wake up.
  const awake = pending
    ? [[pending.r, pending.c], pending.kind === 'h' ? [pending.r, pending.c + 1] : [pending.r + 1, pending.c]]
    : [];
  const faceSize = Math.min(cell * 0.62, dot * 3);

  return (
    <View style={{ width: cell * cols + pad * 2, height: cell * rows + pad * 2 }}>
      {/* Visual layer: never receives touches, so tap coordinates stay exact. */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Tiles {...grid} gap={thick / 2} cells={theme.cells} />
        {state.owner.map((row, r) =>
          row.map((o, c) =>
            o === null ? null : (
              <Home
                key={`b${r}-${c}`}
                frame={{ left: pad + c * cell, top: pad + r * cell, width: cell, height: cell }}
                color={colors[o]}
                face={faces[o]}
                size={cell}
              />
            ),
          ),
        )}
        {allLines(state).map(({ m, owner }) =>
          owner === null ? (
            <View key={key(m)} style={[styles.abs, rect(m, guide), { backgroundColor: theme.guide }]} />
          ) : last && key(last) === key(m) ? (
            <NewLine
              key={`new${state.history.length}`}
              kind={m.kind}
              style={{ ...rect(m, thick), backgroundColor: shade(colors[owner], 0.12) }}
            />
          ) : (
            <View key={key(m)} style={[styles.abs, rect(m, thick), { backgroundColor: shade(colors[owner], 0.12) }]} />
          ),
        )}
        {pending && (
          <Pending
            key={key(pending)}
            halo={{ ...rect(pending, thick * 3), backgroundColor: tints[state.current] }}
            line={{ ...rect(pending, thick * 1.3), backgroundColor: colors[state.current] }}
          />
        )}
        <Dots {...grid} dot={dot} color={theme.ink} />
        {awake.map(([r, c]) => (
          <View
            key={`a${r}-${c}`}
            style={[styles.abs, { left: pad + c * cell - faceSize / 2, top: pad + r * cell - faceSize / 2 }]}
          >
            <DotFace size={faceSize} color={colors[state.current]} />
          </View>
        ))}
        {justWon.map(([r, c]) => (
          <Burst
            key={`s${state.history.length}-${r}-${c}`}
            x={pad + (c + 0.5) * cell}
            y={pad + (r + 0.5) * cell}
            reach={Math.max(44, cell * 0.95)}
          />
        ))}
      </View>
      {/* Touch layer on top. */}
      <Pressable style={StyleSheet.absoluteFill} onPressIn={onPressIn} onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  home: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  window: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.4)' },
  face: { includeFontPadding: false },
});
