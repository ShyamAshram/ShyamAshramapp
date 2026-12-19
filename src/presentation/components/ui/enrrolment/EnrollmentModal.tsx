import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Text, View } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HOST_URL } from '../../../../../utils/envconfig';
import { hasNoPlan, NO_PLAN, PLANES_DURACION, PlanNombre } from '../../../../constants/plans';
import StartStep from './StartStep';
import NewStudentForm from './NewStudentForm';
import StudentSearch from './StudentSearch';
import PlanStep from './PlanStep';
import ClassStep from './ClassStep';
import ConfirmStep from './ConfirmStep';
import { Banner, Body, Footer, StepHeader } from './parts';
import { ClassSchedule, Origin, Step, User } from './types';
import { s } from './styles';

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

interface Props { visible: boolean; onClose: () => void }

const EnrollmentModal: React.FC<Props> = ({ visible, onClose }) => {
  const [step, setStep] = useState<Step>('start');
  const [history, setHistory] = useState<Step[]>([]);
  const [origin, setOrigin] = useState<Origin>('new');
  const [student, setStudent] = useState<User | null>(null);
  const [plan, setPlan] = useState<PlanNombre | null>(null); // null = no se cambia
  const [selectedClass, setSelectedClass] = useState<ClassSchedule | null>(null);
  const [classes, setClasses] = useState<ClassSchedule[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [today, setToday] = useState(DIAS[new Date().getDay()]);
  const [day, setDay] = useState(today); // día cuya clase se está eligiendo


  // Día y clases se calculan al abrir, no al montar
  useEffect(() => {
    if (!visible) return;
    const hoy = DIAS[new Date().getDay()];
    setToday(hoy);
    setDay(hoy);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    setLoadingClasses(true);
    axios
      .get(`${HOST_URL}/api/classes/${encodeURIComponent(day)}`)
      .then(res => { if (!cancelled) setClasses(res.data); })
      .catch(e => { console.error('Error fetching class schedules:', e); if (!cancelled) setClasses([]); })
      .finally(() => { if (!cancelled) setLoadingClasses(false); });
    return () => { cancelled = true; };
  }, [visible, day]);

  const reset = useCallback(() => {
    setDay(today);
    setStep('start');
    setHistory([]);
    setStudent(null);
    setPlan(null);
    setSelectedClass(null);
    setSubmitError(null);
  }, []);

  const handleClose = () => { reset(); onClose(); };

  // Navegación con historial
  const goNext = (next: Step) => {
    setSubmitError(null);
    setHistory(h => [...h, step]);
    setStep(next);
  };
  const goBack = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setSubmitError(null);
    setHistory(history.slice(0, -1));
    setStep(prev);
  };

  // Punto de entrada compartido por "nuevo" y "ya registrado"
  const handleStudentChosen = (u: User, from: Origin) => {
    setStudent(u);
    setOrigin(from);
    setPlan(null);
    const needsPlan = from === 'new' || hasNoPlan(u.plan, u.planDuration);
    if (from === 'new') {
      // Ya quedó registrado: no se puede volver al formulario
      setHistory([]);
      setStep('plan');
    } else {
      goNext(needsPlan ? 'plan' : 'class');
    }
  };
  const handleDayChange = (d: string) => {
  setDay(d);
  setSelectedClass(null);
};

// 7 días empezando en hoy
const dayOptions = useMemo(() => {
  const start = DIAS.indexOf(today);
  return Array.from({ length: 7 }, (_, i) => {
    const value = DIAS[(start + i) % 7];
    return { value, label: i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : value };
  });
}, [today]);

const isToday = day === today;

  // Plan efectivo: el elegido en este flujo o el que ya tenía
  const effectivePlan = plan ?? student?.plan ?? NO_PLAN;
  const effectiveDuration = plan ? PLANES_DURACION[plan] : student?.planDuration ?? 0;
  const noPlan = useMemo(() => hasNoPlan(effectivePlan, effectiveDuration), [effectivePlan, effectiveDuration]);
  const planLabel = noPlan ? 'Sin plan' : effectivePlan;

  const handleConfirm = async () => {
    if (!student || !selectedClass) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const token = await AsyncStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Primero el plan, después la inscripción: el back descuenta la clase al inscribir
      if (plan) {
        await axios.put(
          `${HOST_URL}/api/users/${student._id}`,
          { plan, planDuration: PLANES_DURACION[plan] },
          { headers },
        );
      }
      await axios.post(
        `${HOST_URL}/api/classes/registerStudent`,
        { classId: selectedClass._id, studentId: student._id, dayOfWeek: day },
        { headers },
      );

      setHistory([]);
      setStep('done');
    } catch (e: any) {
      console.error('Error al inscribir al estudiante:', e);
      setSubmitError(e.response?.data?.message ?? 'No se pudo completar la inscripción. Inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = student?.name.split(' ')[0] ?? '';
  const header = {
    start: { title: '¿A quién inscribes?', subtitle: `Hoy es ${today}`, current: undefined },
    class: { title: isToday ? 'Clase de hoy' : `Clase del ${day}`, subtitle: day, current: 3 },
    new:     { title: 'Estudiante nuevo', subtitle: undefined, current: 1 },
    search:  { title: 'Buscar estudiante', subtitle: 'Personas que ya tienen cuenta', current: 1 },
    plan:    { title: `Plan de ${firstName}`, subtitle: undefined, current: 2 },
    confirm: { title: 'Confirmar inscripción', subtitle: undefined, current: 4 },
    done:    { title: 'Inscripción confirmada', subtitle: undefined, current: undefined },
    
  }[step];

  const renderStep = () => {
    switch (step) {
      case 'start':
        return <StartStep onNew={() => goNext('new')} onExisting={() => goNext('search')} />;

      case 'new':
        return <NewStudentForm onRegistered={u => handleStudentChosen(u, 'new')} onBack={goBack} />;

      case 'search':
        return <StudentSearch onSelect={u => handleStudentChosen(u, 'existing')} onBack={goBack} />;

      case 'plan':
        return (
          <PlanStep
            currentPlan={student && !hasNoPlan(student.plan, student.planDuration) ? student.plan : null}
            value={plan}
            noPlan={noPlan}
            onChange={setPlan}
            onBack={history.length > 0 ? goBack : undefined}
            onNext={() => goNext('class')}
          />
        );

      case 'class':
        return (
          <ClassStep
            days={dayOptions}
            day={day}
            isToday={isToday}
            onDayChange={handleDayChange}
            classes={classes}
            loading={loadingClasses}
            selected={selectedClass}
            planLabel={planLabel}
            onSelect={setSelectedClass}
            onChangePlan={() => goNext('plan')}
            onBack={goBack}
            onNext={() => goNext('confirm')}
          />
        );

      case 'confirm':
        return student && selectedClass ? (
          <ConfirmStep
            classLabel={isToday ? 'CLASE DE HOY' : `CLASE DEL ${day.toUpperCase()}`}
            student={student}
            planLabel={planLabel}
            noPlan={noPlan}
            selectedClass={selectedClass}
            submitting={submitting}
            error={submitError}
            onBack={goBack}
            onConfirm={handleConfirm}
          />
        ) : null;

      case 'done':
        return (
          <>
            <Body>
              <View style={s.doneIcon}><Text style={s.doneIconText}>✓</Text></View>
              <Text style={s.doneTitle}>{student?.name}</Text>
              <Text style={s.doneText}>
                Quedó registrada la inscripción a {selectedClass?.name} · {selectedClass?.time}
                {isToday ? '' : ` (${day})`}.
              </Text>
              {noPlan && <Banner tone="warn">Sin plan activo: recuerda registrar su pago.</Banner>}
            </Body>
            <Footer
              secondary={{ label: 'Inscribir a otra persona', onPress: reset }}
              primary={{ label: 'Cerrar', onPress: handleClose }}
            />
          </>
        );
    }
  };

  return (
    <Modal transparent visible={visible} animationType="fade" presentationStyle="overFullScreen" onRequestClose={handleClose}>
      <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.card}>
          <StepHeader title={header.title} subtitle={header.subtitle} current={header.current} onClose={handleClose} />
          {renderStep()}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default EnrollmentModal;