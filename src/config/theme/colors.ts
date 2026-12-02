// Paleta de marca: valores crudos, solo se referencian desde aquí
export const palette = {
  ivory: '#FBF8F2',
  plum: '#511D4E',
  petrol: '#1F3A4D',
  gold: '#D4A020',
  white: '#FFFFFF',
  gray500: '#6B7280',
  gray300: '#D1D5DB',
  plumSoft: '#B8A9B7',
  red: '#B3261E',
};

// Colores semánticos: lo único que usan los componentes
export const colors = {
  background: palette.ivory,
  surface: palette.white,
  primary: palette.plum,
  onPrimary: palette.white,
  textPrimary: palette.petrol,
  textMuted: palette.gray500,
  accent: palette.gold,        // solo decorativo, no para texto
  border: palette.gray300,
  disabled: palette.plumSoft,
  danger: palette.red,
  primarySoft: 'rgba(90, 33, 94, 0.08)', // ciruela #5A215E al 8 %
  success: '#216E39',
  successSoft: '#E6F5E9',
  dangerSoft: '#FFEBEE',
  info: '#2456A6',
  infoSoft: '#E8F0FE',

};

export type ThemeColors = typeof colors;