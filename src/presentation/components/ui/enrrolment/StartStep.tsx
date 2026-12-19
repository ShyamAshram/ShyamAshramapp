import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Body } from './parts';
import { s } from './styles';

const Choice = ({ icon, title, desc, onPress }: { icon: string; title: string; desc: string; onPress: () => void }) => (
  <TouchableOpacity style={s.choice} onPress={onPress} activeOpacity={0.8} accessibilityRole="button">
    <View style={s.choiceIcon}><Text style={s.choiceIconText}>{icon}</Text></View>
    <View style={s.choiceBody}>
      <Text style={s.choiceTitle}>{title}</Text>
      <Text style={s.choiceDesc}>{desc}</Text>
    </View>
    <Text style={s.choiceArrow}>›</Text>
  </TouchableOpacity>
);

const StartStep = ({ onNew, onExisting }: { onNew: () => void; onExisting: () => void }) => (
  <Body>
    <Choice
      icon="+"
      title="Estudiante nuevo"
      desc="Registra a una persona que aún no tiene cuenta y la inscribe a la clase de hoy."
      onPress={onNew}
    />
    <Choice
      icon="🔍"
      title="Ya registrado"
      desc="Busca por nombre o correo e inscríbela sin volver a registrarla."
      onPress={onExisting}
    />
  </Body>
);

export default StartStep;