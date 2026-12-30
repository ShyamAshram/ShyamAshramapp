
import React, { useMemo, useState, useCallback, useRef } from 'react';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Switch,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Set as Seti } from '../../icons/Icons';
import FloatingActionButton from '../../components/ui/FloatingButton';
import EnrollmentModal from '../../components/ui/enrrolment/EnrollmentModal';
import { HOST_URL } from '../../../../utils/envconfig';

interface Student {
  _id: string;
  userName: string;
  userId: any;
  userEmail: string;
  instructorName: string;
  date: string;
  classId: string;
  dayOfWeek: string;
  attended: boolean;
}

interface Professor {
  _id: string;
  name: string;
}

const DAYS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const Profe = () => {
  const navigation = useNavigation<any>();

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedDay, setSelectedDay] = useState('Lunes');
  const [userName, setUserName] = useState('');
  const [professorId, setProfessorId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);

  const pendingAttendance = useRef<Record<string, boolean>>({});

  // ------------------------------------------------
  // CARGAR ESTUDIANTES
  // ------------------------------------------------

  const fetchStudents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      }

      const token = await AsyncStorage.getItem('token');

     const response = await axios.get(
      `${HOST_URL}/api/teach/all-registrations`,
      {
        headers: { Authorization: 'Bearer ' + token },
        params: { t: Date.now() }, // evita caché
      }
    );

    const data: Student[] = Array.isArray(response.data) ? response.data : [];
    console.log('Inscripciones recibidas:', data.length);

    setStudents(
      data.map(s => ({
        ...s,
        attended: pendingAttendance.current[s._id] ?? s.attended,
      }))
    );
    } catch (error) {
      console.error('Error fetching registrations:', error);
      Alert.alert('Error', 'No se pudieron cargar las inscripciones.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ------------------------------------------------
  // DATOS DEL PROFESOR
  // ------------------------------------------------

  const getUserDetails = async () => {
    try {
      const token = await AsyncStorage.getItem('token');

      if (!token) {
        throw new Error('Token no encontrado');
      }

      const response = await axios.get(
        `${HOST_URL}/api/users/me`,
        {
          headers: {
            Authorization: 'Bearer ' + token,
          },
        }
      );

      setUserName(response.data.name || '');
      setProfessorId(response.data._id || response.data.id || '');
    } catch (error) {
      console.error('Error al obtener el profesor:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStudents();
      getUserDetails();
    }, [fetchStudents])
  );

  // ------------------------------------------------
  // ESTUDIANTES FILTRADOS
  // ------------------------------------------------

  const studentsByDay = useMemo(() => {
    return students.filter(
      student =>
        student.dayOfWeek?.toLowerCase() === selectedDay.toLowerCase()
    );
  }, [students, selectedDay]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return studentsByDay;

    return studentsByDay.filter(student =>
      student.userName?.toLowerCase().includes(query) ||
      student.userEmail?.toLowerCase().includes(query)
    );
  }, [studentsByDay, searchQuery]);

  // ------------------------------------------------
  // ESTADÍSTICAS
  // ------------------------------------------------

  const attendedCount = studentsByDay.filter(
    student => student.attended
  ).length;

  const pendingCount = studentsByDay.length - attendedCount;

  const attendancePercentage = studentsByDay.length
    ? Math.round((attendedCount / studentsByDay.length) * 100)
    : 0;

  // ------------------------------------------------
  // ACTUALIZAR ASISTENCIA
  // ------------------------------------------------

  const updateAttendance = (studentId: string, attended: boolean) => {
    pendingAttendance.current[studentId] = attended;
    setStudents(previous =>
      previous.map(student =>
        student._id === studentId
          ? { ...student, attended }
          : student
      )
    );
  };

  // ------------------------------------------------
  // GUARDAR ASISTENCIAS
  // ------------------------------------------------

  const saveAttendanceList = async () => {
    if (saving) return;

    if (studentsByDay.length === 0) {
      Alert.alert(
        'Sin estudiantes',
        'No hay estudiantes inscritos para este día.'
      );
      return;
    }

    if (!professorId) {
      Alert.alert(
        'Error',
        'No se pudo identificar al profesor. Intenta nuevamente.'
      );
      return;
    }

    Alert.alert(
      'Guardar asistencias',
      `¿Deseas guardar las asistencias de ${selectedDay}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Guardar',
          onPress: async () => {
            try {
              setSaving(true);

              const token = await AsyncStorage.getItem('token');

              const attendedStudents = studentsByDay.map(student => ({
                _id: student?.userId?._id || student?.userId,
                userName: student.userName,
                userEmail: student.userEmail,
                attended: student.attended,
              }));

              await Promise.all(
                studentsByDay.map(student =>
                  axios.put(
                    `${HOST_URL}/api/teach/update-attendance/${student._id}`,
                    { attended: student.attended },
                    {
                      headers: {
                        Authorization: 'Bearer ' + token,
                      },
                    }
                  )
                )
              );

              await axios.post(
                `${HOST_URL}/api/list/save-attendance`,
                {
                  attendedStudents,
                  instructorId: professorId,
                },
                {
                  headers: {
                    Authorization: 'Bearer ' + token,
                  },
                }
              );
              studentsByDay.forEach(s => delete pendingAttendance.current[s._id]);
              Alert.alert(
                '¡Lista guardada!',
                'Las asistencias se guardaron correctamente.'
              );

              setStudents(previous =>
                previous.filter(
                  student =>
                    student.dayOfWeek?.toLowerCase() !==
                    selectedDay.toLowerCase()
                )
              );
            } catch (error: any) {
              console.error(
                'Error guardando asistencia:',
                error.response?.data || error.message
              );

              Alert.alert(
                'Error',
                error.response?.data?.message ||
                  'No se pudo guardar la lista de asistencia.'
              );
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  // ------------------------------------------------
  // LIMPIAR LISTA
  // ------------------------------------------------

  const clearStudentList = () => {
    if (clearing) return;

    if (studentsByDay.length === 0) {
      Alert.alert('Lista vacía', 'No hay estudiantes para eliminar.');
      return;
    }

    Alert.alert(
      'Limpiar lista',
      `¿Estás seguro de eliminar las inscripciones de ${selectedDay}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              setClearing(true);

              const token = await AsyncStorage.getItem('token');

              await axios.delete(
                `${HOST_URL}/api/teach/clear-attendance/${selectedDay}`,
                {
                  headers: {
                    Authorization: 'Bearer ' + token,
                  },
                }
              );

              setStudents(previous =>
                previous.filter(
                  student =>
                    student.dayOfWeek?.toLowerCase() !==
                    selectedDay.toLowerCase()
                )
              );

              Alert.alert(
                'Lista limpiada',
                'Se eliminaron las inscripciones correctamente.'
              );
            } catch (error) {
              console.error('Error limpiando lista:', error);
              Alert.alert('Error', 'No se pudo limpiar la lista.');
            } finally {
              setClearing(false);
            }
          },
        },
      ]
    );
  };

  // ------------------------------------------------
  // CERRAR SESIÓN
  // ------------------------------------------------

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove([
        'token',
        'role',
        'userId',
        'rememberSession',
      ]);

      navigation.reset({
        index: 0,
        routes: [{ name: 'Landing' }],
      });
    } catch (error) {
      console.error('Error cerrando sesión:', error);
    }
  };

  // ------------------------------------------------
  // TARJETA DE ESTUDIANTE
  // ------------------------------------------------

  const renderStudent = ({ item, index }: { item: Student; index: number }) => {
    const attended = Boolean(item.attended);

    const initials = item.userName
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');

    return (
      <View style={styles.studentCard}>
        <View style={styles.studentTop}>
          <View style={styles.studentIdentity}>
            <View style={[
              styles.avatar,
              attended && styles.avatarAttended,
            ]}>
              <Text style={styles.avatarText}>
                {initials || 'ES'}
              </Text>
            </View>

            <View style={styles.studentInfo}>
              <Text style={styles.studentName} numberOfLines={1}>
                {item.userName}
              </Text>

              <Text style={styles.studentEmail} numberOfLines={1}>
                {item.userEmail}
              </Text>
            </View>
          </View>

          <View style={[
            styles.statusBadge,
            attended ? styles.statusAttended : styles.statusPending,
          ]}>
            <View style={[
              styles.statusDot,
              attended ? styles.dotAttended : styles.dotPending,
            ]} />

            <Text style={[
              styles.statusText,
              attended ? styles.textAttended : styles.textPending,
            ]}>
              {attended ? 'Asistió' : 'Pendiente'}
            </Text>
          </View>
        </View>

        <View style={styles.studentDivider} />

        <View style={styles.attendanceRow}>
          <View>
            <Text style={styles.attendanceLabel}>
              Control de asistencia
            </Text>
            <Text style={styles.attendanceDescription}>
              Marca si el estudiante asistió a clase.
            </Text>
          </View>

          <Switch
            value={attended}
            onValueChange={value =>
              updateAttendance(item._id, value)
            }
            trackColor={{
              false: '#DCE2E8',
              true: '#B8E5D5',
            }}
            thumbColor={attended ? '#168B68' : '#FFFFFF'}
            ios_backgroundColor="#DCE2E8"
          />
        </View>
      </View>
    );
  };

  // ------------------------------------------------
  // LOADING
  // ------------------------------------------------

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#F7F8FC" />

        <View style={styles.loadingIcon}>
          <ActivityIndicator size="large" color="#5A215E" />
        </View>

        <Text style={styles.loadingTitle}>
          Cargando estudiantes
        </Text>

        <Text style={styles.loadingSubtitle}>
          Estamos preparando tu lista de asistencia.
        </Text>
      </SafeAreaView>
    );
  }

  // ------------------------------------------------
  // UI PRINCIPAL
  // ------------------------------------------------

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F8FC" />

      {/* HEADER */}

      <View style={styles.header}>
        <View>
          <Text style={styles.headerEyebrow}>
            PANEL DEL PROFESOR
          </Text>

          <Text style={styles.headerTitle}>
            Hola, {userName?.split(' ')[0] || 'Profesor'} 
          </Text>

          <Text style={styles.headerSubtitle}>
            Gestiona tus clases y asistencias.
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.75}
          style={styles.profileButton}
        >
          <Seti color="#5A215E" />
        </TouchableOpacity>
      </View>

      {/* ESTADÍSTICAS */}

      <View style={styles.statsContainer}>
        <View style={styles.mainStat}>
          <View style={styles.mainStatHeader}>
            <View>
              <Text style={styles.mainStatLabel}>
                ESTUDIANTES DEL DÍA
              </Text>

              <Text style={styles.mainStatNumber}>
                {studentsByDay.length}
              </Text>

              <Text style={styles.mainStatDescription}>
                Inscritos para {selectedDay}
              </Text>
            </View>

            <View style={styles.statIcon}>
              <Text style={styles.statIconText}>◉</Text>
            </View>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${attendancePercentage}%` },
              ]}
            />
          </View>

          <Text style={styles.progressText}>
            {attendancePercentage}% de asistencia marcada
          </Text>
        </View>

        <View style={styles.smallStatsRow}>
          <View style={styles.smallStat}>
            <View style={styles.smallStatHeader}>
              <View style={[styles.smallStatDot, { backgroundColor: '#168B68' }]} />
              <Text style={styles.smallStatLabel}>Asistieron</Text>
            </View>

            <Text style={styles.smallStatNumber}>
              {attendedCount}
            </Text>
          </View>

          <View style={styles.smallStat}>
            <View style={styles.smallStatHeader}>
              <View style={[styles.smallStatDot, { backgroundColor: '#E7A33E' }]} />
              <Text style={styles.smallStatLabel}>Pendientes</Text>
            </View>

            <Text style={styles.smallStatNumber}>
              {pendingCount}
            </Text>
          </View>
        </View>
      </View>

      {/* BUSCADOR */}

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          maxFontSizeMultiplier={1}
          style={styles.searchInput}
          placeholder="Buscar estudiante..."
          placeholderTextColor="#9AA6B2"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            style={styles.clearSearch}
          >
            <Text style={styles.clearSearchText}>×</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* SELECTOR DE DÍAS */}

      <View style={styles.daySection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Horario semanal
          </Text>

          <Text style={styles.sectionHint}>
            Selecciona un día
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daySelector}
        >
          {DAYS.map(day => {
            const selected = selectedDay === day;

            const count = students.filter(
              student =>
                student.dayOfWeek?.toLowerCase() === day.toLowerCase()
            ).length;

            return (
              <TouchableOpacity
                key={day}
                activeOpacity={0.8}
                style={[
                  styles.dayButton,
                  selected && styles.selectedDayButton,
                ]}
                onPress={() => {
                  setSelectedDay(day);
                  fetchStudents(true);
                }}
              >
                <Text style={[
                  styles.dayText,
                  selected && styles.selectedDayText,
                ]}>
                  {day.substring(0, 3)}
                </Text>

                <View style={[
                  styles.dayCount,
                  selected && styles.selectedDayCount,
                ]}>
                  <Text style={[
                    styles.dayCountText,
                    selected && styles.selectedDayCountText,
                  ]}>
                    {count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* LISTA */}

      <View
        style={[
          styles.listHeader,
          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
        ]}
      >
        <View>
          <Text style={styles.sectionTitle}>Lista de estudiantes</Text>
          <Text style={styles.listSubtitle}>
            {filteredStudents.length} resultados
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => fetchStudents(true)}
          disabled={refreshing || saving || clearing}
          style={styles.profileButton}
        >
          {refreshing ? (
            <ActivityIndicator size="small" color="#5A215E" />
          ) : (
            <Text style={{ fontSize: 22, color: '#5A215E' }}>↻</Text>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredStudents}
        keyExtractor={item => item._id}
        renderItem={renderStudent}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchStudents(true)}
            tintColor="#5A215E"
            colors={['#5A215E']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>♧</Text>
            </View>

            <Text style={styles.emptyTitle}>
              {searchQuery
                ? 'No encontramos resultados'
                : 'No hay estudiantes inscritos'}
            </Text>

            <Text style={styles.emptyDescription}>
              {searchQuery
                ? 'Prueba con otro nombre o correo electrónico.'
                : `Todavía no tienes estudiantes inscritos para ${selectedDay}.`}
            </Text>

            {!searchQuery && (
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => setModalVisible(true)}
              >
                <Text style={styles.emptyButtonText}>
                  + Inscribir estudiante
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* BOTÓN FLOTANTE */}



      {/* MODAL DE INSCRIPCIÓN */}

      <EnrollmentModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          fetchStudents();
        }}
      />

      {/* FOOTER DE ACCIONES */}

      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={clearing || saving}
          onPress={clearStudentList}
          style={styles.clearButton}
        >
          {clearing ? (
            <ActivityIndicator color="#D35454" />
          ) : (
            <Text style={styles.clearButtonText}>
              Limpiar
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={saving || clearing || studentsByDay.length === 0}
          onPress={saveAttendanceList}
          style={[
            styles.saveButton,
            (saving || studentsByDay.length === 0) &&
              styles.disabledButton,
          ]}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>
              Guardar asistencias
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ------------------------------------------------
// ESTILOS
// ------------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F8FC',
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: '#F7F8FC',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#F0EAF2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },

  loadingTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#253044',
  },

  loadingSubtitle: {
    color: '#8B95A5',
    fontSize: 13,
    marginTop: 7,
  },

  // HEADER

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 15,
    paddingBottom: 18,
  },

  headerEyebrow: {
    color: '#9A7A9D',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 7,
  },

  headerTitle: {
    color: '#263044',
    fontSize: 25,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: '#8993A3',
    fontSize: 12,
    marginTop: 5,
  },

  profileButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#F0EAF2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8DDEB',
  },

  // STATS

  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 19,
  },

  mainStat: {
    backgroundColor: '#5A215E',
    borderRadius: 20,
    padding: 19,
    marginBottom: 12,
    shadowColor: '#5A215E',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 5,
  },

  mainStatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  mainStatLabel: {
    color: '#E3CDE5',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },

  mainStatNumber: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '800',
    marginTop: 7,
  },

  mainStatDescription: {
    color: '#E3CDE5',
    fontSize: 12,
    marginTop: 2,
  },

  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  statIconText: {
    color: '#FFFFFF',
    fontSize: 27,
  },

  progressBackground: {
    height: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.20)',
    marginTop: 18,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: '#D9B5DE',
  },

  progressText: {
    color: '#E8D8EB',
    fontSize: 10,
    marginTop: 8,
  },

  smallStatsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  smallStat: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EDF0F4',
  },

  smallStatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  smallStatDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  smallStatLabel: {
    color: '#8B95A5',
    fontSize: 11,
    fontWeight: '600',
  },

  smallStatNumber: {
    color: '#263044',
    fontSize: 25,
    fontWeight: '800',
    marginTop: 8,
  },

  // SEARCH

  searchContainer: {
    height: 48,
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#EDF0F4',
    marginBottom: 20,
  },

  searchIcon: {
    fontSize: 25,
    color: '#9BA5B2',
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    height: '100%',
    color: '#263044',
    fontSize: 13,
    outlineStyle: 'none',
  } as any,

  clearSearch: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },

  clearSearchText: {
    fontSize: 23,
    color: '#9BA5B2',
  },

  // DAYS

  daySection: {
    marginBottom: 20,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    marginBottom: 12,
  },

  sectionTitle: {
    color: '#263044',
    fontSize: 15,
    fontWeight: '800',
  },

  sectionHint: {
    color: '#A0A9B5',
    fontSize: 11,
  },

  daySelector: {
    paddingHorizontal: 20,
    gap: 9,
  },

  dayButton: {
    minWidth: 83,
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9EDF2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  selectedDayButton: {
    backgroundColor: '#5A215E',
    borderColor: '#5A215E',
  },

  dayText: {
    color: '#687487',
    fontSize: 12,
    fontWeight: '700',
  },

  selectedDayText: {
    color: '#FFFFFF',
  },

  dayCount: {
    minWidth: 19,
    height: 19,
    paddingHorizontal: 4,
    borderRadius: 7,
    backgroundColor: '#F0F2F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedDayCount: {
    backgroundColor: 'rgba(255,255,255,0.20)',
  },

  dayCountText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#718096',
  },

  selectedDayCountText: {
    color: '#FFFFFF',
  },

  // LIST

  listHeader: {
    paddingHorizontal: 22,
    marginBottom: 10,
  },

  listSubtitle: {
    color: '#9AA4B2',
    fontSize: 11,
    marginTop: 4,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingTop: 3,
    paddingBottom: 25,
    flexGrow: 1,
  },

  // STUDENT CARD

  studentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EDF0F4',
    shadowColor: '#253044',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.035,
    shadowRadius: 7,
    elevation: 2,
  },

  studentTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  studentIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#F0EAF2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  avatarAttended: {
    backgroundColor: '#E5F5EF',
  },

  avatarText: {
    color: '#5A215E',
    fontSize: 13,
    fontWeight: '800',
  },

  studentInfo: {
    flex: 1,
    minWidth: 0,
  },

  studentName: {
    color: '#263044',
    fontSize: 13,
    fontWeight: '800',
  },

  studentEmail: {
    color: '#98A1AE',
    fontSize: 10,
    marginTop: 5,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 5,
  },

  statusAttended: {
    backgroundColor: '#E7F5EF',
  },

  statusPending: {
    backgroundColor: '#FFF4E2',
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
  },

  dotAttended: {
    backgroundColor: '#168B68',
  },

  dotPending: {
    backgroundColor: '#D99A32',
  },

  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },

  textAttended: {
    color: '#168B68',
  },

  textPending: {
    color: '#B47B24',
  },

  studentDivider: {
    height: 1,
    backgroundColor: '#F0F2F5',
    marginVertical: 14,
  },

  attendanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  attendanceLabel: {
    color: '#455166',
    fontSize: 11,
    fontWeight: '800',
  },

  attendanceDescription: {
    color: '#A0A9B5',
    fontSize: 10,
    marginTop: 4,
  },

  // EMPTY

  emptyContainer: {
    flex: 1,
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#F0EAF2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  emptyIconText: {
    color: '#5A215E',
    fontSize: 35,
  },

  emptyTitle: {
    color: '#263044',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },

  emptyDescription: {
    color: '#98A1AE',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 7,
  },

  emptyButton: {
    backgroundColor: '#5A215E',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginTop: 18,
  },

  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  // FOOTER

  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EDF0F4',
    gap: 10,
  },

  clearButton: {
    width: '31%',
    height: 48,
    borderRadius: 13,
    backgroundColor: '#FFF1F1',
    justifyContent: 'center',
    alignItems: 'center',
  },

  clearButtonText: {
    color: '#D35454',
    fontSize: 12,
    fontWeight: '800',
  },

  saveButton: {
    flex: 1,
    height: 48,
    borderRadius: 13,
    backgroundColor: '#5A215E',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#5A215E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.17,
    shadowRadius: 7,
    elevation: 4,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.45,
  },
});

export default Profe;
