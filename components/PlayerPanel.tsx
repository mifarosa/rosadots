import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { GameState, isOver, Move, Player, winner } from '../game';
import { useLook } from '../look';
import { useLoop } from '../motion';
import { textOn } from '../theme';
import { ConfirmButton } from './Buttons';
import { Txt } from './Txt';

// local:  a person on this phone (has a confirm button)
// cpu:    the computer
// remote: a person on another phone, seen from here
export type PanelKind = 'local' | 'cpu' | 'remote';

function panelText(o: {
  state: GameState;
  p: Player;
  kind: PanelKind;
  pending: Move | null;
  missed: boolean;
  offline: boolean;
}): string {
  const { state, p, kind, pending, missed, offline } = o;
  if (isOver(state)) {
    const w = winner(state);
    if (w === 'draw') return 'Berabere!';
    if (kind === 'local') return w === p ? 'Kazandın!' : 'Oyun bitti';
    return w === p ? 'Bu sefer ben kazandım!' : 'Tebrikler, çok iyiydin!';
  }
  if (kind === 'remote' && offline) return 'Bağlantı koptu, bekleniyor…';
  if (state.current !== p) return kind === 'local' ? 'Rakip oynuyor…' : 'Sıra sende!';
  if (kind !== 'local') return 'Hmm, düşünüyorum…';
  if (missed) return 'Çizgiye biraz daha yakın dokun';
  return pending ? 'Bu çizgi mi? Bir daha dokun!' : 'Sıra sende! Bir çizgi seç';
}

export function PlayerPanel({
  p,
  name,
  avatar,
  kind,
  state,
  pending,
  missed,
  flipped,
  offline = false,
  seconds = null,
  onConfirm,
}: {
  p: Player;
  name: string;
  avatar: string; // an emoji
  kind: PanelKind;
  state: GameState;
  pending: Move | null;
  missed: boolean;
  flipped: boolean; // rotate 180 degrees so the player across the table can read it
  offline?: boolean; // a remote player lost the connection
  seconds?: number | null; // time left to move, when there is a limit
  onConfirm: () => void;
}) {
  const { theme, colors, tints } = useLook();
  const active = !isOver(state) && state.current === p;
  const score = state.scores[p];
  // The player to move gets a panel full of color, the other one a quiet card.
  const paper = active ? colors[p] : theme.panel;
  const ink = active ? textOn(colors[p]) : theme.ink;

  // The animal hops while it is its turn...
  const hop = useLoop(active, (v) => [
    Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    Animated.timing(v, { toValue: 0, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    Animated.delay(500),
  ]);
  // ...and the score jumps when a box is won.
  const jump = useRef(new Animated.Value(1)).current;
  const before = useRef(score);
  useEffect(() => {
    if (score > before.current) {
      jump.setValue(1.5);
      Animated.spring(jump, { toValue: 1, friction: 3, tension: 90, useNativeDriver: true }).start();
    }
    before.current = score;
  }, [score, jump]);

  return (
    <View
      style={[
        styles.panel,
        { borderColor: colors[p], backgroundColor: paper },
        flipped && { transform: [{ rotate: '180deg' }] },
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: active ? 'rgba(255,255,255,0.45)' : tints[p] }]}>
        <Animated.Text
          style={[
            styles.animal,
            { transform: [{ translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -9] }) }] },
          ]}
        >
          {avatar}
        </Animated.Text>
      </View>
      <View style={styles.middle}>
        <View style={styles.nameRow}>
          <Txt big style={[styles.name, { color: ink }]} numberOfLines={1}>
            {name}
          </Txt>
          {active && seconds !== null && (
            <View style={[styles.clock, seconds <= 5 && styles.hurry]}>
              <Txt big style={[styles.clockText, seconds <= 5 && styles.hurryText]}>
                {seconds} sn
              </Txt>
            </View>
          )}
        </View>
        <Txt style={[styles.text, { color: ink }]}>{panelText({ state, p, kind, pending, missed, offline })}</Txt>
      </View>
      <Animated.View
        style={[styles.score, { backgroundColor: active ? '#ffffff' : colors[p], transform: [{ scale: jump }] }]}
      >
        <Txt big style={[styles.scoreText, { color: active ? '#2c1a5e' : textOn(colors[p]) }]}>
          {score}
        </Txt>
      </Animated.View>
      {kind === 'local' && <ConfirmButton ink={ink} disabled={!active || pending === null} onPress={onConfirm} />}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignSelf: 'stretch',
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 4,
    borderRadius: 28,
    paddingVertical: 6,
    paddingHorizontal: 9,
  },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  animal: { fontSize: 36 },
  middle: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 20, flexShrink: 1, marginBottom: -5 },
  text: { fontSize: 14, lineHeight: 18 },
  clock: { paddingHorizontal: 8, borderRadius: 12, backgroundColor: '#ffffff' },
  clockText: { fontSize: 14, color: '#2c1a5e' },
  hurry: { backgroundColor: '#d92436' },
  hurryText: { color: '#ffffff' },
  score: {
    minWidth: 48,
    height: 48,
    paddingHorizontal: 8,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: { fontSize: 27 },
});
