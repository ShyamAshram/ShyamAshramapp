import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { Body, Footer } from './parts';
import { ClassSchedule } from './types';
import { C, s } from './styles';

interface Props {
  classes: ClassSchedule[];
  loading: boolean;
  days: { value: string; label: string }[];
  day: string;
  isToday: boolean;
  selected: ClassSchedule | null;
  planLabel: string;
  onDayChange: (d: string) => void;
  onSelect: (c: ClassSchedule) => void;
  onChangePlan: () => void;
  onBack: () => void;
  onNext: () => void;
}

const ClassStep: React.FC<Props> = ({ classes, loading, days, day, isToday, selected, planLabel, onDayChange, onSelect, onChangePlan, onBack, onNext }) => (
  <>
    <Body>
      <View style={s.planLine}>
        <Text style={s.planLineText}>Plan: <Text style={s.planLineStrong}>{planLabel}</Text></Text>
        <TouchableOpacity onPress={onChangePlan} accessibilityRole="button">
          <Text style={s.link}>Cambiar</Text>
        </TouchableOpacity>
      </View>
      <View style={s.dayRow}>
        {days.map(d => {
          const on = d.value === day;
          return (
            <TouchableOpacity
              key={d.value}
              style={[s.dayChip, on && s.dayChipOn]}
              onPress={() => onDayChange(d.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
            >
              <Text style={[s.dayChipText, on && s.dayChipTextOn]}>{d.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading && <ActivityIndicator color={C.primary} style={{ marginVertical: 20 }} />}

      {!loading && classes.length === 0 && (
        <Text style={s.hint}>
          {isToday ? `No hay clases programadas para hoy (${day}).` : `No hay clases programadas para el ${day}.`}
        </Text>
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