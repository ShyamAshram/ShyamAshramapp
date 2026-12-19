import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { Body, Footer } from './parts';
import { ClassSchedule } from './types';
import { C, s } from './styles';

interface Props {
  classes: ClassSchedule[];
  loading: boolean;
  dayName: string;
  selected: ClassSchedule | null;
  planLabel: string;
  onSelect: (c: ClassSchedule) => void;
  onChangePlan: () => void;
  onBack: () => void;
  onNext: () => void;
}

const ClassStep: React.FC<Props> = ({ classes, loading, dayName, selected, planLabel, onSelect, onChangePlan, onBack, onNext }) => (
  <>
    <Body>
      <View style={s.planLine}>
        <Text style={s.planLineText}>Plan: <Text style={s.planLineStrong}>{planLabel}</Text></Text>
        <TouchableOpacity onPress={onChangePlan} accessibilityRole="button">
          <Text style={s.link}>Cambiar</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator color={C.primary} style={{ marginVertical: 20 }} />}

      {!loading && classes.length === 0 && (
        <Text style={s.hint}>No hay clases programadas para hoy ({dayName}).</Text>
      )}

      {!loading && classes.map(c => {
        const on = selected?._id === c._id;
        return (
          <TouchableOpacity key={c._id} style={[s.classCard, on && s.classCardOn]} onPress={() => onSelect(c)} activeOpacity={0.8} accessibilityRole="button" accessibilityState={{ selected: on }}>
            <View style={s.timePill}><Text style={s.timePillText}>{c.time}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={s.className}>{c.name}</Text>
              <Text style={s.classMeta}>{c.instructor}</Text>
            </View>
            <View style={[s.radio, on && s.radioOn]}>{on && <View style={s.radioDot} />}</View>
          </TouchableOpacity>
        );
      })}
    </Body>
    <Footer
      secondary={{ label: 'Atrás', onPress: onBack }}
      primary={{ label: 'Continuar', onPress: onNext, disabled: !selected }}
    />
  </>
);

export default ClassStep;