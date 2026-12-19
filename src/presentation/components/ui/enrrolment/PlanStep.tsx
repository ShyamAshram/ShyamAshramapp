import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { NO_PLAN, PLAN_ITEMS, PLANES_DURACION, PlanNombre } from '../../../../constants/plans';
import { Banner, Body, Footer } from './parts';
import { s } from './styles';

const meta = (p: PlanNombre) => {
  const n = PLANES_DURACION[p];
  return /clase/.test(p) ? (n === 1 ? '1 clase' : `${n} clases`) : `${n} días`;
};

interface Props {
  currentPlan: string | null;      // plan que ya tiene (null si no tiene)
  value: PlanNombre | null;        // plan elegido en este flujo
  noPlan: boolean;                 // estado efectivo tras la elección
  onChange: (p: PlanNombre | null) => void;
  onBack?: () => void;
  onNext: () => void;
}

const PlanStep: React.FC<Props> = ({ currentPlan, value, noPlan, onChange, onBack, onNext }) => (
  <>
    <Body>
      {currentPlan && (
        <View style={s.currentPill}>
          <Text style={s.currentPillText}>Plan actual: {currentPlan}</Text>
        </View>
      )}

      <View style={s.planGrid}>
        {PLAN_ITEMS.filter(i => i.value !== NO_PLAN).map(({ value: p }) => {
          const on = value === p;
          return (
            <TouchableOpacity
              key={p}
              style={[s.planChip, on && s.planChipOn]}
              onPress={() => onChange(on ? null : p)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
            >
              <Text style={[s.planName, on && s.planNameOn]}>{p}</Text>
              <Text style={s.planMeta}>{meta(p)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {noPlan && (
        <Banner tone="warn">
          Esta persona no tiene un plan activo. Puedes inscribirla igual, por ejemplo si paga una sola clase.
        </Banner>
      )}
    </Body>
    <Footer
      secondary={onBack ? { label: 'Atrás', onPress: onBack } : undefined}
      primary={{ label: noPlan ? 'Continuar sin plan' : 'Continuar', onPress: onNext }}
      warn={noPlan}
    />
  </>
);

export default PlanStep;