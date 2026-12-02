export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { sm: 8, md: 16, lg: 28, pill: 999 };

// Con fuentes custom usa fontFamily por peso, no fontWeight
// (en Android fontWeight no combina bien con fuentes propias).
// Verifica que existan estos archivos o ajusta los nombres.
export const fonts = {
  regular: 'Quicksand-Regular',
  semibold: 'Quicksand-SemiBold',
  bold: 'Quicksand-Bold',
};

export const fontSize = { xs: 12, sm: 14, md: 16, lg: 18, xl: 24, xxl: 32 };

export const shadows = {
  button: {
    shadowColor: '#511D4E',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
};