
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HOST_URL } from '../../../../web/env.web';

const DAYS = [
  'Todos',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

const DAY_ORDER: Record<string, number> = {
  Lunes: 1,
  Martes: 2,
  Miércoles: 3,
  Jueves: 4,
  Viernes: 5,
  Sábado: 6,
  Domingo: 7,
};

type Schedule = {
  _id: string;
  name: string;
  dayOfWeek: string;
  date: string;
  time: string;
  instructorId?: {
    _id?: string;
    name?: string;
    email?: string;
  } | string | null;
};

type ScheduleForm = {
  name: string;
  dayOfWeek: string;
  date: string;
  time: string;
};

const EMPTY_FORM: ScheduleForm = {
  name: '',
  dayOfWeek: 'Lunes',
  date: '',
  time: '',
};

const ManageSchedules = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [selectedDay, setSelectedDay] = useState('Todos');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [form, setForm] = useState<ScheduleForm>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getToken = async () => {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      throw new Error('Tu sesión ha expirado. Inicia sesión nuevamente.');
    }
    return token;
  };

  const fetchSchedules = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      const token = await getToken();

      const response = await axios.get(
        `${HOST_URL}/api/classes/admin/schedules`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.schedules || [];

      setSchedules(data);
      setError('');
    } catch (err: any) {
      console.error('Error obteniendo horarios:', err);
      setError(
        err.response?.data?.error ||
        err.message ||
        'No fue posible cargar los horarios.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  const sortedSchedules = useMemo(() => {
    return [...schedules].sort((a, b) => {
      const dayDifference =
        (DAY_ORDER[a.dayOfWeek] || 99) - (DAY_ORDER[b.dayOfWeek] || 99);

      if (dayDifference !== 0) return dayDifference;
      return (a.time || '').localeCompare(b.time || '');
    });
  }, [schedules]);

  const filteredSchedules = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return sortedSchedules.filter((schedule) => {
      const matchesDay =
        selectedDay === 'Todos' || schedule.dayOfWeek === selectedDay;

      const instructor =
        typeof schedule.instructorId === 'object'
          ? schedule.instructorId?.name || ''
          : '';

      const matchesSearch =
        !normalizedSearch ||
        schedule.name?.toLowerCase().includes(normalizedSearch) ||
        schedule.dayOfWeek?.toLowerCase().includes(normalizedSearch) ||
        instructor.toLowerCase().includes(normalizedSearch) ||
        schedule.date?.includes(normalizedSearch) ||
        schedule.time?.includes(normalizedSearch);

      return matchesDay && matchesSearch;
    });
  }, [sortedSchedules, selectedDay, search]);

  const openEditor = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setForm({
      name: schedule.name || '',
      dayOfWeek: schedule.dayOfWeek || 'Lunes',
      date: schedule.date || '',
      time: schedule.time || '',
    });
    setError('');
    setSuccess('');
    setModalVisible(true);
  };

  const closeEditor = () => {
    if (saving) return;

    setModalVisible(false);
    setEditingSchedule(null);
    setForm(EMPTY_FORM);
    setError('');
  };

  const updateForm = (field: keyof ScheduleForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const isValidDate = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  };

  const saveSchedule = async () => {
    if (!editingSchedule) return;

    const name = form.name.trim();
    const date = form.date.trim();
    const time = form.time.trim();

    if (!name) {
      setError('El nombre de la clase es obligatorio.');
      return;
    }

    if (!DAYS.slice(1).includes(form.dayOfWeek)) {
      setError('Selecciona un día válido.');
      return;
    }

    if (!isValidDate(date)) {
      setError('Ingresa una fecha válida con el formato YYYY-MM-DD.');
      return;
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      setError('Ingresa una hora válida en formato 24 horas, por ejemplo 08:30.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const token = await getToken();

      // Solo se envían estos cuatro campos.
      // instructorId permanece intacto en el backend.
      const payload = {
        name,
        dayOfWeek: form.dayOfWeek,
        date,
        time,
      };

      const response = await axios.put(
        `${HOST_URL}/api/classes/admin/schedules/${editingSchedule._id}`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedSchedule =
        response.data?.schedule || { ...editingSchedule, ...payload };

      setSchedules((previous) =>
        previous.map((item) =>
          item._id === editingSchedule._id
            ? updatedSchedule
            : item
        )
      );

      setModalVisible(false);
      setEditingSchedule(null);
      setForm(EMPTY_FORM);
      setSuccess('El horario se actualizó correctamente.');

      setTimeout(() => setSuccess(''), 3500);
    } catch (err: any) {
      console.error('Error actualizando horario:', err);
      setError(
        err.response?.data?.error ||
        'No fue posible actualizar el horario.'
      );
    } finally {
      setSaving(false);
    }
  };

  const getInstructorName = (schedule: Schedule) => {
    if (!schedule.instructorId) return 'Sin instructor';

    if (typeof schedule.instructorId === 'object') {
      return schedule.instructorId.name || 'Instructor asignado';
    }

    return 'Instructor asignado';
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchSchedules(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.header}>
        <View style={styles.headerTop}>
            <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            hitSlop={10}
            >
            <Text style={styles.backButtonText}>‹</Text>
            <Text style={styles.backButtonLabel}>Volver</Text>
            </Pressable>
        </View>

        <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
            <Text style={styles.eyebrow}>ADMINISTRACIÓN</Text>
            <Text style={styles.title}>Horarios de clases</Text>
            <Text style={styles.subtitle}>
                Consulta y modifica los horarios programados.
            </Text>
            </View>

            <View style={styles.headerIcon}>
            <Text style={styles.headerIconText}>▦</Text>
            </View>
        </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{schedules.length}</Text>
            <Text style={styles.statLabel}>Horarios registrados</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {new Set(schedules.map((item) => item.dayOfWeek)).size}
            </Text>
            <Text style={styles.statLabel}>Días con clases</Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar clase, instructor, fecha..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable style={styles.clearSearchButton} onPress={() => setSearch('')}>
              <Text style={styles.clearSearch}>×</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.contentArea}>
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filtersScroll}
            contentContainerStyle={styles.filtersContainer}
        >
            {DAYS.map((day) => {
            const active = selectedDay === day;

            return (
                <Pressable
                key={day}
                onPress={() => setSelectedDay(day)}
                style={[
                    styles.filterChip,
                    active && styles.filterChipActive,
                ]}
                >
                <Text
                    style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                    ]}
                >
                    {day}
                </Text>
                </Pressable>
            );
            })}
        </ScrollView>

        {success ? (
            <View style={styles.successBanner}>
            <Text style={styles.successText}>✓ {success}</Text>
            </View>
        ) : null}

        {error && !modalVisible ? (
            <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => fetchSchedules()}>
                <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
            </View>
        ) : null}

        {loading ? (
            <View style={styles.centerState}>
            <ActivityIndicator size="large" color="#0E7490" />
            <Text style={styles.stateText}>Cargando horarios...</Text>
            </View>
        ) : (
            <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#0E7490"
                />
            }
            >
                <View style={styles.listHeading}>
                <Text style={styles.sectionTitle}>Horarios registrados</Text>
                <Text style={styles.resultCount}>
                    {filteredSchedules.length} resultados
                </Text>
                </View>

                {filteredSchedules.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyIcon}>▦</Text>
                    <Text style={styles.emptyTitle}>No hay horarios</Text>
                    <Text style={styles.emptyDescription}>
                    No encontramos horarios que coincidan con tu búsqueda.
                    </Text>
                </View>
                ) : (
                filteredSchedules.map((schedule) => (
                    <View key={schedule._id} style={styles.scheduleCard}>
                    <View style={styles.cardTop}>
                        <View style={styles.classIcon}>
                        <Text style={styles.classIconText}>✦</Text>
                        </View>

                        <View style={styles.classInfo}>
                        <Text style={styles.className}>{schedule.name}</Text>
                        <Text style={styles.instructorName}>
                            {getInstructorName(schedule)}
                        </Text>
                        </View>

                        <Pressable
                        onPress={() => openEditor(schedule)}
                        style={styles.editButton}
                        >
                        <Text style={styles.editButtonText}>Editar</Text>
                        </Pressable>
                    </View>

                    <View style={styles.cardDivider} />

                    <View style={styles.detailsRow}>
                        <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>DÍA</Text>
                        <Text style={styles.detailValue}>
                            {schedule.dayOfWeek}
                        </Text>
                        </View>

                        <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>PRÓXIMA CLASE</Text>
                        <Text style={styles.detailValue}>
                            {schedule.date || 'Sin fecha'}
                        </Text>
                        </View>

                        <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>HORA</Text>
                        <Text style={styles.detailValue}>
                            {schedule.time || '--:--'}
                        </Text>
                        </View>
                    </View>
                    </View>
                ))
                )}
            </ScrollView>
            )}
            </View>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeEditor}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>CONFIGURACIÓN</Text>
                <Text style={styles.modalTitle}>Editar horario</Text>
              </View>

              <Pressable
                onPress={closeEditor}
                disabled={saving}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.inputLabel}>Nombre de la clase</Text>
              <TextInput
                value={form.name}
                onChangeText={(value) => updateForm('name', value)}
                placeholder="Ej. Yoga integral"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />

              <Text style={styles.inputLabel}>Día de la semana</Text>
              <View style={styles.dayGrid}>
                {DAYS.slice(1).map((day) => {
                  const active = form.dayOfWeek === day;

                  return (
                    <Pressable
                      key={day}
                      onPress={() => updateForm('dayOfWeek', day)}
                      style={[
                        styles.dayOption,
                        active && styles.dayOptionActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayOptionText,
                          active && styles.dayOptionTextActive,
                        ]}
                      >
                        {day}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.inputLabel}>Fecha de la próxima clase</Text>
              <TextInput
                value={form.date}
                onChangeText={(value) => updateForm('date', value)}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
              <Text style={styles.helperText}>
                Formato requerido: año-mes-día. Ejemplo: 2026-12-22.
              </Text>

              <Text style={styles.inputLabel}>Hora de la clase</Text>
              <TextInput
                value={form.time}
                onChangeText={(value) => updateForm('time', value)}
                placeholder="HH:mm"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
              <Text style={styles.helperText}>
                Utiliza el formato de 24 horas. Ejemplo: 08:30 o 17:00.
              </Text>

              {error ? (
                <View style={styles.modalError}>
                  <Text style={styles.modalErrorText}>{error}</Text>
                </View>
              ) : null}

              <View style={styles.modalActions}>
                <Pressable
                  onPress={closeEditor}
                  disabled={saving}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </Pressable>

                <Pressable
                  onPress={saveSchedule}
                  disabled={saving}
                  style={[
                    styles.saveButton,
                    saving && styles.saveButtonDisabled,
                  ]}
                >
                  {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>Guardar cambios</Text>
                  )}
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: 16,
  },
  header: {
  marginBottom: 22,
},

headerTop: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 18,
},

