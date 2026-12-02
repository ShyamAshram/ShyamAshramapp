import { StyleSheet } from 'react-native';

const colors = {
  bg: '#FBF8F2',       // marfil
  plum: '#511D4E',     // ciruela (el de tus botones actuales, aprox.)
  petrol: '#1F3A4D',   // azul petróleo del logo (aprox.)
  muted: '#6B7280',
};

export const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
  },

  hero: {
    height: '50%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  logo: {
    width: '100%',
    maxWidth: 450,
    aspectRatio: 450 / 250,
  },
  welcome: {
    marginTop: 16,
    fontSize: 20,
    color: colors.petrol,
    letterSpacing: 0.3,
  },

  actions: {
    height: '30%',
    alignItems: 'center',
    marginBottom: 32,
  },
  btnPrimary: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.plum,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.plum,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  btnPrimaryText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },

  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  signupText: { fontSize: 15, color: colors.muted },
  signupLink: { fontSize: 15, color: colors.plum, fontWeight: '700' },

  footer: { alignItems: 'center' },
  social: { flexDirection: 'row', gap: 20, marginBottom: 10 },
  copy: { fontSize: 12, color: colors.muted },
});