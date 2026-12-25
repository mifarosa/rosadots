import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLook } from '../look';
import { ANIMAL_NAMES, COLOR_ANIMALS, COLOR_IDS, PALETTE, pickColor, Settings } from '../theme';
import { tapped } from './Buttons';
import { Txt } from './Txt';

// A titled group of choices on a card.
export function Field({ title, children }: { title: string; children: ReactNode }) {
  const { theme } = useLook();
  return (
    <View style={[styles.field, { backgroundColor: theme.panel, borderColor: theme.border }]}>
      <Txt big style={[styles.title, { color: theme.ink }]}>
        {title}
      </Txt>
      {children}
    </View>
  );
}

// Choose a player's color, which is also the player's animal. One held by the
// other player shows that player's number; tapping it swaps the two.
export function ColorField({
  who,
  name,
  settings,
  onSettings,
  solo,
  hideOther,
}: {
  who: 'p1' | 'p2';
  name: string;
  settings: Settings;
  onSettings: (s: Settings) => void;
  hideOther?: boolean; // still swaps, but shows no badge of the other player
  solo?: boolean; // only this player picks: no swapping, no badge of the other player
}) {
  const { theme } = useLook();
  const other = who === 'p1' ? 'p2' : 'p1';
  return (
    <Field title={`${name}: ${ANIMAL_NAMES[settings[who]]}`}>
      <View style={styles.swatches}>
        {COLOR_IDS.map((id) => {
          const on = id === settings[who];
          const taken = !solo && !hideOther && id === settings[other];
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityLabel={ANIMAL_NAMES[id]}
              accessibilityState={{ checked: on }}
              onPress={tapped(() => onSettings(solo ? { ...settings, [who]: id } : pickColor(settings, who, id)))}
              style={[
                styles.swatch,
                { backgroundColor: PALETTE[settings.theme][id] },
                on && { boxShadow: `0px 0px 0px 3px ${theme.panel}, 0px 0px 0px 7px ${theme.ink}` },
              ]}
            >
              <Text style={styles.animal}>{COLOR_ANIMALS[id]}</Text>
              {taken && (
                <View style={[styles.badge, { backgroundColor: theme.ink }]}>
                  <Txt big style={[styles.badgeText, { color: theme.panel }]}>
                    {other === 'p1' ? '1' : '2'}
                  </Txt>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  field: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 8,
    paddingTop: 6,
    paddingBottom: 16,
    paddingHorizontal: 8,
    borderRadius: 28,
    borderWidth: 2,
    borderBottomWidth: 6,
  },
  title: { fontSize: 19 },
  swatches: { flexDirection: 'row', gap: 12, paddingTop: 6, flexWrap: 'wrap', justifyContent: 'center' },
  swatch: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  animal: { fontSize: 25 },
  badge: {
    position: 'absolute',
    right: -6,
    bottom: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 12 },
});
