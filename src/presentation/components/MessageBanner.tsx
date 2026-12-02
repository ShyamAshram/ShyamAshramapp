import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, radius, fonts, fontSize } from '../../config/theme/index.ts';

export type BannerType = 'success' | 'error' | 'info';

const tone = {
  success: { bg: colors.successSoft, fg: colors.success },
  error:   { bg: colors.dangerSoft,  fg: colors.danger },
  info:    { bg: colors.infoSoft,    fg: colors.info },
};

export const MessageBanner = ({ text, type }: { text: string; type: BannerType }) => (
  <View accessibilityRole="alert" style={[s.box, { backgroundColor: tone[type].bg }]}>
    <Text style={[s.text, { color: tone[type].fg }]}>{text}</Text>
  </View>
);

const s = StyleSheet.create({
  box: { marginHorizontal: spacing.md, marginBottom: spacing.sm, padding: spacing.md, borderRadius: radius.md },
  text: { fontFamily: fonts.semibold, fontSize: fontSize.sm, textAlign: 'center' },
});