backButton: {
  flexDirection: 'row',
  alignItems: 'center',
  alignSelf: 'flex-start',
  paddingVertical: 7,
  paddingHorizontal: 12,
  borderRadius: 10,
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: '#E2E8F0',
},
contentArea: {
  flex: 1,
  minHeight: 0,
},

filtersScroll: {
  flexGrow: 0,
  flexShrink: 0,
  marginBottom: 4,
},

filtersContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  alignSelf: 'flex-start',
  gap: 8,
  paddingBottom: 16,
},

filterChip: {
  flexGrow: 0,
  flexShrink: 0,
  alignSelf: 'flex-start',
  paddingHorizontal: 14,
  paddingVertical: 9,
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  borderWidth: 1,
  borderColor: '#E2E8F0',
},

list: {
  flex: 1,
  minHeight: 0,
},
backButtonText: {
  fontSize: 25,
  color: '#0E7490',
  marginRight: 6,
  lineHeight: 26,
},

backButtonLabel: {
  fontSize: 13,
  fontWeight: '700',
  color: '#334E68',
},

headerContent: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},

  headerTextContainer: {
    flex: 1,
  },
  eyebrow: {
    color: '#0E7490',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  title: {
    color: '#172B4D',
    fontSize: 27,
    fontWeight: '800',
  },
  subtitle: {
    color: '#718096',
    fontSize: 13,
    marginTop: 5,
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#DDF3F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  headerIconText: {
    color: '#0E7490',
    fontSize: 27,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8EDF3',
  },
  statNumber: {
    color: '#172B4D',
    fontSize: 25,
    fontWeight: '800',
  },
  statLabel: {
    color: '#718096',
    fontSize: 12,
    marginTop: 4,
  },
  searchContainer: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4EAF1',
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  searchIcon: {
    fontSize: 25,
    color: '#8292A7',
    marginRight: 9,
  },
  searchInput: {
    flex: 1,
    color: '#243B53',
    fontSize: 14,
    outlineStyle: 'none' as any,
  },


  clearSearchButton: {
  width: 28,
  height: 28,
  flexGrow: 0,
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 14,
  backgroundColor: '#F1F5F9',
},

clearSearch: {
  color: '#64748B',
  fontSize: 21,
  lineHeight: 24,
  textAlign: 'center',
},

  filterChipActive: {
    backgroundColor: '#0E7490',
    borderColor: '#0E7490',
  },
  filterText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },

  listContent: {
    paddingBottom: 30,
  },
  listHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    color: '#243B53',
    fontSize: 16,
    fontWeight: '800',
  },
  resultCount: {
    color: '#8292A7',
    fontSize: 12,
  },
  scheduleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  classIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#E5F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  classIconText: {
    color: '#0E7490',
    fontSize: 21,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    color: '#243B53',
    fontSize: 15,
    fontWeight: '800',
  },
  instructorName: {
    color: '#8292A7',
    fontSize: 12,
    marginTop: 4,
  },
  editButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: '#E8F4F7',
  },
  editButtonText: {
    color: '#0E7490',
    fontSize: 12,
    fontWeight: '800',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EDF1F5',
    marginVertical: 15,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 5,
  },
  detailValue: {
    color: '#334E68',
    fontSize: 12,
    fontWeight: '700',
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateText: {
    color: '#718096',
    fontSize: 13,
    marginTop: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 55,
    paddingHorizontal: 25,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
  },
  emptyIcon: {
    color: '#94A3B8',
    fontSize: 38,
    marginBottom: 10,
  },
  emptyTitle: {
    color: '#334E68',
    fontSize: 16,
    fontWeight: '800',
  },
  emptyDescription: {
    color: '#8292A7',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },
  successBanner: {
    backgroundColor: '#E8F7EF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  successText: {
    color: '#18794E',
    fontSize: 13,
    fontWeight: '600',
  },
  errorBanner: {
    backgroundColor: '#FDECEC',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: {
    color: '#B42318',
    fontSize: 13,
  },
  retryText: {
    color: '#0E7490',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  modalContent: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  modalEyebrow: {
    color: '#0E7490',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  modalTitle: {
    color: '#172B4D',
    fontSize: 21,
    fontWeight: '800',
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#64748B',
    fontSize: 25,
    lineHeight: 28,
  },
  inputLabel: {
    color: '#334E68',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: '#DCE4EC',
    borderRadius: 10,
    paddingHorizontal: 13,
    color: '#243B53',
    fontSize: 14,
    backgroundColor: '#FFFFFF',
    outlineStyle: 'none' as any,
  },
  helperText: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 6,
  },
  dayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#DCE4EC',
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
  },
  dayOptionActive: {
    backgroundColor: '#E5F4F6',
    borderColor: '#0E7490',
  },
  dayOptionText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  dayOptionTextActive: {
    color: '#0E7490',
    fontWeight: '800',
  },
  modalError: {
    backgroundColor: '#FDECEC',
    borderRadius: 9,
    padding: 11,
    marginTop: 15,
  },
  modalErrorText: {
    color: '#B42318',
    fontSize: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
    marginBottom: 5,
  },
  cancelButton: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DCE4EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '700',
  },
  saveButton: {
    flex: 1.5,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#0E7490',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.65,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});

export default ManageSchedules;
