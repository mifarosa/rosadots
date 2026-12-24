// Baloo 2: round and playful, and it has every Turkish letter (many "kids"
// fonts miss ğ, ş and İ). The weight is part of the family name, so never set
// fontWeight on text that uses these.
export const FONT = { big: 'Baloo2-ExtraBold', text: 'Baloo2-SemiBold' };

export const FONT_FILES = {
  'Baloo2-ExtraBold': require('./assets/fonts/Baloo2_800ExtraBold.ttf'),
  'Baloo2-SemiBold': require('./assets/fonts/Baloo2_600SemiBold.ttf'),
};
