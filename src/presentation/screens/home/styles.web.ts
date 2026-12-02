import { StyleSheet } from 'react-native';
import { colors, spacing, radius, fonts, fontSize } from '../../../config/theme/index.ts';

export const h = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    height: 70,
  },

  progressCard: { marginTop: spacing.sm },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
    overflow: 'hidden',
    marginVertical: spacing.md,
  },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: colors.primary },
  statsRow: { flexDirection: 'row' },
  stat: { flex: 1, alignItems: 'center' },
  statDivider: { borderLeftWidth: 1, borderColor: colors.border },
  statValue: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primary },

  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  action: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, gap: spacing.sm },
  actionLabel: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.textPrimary },
  badgePos: { position: 'absolute', top: -6, right: -10 },

  plansGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.md },
  planCard: { flexGrow: 1, flexBasis: '45%' },
  planImage: { width: '100%', aspectRatio: 1.9, borderRadius: radius.md },
  planTitle: {
    marginTop: spacing.sm,
    textAlign: 'center',
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
  profileImage: {
  width: 44,
  height: 70,
  borderRadius: radius.pill,
  backgroundColor: colors.primary,
  alignItems: 'center',
  justifyContent: 'center',
},

sliderContainer: {
  marginTop: spacing.lg,
  borderRadius: radius.md,
  overflow: 'hidden',
},
});