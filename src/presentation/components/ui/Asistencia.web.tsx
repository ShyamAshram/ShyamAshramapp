
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { HOST_URL } from '../../../../utils/envconfig';
import { Arrow, Check, Close } from '../../icons/Icons';

interface Student {
  _id: string;
  userName: string;
  userEmail: string;
  attended: boolean;
}

interface AttendanceList {
  _id: string;
  createdAt?: string;
  date?: string;
  students?: Student[];
  [key: string]: any;
}

interface AttendanceGroup {
  title: string;
  dateValue?: string;
  data: AttendanceList[];
}

type DateFilter = 'all' | 'today' | 'week';

const COLORS = {
  primary: '#11688C',
  primaryDark: '#0B4F6C',
  background: '#F5F7FA',
  white: '#FFFFFF',
  text: '#263238',
  secondary: '#718096',
  border: '#E5EAF0',
  green: '#25A56A',
  greenLight: '#E8F7EF',
  red: '#DC5555',
  redLight: '#FDECEC',
  gray: '#9AA5B1',
};

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const getDate = (value?: string): Date | null => {
  if (!value) return null;

  // Evita interpretar fechas YYYY-MM-DD como UTC.
  const dateOnly = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3])
    );
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const formatDate = (value?: string) => {
  const date = getDate(value);

  if (!date) return value || 'Fecha no disponible';

  return date.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const AttendanceListScreen = () => {
  const [attendanceLists, setAttendanceLists] = useState<AttendanceGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchDate, setSearchDate] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [error, setError] = useState('');

  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const fetchAttendanceLists = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const token = await AsyncStorage.getItem('token');

      if (!token) {
        throw new Error('No se encontró el token de autenticación.');
      }

      const response = await axios.get(
        `${HOST_URL}/api/list/attendance-lists`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const responseData = response.data;
      let groupedData: AttendanceGroup[] = [];

      if (
        Array.isArray(responseData) &&
        responseData.length > 0 &&
        responseData[0]._id !== undefined &&
        Array.isArray(responseData[0].lists)
      ) {
        groupedData = responseData.map((group: any) => ({
          title: formatDate(group._id),
          dateValue: group._id,
          data: Array.isArray(group.lists) ? group.lists : [],
        }));
      } else if (Array.isArray(responseData)) {
        groupedData = groupByDate(responseData);
      }

      setAttendanceLists(groupedData);
    } catch (err) {
      console.error('Error al obtener listas de asistencia:', err);
      setError('No fue posible cargar las listas de asistencia.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const groupByDate = (data: AttendanceList[]): AttendanceGroup[] => {
    const grouped: Record<string, AttendanceList[]> = {};

    data.forEach(list => {
      const dateValue = list.createdAt || list.date;
      const date = dateValue
        ? formatDate(dateValue)
        : 'Fecha no disponible';

      if (!grouped[date]) {
        grouped[date] = [];
      }

      grouped[date].push(list);
    });

    return Object.entries(grouped).map(([title, lists]) => ({
      title,
      dateValue: lists[0]?.createdAt || lists[0]?.date,
      data: lists,
    }));
  };

  useEffect(() => {
    fetchAttendanceLists();
  }, [fetchAttendanceLists]);

  const filteredSections = useMemo(() => {
    const query = normalizeText(searchDate);

    const today = startOfDay(new Date());

    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 6);

    return attendanceLists
      .filter(section => {
        const sectionDate =
          getDate(section.dateValue) ||
          getDate(section.data[0]?.createdAt || section.data[0]?.date);

        if (dateFilter === 'today') {
          if (!sectionDate || startOfDay(sectionDate).getTime() !== today.getTime()) {
            return false;
          }
        }

        if (dateFilter === 'week') {
          if (!sectionDate) return false;

          const normalizedDate = startOfDay(sectionDate);

          if (
            normalizedDate < weekAgo ||
            normalizedDate > today
          ) {
            return false;
          }
        }

        if (query) {
          const searchableDate = normalizeText(
            `${section.title} ${section.dateValue || ''}`
          );

          const formattedDate = sectionDate
            ? normalizeText(
                sectionDate.toLocaleDateString('es-CO')
              )
            : '';

          if (
            !searchableDate.includes(query) &&
            !formattedDate.includes(query)
          ) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const dateA = getDate(a.dateValue)?.getTime() || 0;
        const dateB = getDate(b.dateValue)?.getTime() || 0;
        return dateB - dateA;
      });
  }, [attendanceLists, searchDate, dateFilter]);

  const statistics = useMemo(() => {
    const lists = filteredSections.flatMap(section => section.data);

    const students = lists.flatMap(list =>
      Array.isArray(list.students) ? list.students : []
    );

    const attended = students.filter(student => student.attended).length;
    const absent = students.length - attended;

    return {
      lists: lists.length,
      students: students.length,
      attended,
      absent,
    };
  }, [filteredSections]);

  const clearFilters = () => {
    setSearchDate('');
    setDateFilter('all');
  };

  const renderStudent = (student: Student) => (
    <View key={student._id} style={styles.studentRow}>
      <View style={styles.studentInfo}>
        <View
          style={[
            styles.studentAvatar,
            {
              backgroundColor: student.attended
                ? COLORS.greenLight
                : COLORS.redLight,
            },
          ]}
        >
          <Text
            style={[
              styles.avatarLetter,
              {
                color: student.attended
                  ? COLORS.green
                  : COLORS.red,
              },
            ]}
          >
            {(student.userName || '?').charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.studentTextContainer}>
          <Text style={styles.studentName} numberOfLines={1}>
            {student.userName || 'Usuario sin nombre'}
          </Text>

          <Text style={styles.studentEmail} numberOfLines={1}>
            {student.userEmail || 'Sin correo registrado'}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.attendanceBadge,
          {
            backgroundColor: student.attended
              ? COLORS.greenLight
              : COLORS.redLight,
          },
        ]}
      >
        {student.attended ? <Check /> : <Close />}

        <Text
          style={[
            styles.attendanceText,
            {
              color: student.attended
                ? COLORS.green
                : COLORS.red,
            },
          ]}
        >
          {student.attended ? 'Presente' : 'Ausente'}
        </Text>
      </View>
    </View>
  );

  const renderItem = ({ item }: { item: AttendanceList }) => {
    const students = Array.isArray(item.students) ? item.students : [];
    const attended = students.filter(student => student.attended).length;
    const absent = students.length - attended;

    return (
      <View style={styles.listCard}>
        <View style={styles.listHeader}>
          <View>
            <Text style={styles.listTitle}>Registro de asistencia</Text>
            <Text style={styles.listSubtitle}>
              {students.length} {students.length === 1 ? 'estudiante' : 'estudiantes'}
            </Text>
          </View>

          <View style={styles.listSummary}>
            <Text style={styles.presentCount}>{attended} P</Text>
            <Text style={styles.absentCount}>{absent} A</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {students.length > 0 ? (
          students.map(renderStudent)
        ) : (
          <Text style={styles.emptyStudents}>
            Esta lista no tiene estudiantes registrados.
          </Text>
        )}
      </View>
    );
  };

  const renderSectionHeader = ({
    section,
  }: {
    section: AttendanceGroup;
  }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.dateIndicator} />

      <View style={styles.sectionHeaderText}>
        <Text style={styles.sectionDate}>{section.title}</Text>
        <Text style={styles.sectionCount}>
          {section.data.length} {section.data.length === 1 ? 'lista' : 'listas'}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>
          Cargando listas de asistencia...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.screen, { paddingTop: insets.top }]}
      edges={['top']}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Arrow color={COLORS.primary} />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.title}>Asistencia</Text>
            <Text style={styles.subtitle}>
              Historial de clases y estudiantes
            </Text>
          </View>

          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => fetchAttendanceLists(true)}
          >
            <Text style={styles.refreshIcon}>↻</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statistics.lists}</Text>
            <Text style={styles.statLabel}>Listas</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statistics.students}</Text>
            <Text style={styles.statLabel}>Estudiantes</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.green }]}>
              {statistics.attended}
            </Text>
            <Text style={styles.statLabel}>Presentes</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.red }]}>
              {statistics.absent}
            </Text>
            <Text style={styles.statLabel}>Ausentes</Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar fecha: día, mes o año..."
            placeholderTextColor={COLORS.gray}
            value={searchDate}
            onChangeText={setSearchDate}
            maxFontSizeMultiplier={1.3}
          />

          {searchDate.length > 0 && (
            <TouchableOpacity onPress={() => setSearchDate('')}>
              <Text style={styles.clearText}>Limpiar</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filtersContainer}>
          {([
            { label: 'Todas', value: 'all' },
            { label: 'Hoy', value: 'today' },
            { label: 'Últimos 7 días', value: 'week' },
          ] as const).map(filter => {
            const selected = dateFilter === filter.value;

            return (
              <TouchableOpacity
                key={filter.value}
                style={[
                  styles.filterButton,
                  selected && styles.filterButtonActive,
                ]}
                onPress={() => setDateFilter(filter.value)}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.filterTextActive,
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {error ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No se pudo cargar la información</Text>
            <Text style={styles.emptyText}>{error}</Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => fetchAttendanceLists()}
            >
              <Text style={styles.retryText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <SectionList
            sections={filteredSections}
            keyExtractor={(item, index) =>
              item._id || `attendance-${index}`
            }
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            stickySectionHeadersEnabled={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => fetchAttendanceLists(true)}
                colors={[COLORS.primary]}
                tintColor={COLORS.primary}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>
                  No hay resultados
                </Text>
                <Text style={styles.emptyText}>
                  No encontramos listas para los filtros seleccionados.
                </Text>

                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={clearFilters}
                >
                  <Text style={styles.retryText}>Ver todo el historial</Text>
                </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: 17,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 23,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 3,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshIcon: {
    fontSize: 27,
    color: COLORS.primary,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 17,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: COLORS.white,
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statNumber: {
    fontSize: 20,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 4,
  },
  searchContainer: {
    minHeight: 48,
    backgroundColor: COLORS.white,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    height: 46,
    color: COLORS.text,
    fontSize: 13,
    fontFamily: 'Quicksand-Medium',
    outlineStyle: 'none',
  } as any,
  clearText: {
    color: COLORS.primary,
    fontSize: 11,
    fontFamily: 'Quicksand-Bold',
    paddingLeft: 8,
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 11,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.secondary,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  listContent: {
    paddingBottom: 35,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
    gap: 10,
  },
  dateIndicator: {
    width: 4,
    height: 30,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  sectionHeaderText: {
    flex: 1,
  },
  sectionDate: {
    fontSize: 15,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  sectionCount: {
    fontSize: 11,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 2,
  },
  listCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.035,
    shadowRadius: 6,
    elevation: 1,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listTitle: {
    fontSize: 13,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  listSubtitle: {
    fontSize: 11,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 3,
  },
  listSummary: {
    flexDirection: 'row',
    gap: 6,
  },
  presentCount: {
    color: COLORS.green,
    backgroundColor: COLORS.greenLight,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    fontSize: 10,
    fontFamily: 'Quicksand-Bold',
  },
  absentCount: {
    color: COLORS.red,
    backgroundColor: COLORS.redLight,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    fontSize: 10,
    fontFamily: 'Quicksand-Bold',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  studentInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  studentAvatar: {
    width: 35,
    height: 35,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 14,
    fontFamily: 'Quicksand-Bold',
  },
  studentTextContainer: {
    flex: 1,
  },
  studentName: {
    fontSize: 12,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  studentEmail: {
    fontSize: 10,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 3,
  },
  attendanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 8,
  },
  attendanceText: {
    fontSize: 9,
    fontFamily: 'Quicksand-Bold',
  },
  emptyStudents: {
    fontSize: 12,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    paddingVertical: 10,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontFamily: 'Quicksand-Medium',
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 45,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 12,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: 7,
  },
  retryButton: {
    marginTop: 15,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: COLORS.white,
    fontSize: 12,
    fontFamily: 'Quicksand-Bold',
  },
});

export default AttendanceListScreen;
