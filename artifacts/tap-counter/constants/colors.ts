/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  light: {
    text: '#0B1014',
    tint: '#1686B4',
    background: '#F3F8FA',
    foreground: '#0B1014',
    card: '#FFFFFF',
    cardForeground: '#0B1014',
    primary: '#1686B4',
    primaryForeground: '#FFFFFF',
    secondary: '#E5F1F5',
    secondaryForeground: '#12303B',
    muted: '#DCE8EC',
    mutedForeground: '#5D7179',
    accent: '#4FC3F7',
    accentForeground: '#06141B',
    destructive: '#F06B72',
    destructiveForeground: '#FFFFFF',
    border: '#C9DCE2',
    input: '#C9DCE2',
  },
  dark: {
    text: '#F5FBFD',
    tint: '#4FC3F7',
    background: '#050709',
    foreground: '#F5FBFD',
    card: '#10171B',
    cardForeground: '#F5FBFD',
    primary: '#4FC3F7',
    primaryForeground: '#06141B',
    secondary: '#17242A',
    secondaryForeground: '#D9F4FC',
    muted: '#1A282E',
    mutedForeground: '#8DA5AE',
    accent: '#4FC3F7',
    accentForeground: '#06141B',
    destructive: '#FF7980',
    destructiveForeground: '#23090C',
    border: '#25373E',
    input: '#2C434B',
  },
  radius: 16,
};

export default colors;
