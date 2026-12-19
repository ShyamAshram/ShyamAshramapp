import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import { C, s } from './styles';

const STEP_LABELS = ['Estudiante', 'Plan', 'Clase', 'Confirmar'];

export const StepHeader = ({ title, subtitle, current, onClose }: {
  title: string; subtitle?: string; current?: number; onClose: () => void;
}) => (
  <View style={s.header}>
    <View style={s.headerTop}>
      <View style={{ flex: 1 }}>
        <Text style={s.eyebrow}>
          {current ? `PASO ${current} DE 4 · ${STEP_LABELS[current - 1].toUpperCase()}` : 'INSCRIPCIÓN'}
        </Text>
        <Text style={s.title}>{title}</Text>
        {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
      </View>
      <TouchableOpacity style={s.closeBtn} onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar">
        <Text style={s.closeText}>×</Text>
      </TouchableOpacity>
    </View>
    {current ? (
      <View style={s.progress}>
        {STEP_LABELS.map((_, i) => (
          <View key={i} style={[s.progressSeg, i < current && s.progressSegOn]} />
        ))}
      </View>
    ) : null}
  </View>
);

export const Body = ({ children }: { children: React.ReactNode }) => (
  <ScrollView style={s.body} contentContainerStyle={s.bodyContent} keyboardShouldPersistTaps="handled">
    {children}
  </ScrollView>
);

interface Action { label: string; onPress: () => void; disabled?: boolean }

export const Footer = ({ secondary, primary, warn }: { secondary?: Action; primary?: Action; warn?: boolean }) => (
  <View style={s.footer}>
    {secondary && (
      <TouchableOpacity
        style={[s.btn, s.btnGhost, secondary.disabled && s.disabled]}
        onPress={secondary.onPress}
        disabled={secondary.disabled}
        accessibilityRole="button"
      >
        <Text maxFontSizeMultiplier={1} style={s.btnGhostText}>{secondary.label}</Text>
      </TouchableOpacity>
    )}
    {primary && (
      <TouchableOpacity
        style={[s.btn, warn ? s.btnWarn : s.btnPrimary, primary.disabled && s.disabled]}
        onPress={primary.onPress}
        disabled={primary.disabled}
        accessibilityRole="button"
      >
        <Text maxFontSizeMultiplier={1} style={s.btnText}>{primary.label}</Text>
      </TouchableOpacity>
    )}
  </View>
);

export const Banner = ({ tone, children }: { tone: 'warn' | 'danger'; children: React.ReactNode }) => (
  <View style={[s.banner, tone === 'warn' ? s.bannerWarn : s.bannerDanger]}>
    <Text style={[s.bannerText, tone === 'warn' ? s.bannerTextWarn : s.bannerTextDanger]}>{children}</Text>
  </View>
);

export const Field = ({ label, ...props }: TextInputProps & { label: string }) => {
  const [focus, setFocus] = useState(false);
  return (
    <View style={s.field}>
      <Text style={s.label}>{label.toUpperCase()}</Text>
      <TextInput
        maxFontSizeMultiplier={1}
        placeholderTextColor={C.muted}
        {...props}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={[s.input, focus && s.inputFocus]}
      />
    </View>
  );
};