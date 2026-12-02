import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import {
  globalStyles as g, colors, spacing, radius, fonts, fontSize, webOnly,
} from '../../config/theme/index.ts';

type Props = {
  classInfo: any;
  isRegistered: boolean;
  busy: boolean;
  onRegister: () => void;
};

export const ClassCard = ({ classInfo, isRegistered, busy, onRegister }: Props) => (
  <View style={[g.card, s.card]}>
    <Text style={s.name}>{classInfo.name}</Text>

    <View style={s.row}>
      <Text style={g.caption}>HORA</Text>
      <Text style={s.value}>{classInfo.time}</Text>
    </View>
    <View style={s.row}>
      <Text style={g.caption}>INSTRUCTOR</Text>
      <Text style={s.value}>{classInfo.instructorId?.name ?? 'No disponible'}</Text>
    </View>

    {classInfo.instructorId &&
      (isRegistered ? (
        <View style={s.registered}>
          <Text style={s.registeredText}>✓ Inscrito</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={[g.btn, g.btnPrimary, s.action, busy && webOnly.progress]}
          disabled={busy}
          accessibilityState={{ busy }}
          onPress={onRegister}
          activeOpacity={0.85}
        >
          {busy
            ? <ActivityIndicator color={colors.onPrimary} />
            : <Text style={g.btnPrimaryText}>Inscribirse</Text>}
        </TouchableOpacity>
      ))}
  </View>
);

const s = StyleSheet.create({
  card: { marginBottom: spacing.md, gap: spacing.sm },
  name: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textPrimary },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  value: { fontFamily: fonts.semibold, fontSize: fontSize.sm, color: colors.textPrimary },
  action: { marginTop: spacing.sm, height: 48 },
  registered: {
    marginTop: spacing.sm,
    height: 48,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  registeredText: { fontFamily: fonts.semibold, fontSize: fontSize.md, color: colors.success },
});