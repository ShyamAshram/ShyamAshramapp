import React from 'react';
import { Text, View } from 'react-native';
import { Banner, Body, Footer } from './parts';
import { ClassSchedule, User } from './types';
import { s } from './styles';

const Row = ({ label, value, meta, last }: { label: string; value: string; meta?: string; last?: boolean }) => (
  <View style={[s.summaryRow, !last && s.summaryRowBorder]}>
    <Text style={s.summaryLabel}>{label}</Text>
    <Text style={s.summaryValue}>{value}</Text>
    {meta ? <Text style={s.summaryMeta}>{meta}</Text> : null}
  </View>
);

interface Props {
  student: User;
  planLabel: string;
  noPlan: boolean;
  selectedClass: ClassSchedule;
  submitting: boolean;
  error: string | null;
  onBack: () => void;
  onConfirm: () => void;
  classLabel: string
}

const ConfirmStep: React.FC<Props> = ({ student, planLabel, noPlan, selectedClass, submitting, error, onBack, onConfirm, classLabel }) => (
  <>
    <Body>
      {error && <Banner tone="danger">{error}</Banner>}
      {noPlan && (
        <Banner tone="warn">
          Sin plan activo: puedes inscribirla igual, pero recuerda registrar su pago.
        </Banner>
      )}
      <View style={s.summaryCard}>
        <Row label="ESTUDIANTE" value={student.name} meta={student.email} />
        <Row label="PLAN" value={planLabel} />
        <Row label={classLabel} value={selectedClass.name} meta={`${selectedClass.time} · ${selectedClass.instructor}`} last />
      </View>
    </Body>
    <Footer
      secondary={{ label: 'Atrás', onPress: onBack, disabled: submitting }}
      primary={{ label: submitting ? 'Inscribiendo...' : noPlan ? 'Inscribir sin plan' : 'Inscribir', onPress: onConfirm, disabled: submitting }}
      warn={noPlan}
    />
  </>
);

export default ConfirmStep;