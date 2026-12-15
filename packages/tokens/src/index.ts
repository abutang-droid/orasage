/** Control size contract — only these three sizes are allowed in product UI */
export type OrasageControlSize = 'sm' | 'md' | 'lg';

export const CONTROL_HEIGHT_PX: Record<OrasageControlSize, number> = {
  sm: 36,
  md: 44,
  lg: 48,
};

/** DS v2.0「玄墨」— docs/design-system/OraSage-Design-System-v2.0.md */
export const ORASAGE_COLORS = {
  background: '#fbf8f1',
  surface: '#ffffff',
  primary: '#12100d',
  secondary: '#6b655c',
  muted: '#8e877b',
  border: '#cfc8bb',
  borderHair: '#e7e0d3',
  paper: '#fbf8f1',
  paperSoft: '#f4eee0',
  cinnabar: '#9e2b25',
  cinnabarDeep: '#7c1f1a',
  xuan: '#171310',
  /** @deprecated use cinnabar — kept for callers expecting gold key */
  gold: '#9e2b25',
  goldLight: '#c25a50',
  brand: '#12100d',
  cream: '#fbf8f1',
  creamCard: '#f4eee0',
  wuxing: {
    wood: '#3f6b54',
    fire: '#9e2b25',
    earth: '#8c6a3f',
    metal: '#8a8172',
    water: '#2b3a44',
  },
} as const;
