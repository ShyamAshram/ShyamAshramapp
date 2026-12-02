import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Calendario } from '../../icons/Icons';
import {
  globalStyles as g,
  colors,
  spacing,
  fonts,
  fontSize,
  radius,
} from '../../../config/theme/index.ts';
import { DAYS } from '../../screens/horario/hook/constants/days.ts';

export default function Horario() {
  const navigation = useNavigation<any>();
  const todayIndex = (new Date().getDay() + 6) % 7;

return (
  <ScrollView style={g.screen} contentContainerStyle={s.content}>
    <Text style={[g.title, s.title]}>HORARIOS DE CLASES</Text>
    <Text style={s.subtitle}>Elige un día para ver las clases</Text>

    <View style={{ gap: spacing.sm, marginTop: spacing.md, height: '100%' }}>
      {DAYS.map((item, i) => {
        const isToday = i === todayIndex;
        return (
          <TouchableOpacity
            key={item.id}
            style={[s.row, isToday && s.rowToday]}
            onPress={() => navigation.navigate('ClassDay', { dayId: item.id })}
            accessibilityRole="button"
            accessibilityLabel={`Horario del ${item.label.toLowerCase()}${isToday ? ', hoy' : ''}`}
            activeOpacity={0.7}
          >
            <View style={[g.iconCircle, s.icon]}>
              <Calendario color={colors.onPrimary} />
            </View>
            <Text style={s.dayText}>{item.label}</Text>
            {isToday && (
              <View style={s.todayPill}>
                <Text style={s.todayPillText}>HOY</Text>
              </View>
            )}
            <Text style={s.chevron}>›</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </ScrollView>
);
}

const s = StyleSheet.create({
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: spacing.lg },
  title: { textAlign: 'center' },
  subtitle: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowToday: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    borderBottomColor: 'transparent',
  },
  icon: { width: 40, height: 40 },
  dayText: {
    flex: 1,
    marginLeft: spacing.md,
    fontFamily: fonts.semibold,
    fontSize: fontSize.md,
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  todayPill: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginRight: spacing.sm,
  },
  todayPillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.textPrimary },
  chevron: { fontSize: fontSize.xl, lineHeight: fontSize.xl, color: colors.textMuted },
});