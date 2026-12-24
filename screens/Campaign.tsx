import { ComponentRef, useRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { isUnlocked, LEVEL_NAMES, nextStage, Progress, STAGES, totalStars } from '../campaign';
import { edge, QuietButton, tapped } from '../components/Buttons';
import { Stars } from '../components/Stars';
import { Txt } from '../components/Txt';
import { useLook } from '../look';
import { useLoop } from '../motion';
import { SUN } from '../theme';
import { worldFor } from '../worlds';

const BAND = 214; // height of one world on the map
const NODE = 96;
const STEPS = 7; // stones between two stages

// Sideways place of a stage, so the path winds like a snake.
const wind = (i: number, w: number) => w / 2 + Math.sin(i * 1.45) * w * 0.24;

// The player's animal waits next to the stage to play.
function Traveller({ animal, x, y }: { animal: string; x: number; y: number }) {
  const hop = useLoop(true, (v) => [
    Animated.timing(v, { toValue: 1, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    Animated.timing(v, { toValue: 0, duration: 280, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    Animated.delay(600),
  ]);
  const translateY = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -18] });
  return (
    <Animated.Text style={[styles.traveller, { left: x, top: y, transform: [{ translateY }] }]}>{animal}</Animated.Text>
  );
}

// The adventure map: a path of stones through ten worlds, one per stage.
export function Campaign({
  progress,
  onPlay,
  onBack,
}: {
  progress: Progress;
  onPlay: (index: number) => void;
  onBack: () => void;
}) {
  const { theme, animals } = useLook();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const current = nextStage(progress);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const centerY = (i: number) => i * BAND + BAND / 2 + 34;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <QuietButton label="Geri" onPress={onBack} />
        <Txt big style={[styles.title, { color: theme.onSky }]}>
          Macera
        </Txt>
        <View style={[styles.total, { backgroundColor: theme.panel, borderColor: theme.border }]}>
          <Txt big style={[styles.totalText, { color: theme.ink }]}>
            <Text>⭐ </Text>
            {totalStars(progress)}
          </Txt>
        </View>
      </View>
      <ScrollView
        ref={scroll}
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        onLayout={() => scroll.current?.scrollTo({ y: Math.max(0, centerY(current) - 260), animated: false })}
      >
        <View style={[styles.map, { height: STAGES.length * BAND + 60 }]}>
          {/* The worlds: every hill overlaps the world above it. */}
          {STAGES.map((stage, i) => {
            const { hills, things } = worldFor(stage.world, theme.id);
            const r = width * 1.2;
            const x = width / 2 + (i % 2 ? 1 : -1) * width * 0.12;
            const far = Math.sin(i * 1.45) > 0; // the stage is on the right: things go left
            return (
              <View key={stage.world} style={StyleSheet.absoluteFill}>
                <View
                  style={[
                    styles.hill,
                    {
                      width: r * 2,
                      height: r * 2,
                      borderRadius: r,
                      left: x - r,
                      top: i * BAND,
                      backgroundColor: hills[1],
                    },
                  ]}
                />
                <View
                  style={[
                    styles.hill,
                    {
                      width: r * 2,
                      height: r * 2,
                      borderRadius: r,
                      left: x - r + 60,
                      top: i * BAND + 74,
                      backgroundColor: hills[2],
                    },
                  ]}
                />
                <Text style={[styles.thing, { top: i * BAND + 78, fontSize: 48 }, far ? { left: 26 } : { right: 26 }]}>
                  {things[0]}
                </Text>
                <Text style={[styles.thing, { top: i * BAND + 150, fontSize: 32 }, far ? { left: 92 } : { right: 92 }]}>
                  {things[1]}
                </Text>
              </View>
            );
          })}
          <View style={[styles.path, { width: w, left: (width - w) / 2 }]}>
            {STAGES.slice(1).map((_, i) =>
              Array.from({ length: STEPS }, (_, k) => {
                const t = (k + 1) / (STEPS + 1);
                const from = wind(i, w);
                const ease = (1 - Math.cos(t * Math.PI)) / 2;
                return (
                  <View
                    key={`${i}-${k}`}
                    style={[
                      styles.stone,
                      {
                        left: from + (wind(i + 1, w) - from) * ease - 7,
                        top: centerY(i) + BAND * t - 7,
                        backgroundColor: isUnlocked(progress, i + 1) ? SUN : 'rgba(255,255,255,0.6)',
                      },
                    ]}
                  />
                );
              }),
            )}
            {STAGES.map((stage, i) => {
              const open = isUnlocked(progress, i);
              const x = wind(i, w);
              return (
                // The whole block (balloon and name) is the button, so a tap on the name works too.
                <Pressable
                  key={stage.world}
                  disabled={!open}
                  onPress={tapped(() => onPlay(i))}
                  accessibilityRole="button"
                  accessibilityLabel={`Bölüm ${i + 1}, ${stage.name}${open ? '' : ', kilitli'}`}
                  style={[styles.stage, { left: x - 90, top: centerY(i) - NODE / 2 }]}
                >
                  {({ pressed }) => (
                    <>
                      <View
                        style={[
                          styles.node,
                          i === current && open && styles.current,
                          edge(open ? '#ffffff' : '#cfc6e8', pressed),
                        ]}
                      >
                        <Text style={styles.emoji}>{open ? stage.emoji : '🔒'}</Text>
                      </View>
                      <View style={[styles.label, { backgroundColor: theme.panel }]}>
                        <Txt big style={[styles.name, { color: theme.ink }]}>
                          {i + 1}. {stage.name}
                        </Txt>
                        {open && progress[i] > 0 ? (
                          <Stars won={progress[i]} size={17} />
                        ) : (
                          <Txt style={[styles.detail, { color: theme.muted }]}>
                            {stage.size}x{stage.size}, {LEVEL_NAMES[stage.level]}
                          </Txt>
                        )}
                      </View>
                    </>
                  )}
                </Pressable>
              );
            })}
            <Traveller
              animal={animals[0]}
              x={wind(current, w) + (wind(current, w) > w / 2 ? -106 : 54)}
              y={centerY(current) - 30}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    height: 58,
  },
  title: { fontSize: 32 },
  total: { minWidth: 64, alignItems: 'center', paddingHorizontal: 12, borderRadius: 18, borderWidth: 2 },
  totalText: { fontSize: 17 },
  scroll: { flex: 1 },
  map: { overflow: 'hidden' },
  hill: { position: 'absolute' },
  thing: { position: 'absolute' },
  path: { position: 'absolute', top: 0, bottom: 0 },
  stone: { position: 'absolute', width: 14, height: 14, borderRadius: 7 },
  stage: { position: 'absolute', width: 180, alignItems: 'center' },
  node: { width: NODE, height: NODE, borderRadius: NODE / 2, alignItems: 'center', justifyContent: 'center' },
  current: { borderWidth: 5, borderColor: SUN },
  emoji: { fontSize: 50 },
  label: { alignItems: 'center', marginTop: -8, paddingHorizontal: 14, paddingBottom: 3, borderRadius: 18 },
  name: { fontSize: 16, marginBottom: -6 },
  detail: { fontSize: 13 },
  traveller: { position: 'absolute', fontSize: 46 },
});
