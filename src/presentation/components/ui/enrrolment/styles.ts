import { StyleSheet } from 'react-native';

export const C = {
  bg: '#F5F3EE', surface: '#FFFFFF', primary: '#746344', primaryDark: '#51452F',
  accent: '#EAE3D6', text: '#302D27', muted: '#858074', border: '#EAE7DF',
  danger: '#A64C43', dangerBg: '#F8ECEA', success: '#617653', successBg: '#EDF1E9',
  warn: '#7A5A1E', warnBg: '#FBF3E2', warnBorder: '#E6CF9A',
  overlay: 'rgba(48,45,39,0.55)', selected: '#F6F1E6',
};

export const s = StyleSheet.create({
  dayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
dayChip: {
  paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5,
  borderColor: C.border, backgroundColor: C.surface, cursor: 'pointer',
} as any,
dayChipOn: { borderColor: C.primary, backgroundColor: C.primaryDark },
dayChipText: { color: C.text, fontSize: 13, fontWeight: '700' },
dayChipTextOn: { color: '#FFFFFF' },
  overlay: { flex: 1, backgroundColor: C.overlay, justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: {
    width: '100%', maxWidth: 520, maxHeight: '92%', backgroundColor: C.surface,
    borderRadius: 24, overflow: 'hidden',
    shadowColor: '#3C3325', shadowOpacity: 0.2, shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 }, elevation: 12,
  },

  // Encabezado
  header: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  eyebrow: { color: C.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.4, marginBottom: 6 },
  title: { color: C.text, fontSize: 20, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 13, marginTop: 4 },
  closeBtn: {
    width: 34, height: 34, borderRadius: 11, backgroundColor: C.bg,
    alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  } as any,
  closeText: { color: C.muted, fontSize: 20, lineHeight: 22 },
  progress: { flexDirection: 'row', gap: 6, marginTop: 16 },
  progressSeg: { flex: 1, height: 4, borderRadius: 4, backgroundColor: C.accent },
  progressSegOn: { backgroundColor: C.primary },

  // Cuerpo y pie
  body: { flexGrow: 0, flexShrink: 1 },
  bodyContent: { padding: 22 },
  footer: {
    flexDirection: 'row', gap: 10, paddingHorizontal: 22, paddingVertical: 16,
    borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.surface,
  },
  btn: {
    flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center',
    justifyContent: 'center', cursor: 'pointer',
  } as any,
  btnPrimary: { backgroundColor: C.primaryDark },
  btnWarn: { backgroundColor: '#A8761F' },
  btnGhost: { backgroundColor: C.bg, borderWidth: 1, borderColor: C.border },
  btnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  btnGhostText: { color: C.primaryDark, fontSize: 14, fontWeight: '800' },
  disabled: { opacity: 0.45 },

  // Campos
  field: { marginBottom: 14 },
  label: { color: C.muted, fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginBottom: 6 },
  input: {
    backgroundColor: C.bg, borderWidth: 1.5, borderColor: C.border, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 15,
    outlineStyle: 'none',
  } as any,
  inputFocus: { borderColor: C.primary, backgroundColor: C.surface },
  inputButton: { justifyContent: 'center' },
  inputValue: { color: C.text, fontSize: 15 },
  inputPlaceholder: { color: C.muted, fontSize: 15 },

  // Avisos
  banner: { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 14 },
  bannerWarn: { backgroundColor: C.warnBg, borderColor: C.warnBorder },
  bannerDanger: { backgroundColor: C.dangerBg, borderColor: '#E3C3BE' },
  bannerText: { fontSize: 13, lineHeight: 19 },
  bannerTextWarn: { color: C.warn },
  bannerTextDanger: { color: C.danger },
  hint: { color: C.muted, fontSize: 13, textAlign: 'center', paddingVertical: 18, lineHeight: 19 },

  // Paso inicial
  choice: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18,
    borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, marginBottom: 12,
    cursor: 'pointer',
  } as any,
  choiceIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  choiceIconText: { fontSize: 22, color: C.primaryDark, fontWeight: '800' },
  choiceBody: { flex: 1 },
  choiceTitle: { color: C.text, fontSize: 15, fontWeight: '800' },
  choiceDesc: { color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 3 },
  choiceArrow: { color: C.primary, fontSize: 18, fontWeight: '700' },

  // Búsqueda
  result: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14,
    borderWidth: 1, borderColor: C.border, marginBottom: 8, cursor: 'pointer',
  } as any,
  avatar: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.primaryDark, fontWeight: '800', fontSize: 15 },
  resultBody: { flex: 1, minWidth: 0 },
  resultName: { color: C.text, fontSize: 14, fontWeight: '800' },
  resultEmail: { color: C.muted, fontSize: 12, marginTop: 2 },
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  badgeOk: { backgroundColor: C.successBg },
  badgeWarn: { backgroundColor: C.warnBg },
  badgeText: { fontSize: 11, fontWeight: '800' },
  badgeTextOk: { color: C.success },
  badgeTextWarn: { color: C.warn },

  // Plan
  currentPill: { alignSelf: 'flex-start', backgroundColor: C.accent, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 14 },
  currentPillText: { color: C.primaryDark, fontSize: 12, fontWeight: '700' },
  planGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  planChip: {
    flexGrow: 1, flexBasis: '45%', padding: 14, borderRadius: 14, borderWidth: 1.5,
    borderColor: C.border, backgroundColor: C.surface, cursor: 'pointer',
  } as any,
  planChipOn: { borderColor: C.primary, backgroundColor: C.selected },
  planName: { color: C.text, fontSize: 14, fontWeight: '800' },
  planNameOn: { color: C.primaryDark },
  planMeta: { color: C.muted, fontSize: 12, marginTop: 3 },

  // Clase
  planLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  planLineText: { color: C.muted, fontSize: 13 },
  planLineStrong: { color: C.text, fontWeight: '800' },
  link: { color: C.primary, fontSize: 13, fontWeight: '800', cursor: 'pointer' } as any,
  classCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16,
    borderWidth: 1.5, borderColor: C.border, marginBottom: 10, backgroundColor: C.surface,
    cursor: 'pointer',
  } as any,
  classCardOn: { borderColor: C.primary, backgroundColor: C.selected },
  timePill: { backgroundColor: C.accent, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  timePillText: { color: C.primaryDark, fontSize: 12, fontWeight: '800' },
  className: { color: C.text, fontSize: 14, fontWeight: '800' },
  classMeta: { color: C.muted, fontSize: 12, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.primary },

  // Confirmación y éxito
  summaryCard: { backgroundColor: C.bg, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8, marginBottom: 14 },
  summaryRow: { paddingVertical: 10 },
  summaryRowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  summaryLabel: { color: C.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  summaryValue: { color: C.text, fontSize: 15, fontWeight: '800', marginTop: 3 },
  summaryMeta: { color: C.muted, fontSize: 12, marginTop: 2 },
  doneIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: C.successBg, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 14 },
  doneIconText: { color: C.success, fontSize: 30, fontWeight: '800' },
  doneTitle: { color: C.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  doneText: { color: C.muted, fontSize: 13, textAlign: 'center', marginTop: 6, marginBottom: 16, lineHeight: 19 },
});