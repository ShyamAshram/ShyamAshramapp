import React, { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';

import { DAYS } from './hook/constants/days';
import { useClassSchedules } from './hook/useClassSchedules';
import BackButton from '../../components/ui/BackButton.web';
import { ClassCard } from '../../components/ClassCard';
import { MessageBanner, BannerType } from '../../components/MessageBanner';
import { globalStyles as g, colors, spacing } from '../../../config/theme/index.ts';

const ClassDay = () => {
  const { params } = useRoute<any>();
  const day = DAYS.find(d => d.id === params?.dayId);

  const { classSchedules, loading, handleClassRegistration, userRegistrations } =
    useClassSchedules(day?.apiName ?? '');

  const [banner, setBanner] = useState<{ text: string; type: BannerType } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const onRegisterPress = async (classId: string) => {
    if (busyId) return;
    setBanner(null);
    setBusyId(classId);
    try {
      const result = await handleClassRegistration(classId);
      if (result.success === false && result.code === 'ALREADY_REGISTERED') {
        setBanner({ text: 'Ya estás inscrito en esta clase.', type: 'info' });
      } else if (result.success) {
        setBanner({ text: `Inscripción exitosa. Fecha: ${result.date}`, type: 'success' });
      } else {
        setBanner({ text: 'Necesitas un plan activo para inscribirte.', type: 'error' });
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={g.screen}>
      <View style={s.header}>
        <BackButton fallback="Class" />
        <Text style={[g.title, s.headerTitle]}>{day?.label}</Text>
      </View>

      {banner && <MessageBanner text={banner.text} type={banner.type} />}

      <ScrollView contentContainerStyle={s.content}>
        {loading ? (
          <View style={s.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[g.caption, { marginTop: spacing.sm }]}>Cargando horarios...</Text>
          </View>
        ) : classSchedules.length > 0 ? (
          classSchedules.map(c => (
            <ClassCard
              key={c._id}
              classInfo={c}
              isRegistered={userRegistrations.includes(c._id)}
              busy={busyId === c._id}
              onRegister={() => onRegisterPress(c._id)}
            />
          ))
        ) : (
          <Text style={[g.body, s.empty]}>
            No hay clases programadas para el {day?.label.toLowerCase()}.
          </Text>
        )}
      </ScrollView>
    </View>
  );
};

export default ClassDay;

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', padding: spacing.md },
  headerTitle: { marginLeft: spacing.sm },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: spacing.md, paddingBottom: spacing.xl },
  center: { padding: spacing.xl, alignItems: 'center' },
  empty: { textAlign: 'center', padding: spacing.xl },
});