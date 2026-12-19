
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  TextInput,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as XLSX from 'xlsx';
import { HOST_URL } from '../../../../utils/envconfig';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Modal } from 'react-native';

interface User {
  _id: string;
  name: string;
  email: string;
  plan: string;
  planDuration: number;
  phonenumber: string;
  role: string;
  createdAt: string;
}

const Excel = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const fetchUsers = useCallback(async () => {
    try {
      setError('');

      const token = await AsyncStorage.getItem('token');
      const userRole = await AsyncStorage.getItem('role');

      setIsAdmin(userRole === 'admin');

      if (userRole !== 'admin') {
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (!token) {
        throw new Error('Tu sesión ha expirado. Inicia sesión nuevamente.');
      }

      const response = await axios.get(`${HOST_URL}/api/users/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const usersWithRoleUser = response.data.filter(
        (user: User) => user.role === 'user'
      );

      setUsers(usersWithRoleUser);
    } catch (err: any) {
      console.error('Error al obtener los usuarios:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'No fue posible cargar los usuarios.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);
const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (date: Date) => {
  return date.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const calendarDays = useMemo(() => {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // La semana comienza el lunes.
  const offset = (firstDay + 6) % 7;

  return [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
}, [calendarMonth]);

const exportUsers = useMemo(() => {
  if (!selectedDate) return users;

  const startDate = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate()
  );

  return users.filter(user => {
    if (!user.createdAt) return false;

    const createdAt = new Date(user.createdAt);

    if (Number.isNaN(createdAt.getTime())) return false;

    return createdAt >= startDate;
  });
}, [users, selectedDate]);
  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return users;

    return users.filter(user =>
      (user.name || '').toLowerCase().includes(query) ||
      (user.email || '').toLowerCase().includes(query) ||
      (user.plan || '').toLowerCase().includes(query) ||
      (user.phonenumber || '').toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  const handleExportAllUsers = () => {
   if (exportUsers.length === 0) {
    setError('No hay usuarios registrados desde esa fecha.');
    return;
  }



    try {
      setExporting(true);
      setError('');
      setSuccess('');

    const formattedData = exportUsers.map(user => ({
      Nombre: user.name || '',
      Teléfono: user.phonenumber || '',
      Correo: user.email || '',
      Plan: user.plan || '',
      'Duración del plan': user.planDuration ?? 0,
      'Fecha de registro': user.createdAt
        ? formatDisplayDate(new Date(user.createdAt))
        : '',
    }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);

      worksheet['!cols'] = [
        { wch: 28 },
        { wch: 18 },
        { wch: 32 },
        { wch: 20 },
        { wch: 22 },
      ];

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Usuarios');

      const excelData = XLSX.write(workbook, {
        type: 'array',
        bookType: 'xlsx',
      });

      const blob = new Blob([excelData], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = selectedDate
        ? `Usuarios_desde_${formatDate(selectedDate)}.xlsx`
        : 'Usuarios_completos.xlsx';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);

      setSuccess('El archivo Excel se generó correctamente.');

      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      console.error('Error al exportar a Excel:', err);
      setError('No se pudo generar el archivo Excel.');
    } finally {
      setExporting(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const getInitials = (name: string) => {
    return (name || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  };

  const renderUser = ({ item }: { item: User }) => (
    <View style={styles.userCard}>
      <View style={styles.userCardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {getInitials(item.name)}
          </Text>
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName} numberOfLines={1}>
            {item.name || 'Usuario sin nombre'}
          </Text>
          <Text style={styles.userEmail} numberOfLines={1}>
            {item.email}
          </Text>
        </View>

        <View style={styles.userBadge}>
          <Text style={styles.userBadgeText}>USUARIO</Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.userDetails}>
        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>PLAN ACTUAL</Text>
          <Text style={styles.detailValue} numberOfLines={1}>
            {item.plan || 'Sin plan'}
          </Text>
        </View>

        <View style={styles.detailBox}>
          <Text style={styles.detailLabel}>DURACIÓN</Text>
          <Text style={styles.detailValue}>
            {item.planDuration ?? 0} días
          </Text>
        </View>
      </View>

      {item.phonenumber ? (
        <View style={styles.phoneContainer}>
          <Text style={styles.phoneLabel}>TELÉFONO</Text>
          <Text style={styles.phoneValue}>{item.phonenumber}</Text>
        </View>
      ) : null}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0E7490" />
          <Text style={styles.loadingText}>Cargando usuarios...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionIcon}>⊘</Text>
          <Text style={styles.permissionTitle}>Acceso restringido</Text>
          <Text style={styles.permissionDescription}>
            No tienes permisos para acceder a esta sección.
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Volver</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[
        styles.container,
        { paddingTop: 12, paddingBottom: Math.max(insets.bottom, 12) },
      ]}>
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            hitSlop={10}
          >
            <Text style={styles.backArrow}>‹</Text>
            <Text style={styles.backButtonText}>Volver</Text>
          </Pressable>

          <View style={styles.headerContent}>
            <View style={styles.headerText}>
              <Text style={styles.eyebrow}>ADMINISTRACIÓN</Text>
              <Text style={styles.title}>Exportar usuarios</Text>
              <Text style={styles.subtitle}>
                Consulta y descarga la información de tus usuarios.
              </Text>
            </View>

            <View style={styles.headerIcon}>
              <Text style={styles.headerIconText}>▤</Text>
            </View>
          </View>
        </View>

        {/* STATISTICS */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Text style={styles.statIconText}>♙</Text>
            </View>

            <View>
              <Text style={styles.statNumber}>{users.length}</Text>
              <Text style={styles.statLabel}>Usuarios registrados</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.statIconGreen]}>
              <Text style={styles.statIconText}>✓</Text>
            </View>

            <View>
              <Text style={styles.statNumber}>
                {filteredUsers.length}
              </Text>
              <Text style={styles.statLabel}>Resultados encontrados</Text>
            </View>
          </View>
        </View>

        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nombre, correo, teléfono o plan..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          {searchQuery.length > 0 && (
            <Pressable
              style={styles.clearSearchButton}
              onPress={() => setSearchQuery('')}
            >
              <Text style={styles.clearSearchText}>×</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.dateFilterContainer}>
          <View style={styles.dateFilterHeader}>
            <View>
              <Text style={styles.dateFilterTitle}>
                Filtrar por fecha de registro
              </Text>
              <Text style={styles.dateFilterSubtitle}>
                Exporta usuarios registrados desde un día específico.
              </Text>
            </View>
          </View>

          <View style={styles.dateActions}>
            <Pressable
              style={styles.datePickerButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.datePickerIcon}>▦</Text>
              <Text style={styles.datePickerText}>
                {selectedDate
                  ? formatDisplayDate(selectedDate)
                  : 'Seleccionar fecha'}
              </Text>
            </Pressable>

            {selectedDate && (
              <Pressable
                style={styles.clearDateButton}
                onPress={() => setSelectedDate(null)}
              >
                <Text style={styles.clearDateText}>Limpiar</Text>
              </Pressable>
            )}
          </View>

          <Text style={styles.dateResultText}>
            {exportUsers.length} usuarios cumplen con el filtro
          </Text>
        </View>

        {/* EXPORT */}
        <Pressable
          style={[
            styles.exportButton,
            (exporting || users.length === 0) && styles.exportButtonDisabled,
          ]}
          onPress={handleExportAllUsers}
          disabled={exporting || exportUsers.length === 0}
        >
          <View style={styles.exportIconContainer}>
            <Text style={styles.exportIcon}>↓</Text>
          </View>

          <View style={styles.exportTextContainer}>
            <Text style={styles.exportButtonTitle}>
              {exporting ? 'Generando archivo...' : 'Descargar Excel'}
            </Text>
            <Text style={styles.exportButtonSubtitle}>
              {selectedDate
                ? `Exportar ${exportUsers.length} usuarios desde ${formatDate(selectedDate)}`
                : `Exportar los ${users.length} usuarios registrados`}
            </Text>
          </View>

          {exporting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.exportArrow}>→</Text>
          )}
        </Pressable>

        {success ? (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>✓ {success}</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>

            <Pressable onPress={fetchUsers}>
              <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}

        {/* USER LIST */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Listado de usuarios</Text>
          <Text style={styles.resultCount}>
            {filteredUsers.length} resultados
          </Text>
        </View>

        <FlatList
          data={filteredUsers}
          keyExtractor={user => user._id}
          renderItem={renderUser}
          style={styles.userList}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#0E7490"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>⌕</Text>
              <Text style={styles.emptyTitle}>
                No se encontraron usuarios
              </Text>
              <Text style={styles.emptyDescription}>
                Intenta buscar con otro nombre o correo electrónico.
              </Text>
            </View>
          }
        />
      </View>
      <Modal
  visible={showDatePicker}
  transparent
  animationType="fade"
  onRequestClose={() => setShowDatePicker(false)}
>
  <View style={styles.calendarOverlay}>
    <View style={styles.calendarModal}>
      <View style={styles.calendarHeader}>
        <Text style={styles.calendarTitle}>
          Fecha de registro
        </Text>

        <Pressable onPress={() => setShowDatePicker(false)}>
          <Text style={styles.calendarClose}>×</Text>
        </Pressable>
      </View>

      <View style={styles.monthNavigation}>
        <Pressable
          onPress={() =>
            setCalendarMonth(previous =>
              new Date(
                previous.getFullYear(),
                previous.getMonth() - 1,
                1
              )
            )
          }
          style={styles.monthArrow}
        >
          <Text style={styles.monthArrowText}>‹</Text>
        </Pressable>

        <Text style={styles.monthTitle}>
          {calendarMonth.toLocaleDateString('es-CO', {
            month: 'long',
            year: 'numeric',
          })}
        </Text>

        <Pressable
          onPress={() =>
            setCalendarMonth(previous =>
              new Date(
                previous.getFullYear(),
                previous.getMonth() + 1,
                1
              )
            )
          }
          style={styles.monthArrow}
        >
          <Text style={styles.monthArrowText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.calendarGrid}>
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(day => (
          <View key={day} style={styles.calendarCell}>
            <Text style={styles.weekDayText}>{day}</Text>
          </View>
        ))}

        {calendarDays.map((day, index) => {
          if (!day) {
            return (
              <View key={`empty-${index}`} style={styles.calendarCell} />
            );
          }

          const date = new Date(
            calendarMonth.getFullYear(),
            calendarMonth.getMonth(),
            day
          );

          const active =
            selectedDate !== null &&
            formatDate(selectedDate) === formatDate(date);

          const isFuture = date > new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            new Date().getDate()
          );

          return (
            <Pressable
              key={day}
              disabled={isFuture}
              style={[
                styles.calendarCell,
                styles.calendarDay,
                active && styles.calendarDayActive,
                isFuture && styles.calendarDayDisabled,
              ]}
              onPress={() => {
                setSelectedDate(date);
                setShowDatePicker(false);
              }}
            >
              <Text
                style={[
                  styles.calendarDayText,
                  active && styles.calendarDayTextActive,
                  isFuture && styles.calendarDayTextDisabled,
                ]}
              >
                {day}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={styles.calendarCancel}
        onPress={() => setShowDatePicker(false)}
      >
        <Text style={styles.calendarCancelText}>Cancelar</Text>
      </Pressable>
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
  dateFilterHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
},
  dateFilterContainer: {
  backgroundColor: '#FFFFFF',
  borderRadius: 14,
  borderWidth: 1,
  borderColor: '#E8EDF3',
  padding: 14,
  marginBottom: 13,
},

dateFilterTitle: {
  color: '#243B53',
  fontSize: 13,
  fontWeight: '800',
},

dateFilterSubtitle: {
  color: '#8292A7',
  fontSize: 11,
  marginTop: 4,
},

dateActions: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
  marginTop: 12,
},

datePickerButton: {
  flex: 1,
  minWidth: 0,
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#F5F8FA',
  borderWidth: 1,
  borderColor: '#DCE4EC',
  borderRadius: 10,
  padding: 12,
},

datePickerIcon: {
  color: '#0E7490',
  fontSize: 18,
  marginRight: 9,
},

datePickerText: {
  color: '#334E68',
  fontSize: 12,
  fontWeight: '600',
},

clearDateButton: {
  padding: 10,
  flexGrow: 0,
},

clearDateText: {
  color: '#DC5555',
  fontSize: 12,
  fontWeight: '700',
},

dateResultText: {
  color: '#0E7490',
  fontSize: 11,
  fontWeight: '700',
  marginTop: 10,
},

calendarOverlay: {
  flex: 1,
  backgroundColor: 'rgba(15,23,42,0.55)',
  justifyContent: 'center',
  alignItems: 'center',
  padding: 18,
},

calendarModal: {
  width: '100%',
  maxWidth: 380,
  backgroundColor: '#FFFFFF',
  borderRadius: 18,
  padding: 20,
},

calendarHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},

calendarTitle: {
  color: '#172B4D',
  fontSize: 18,
  fontWeight: '800',
},

calendarClose: {
  fontSize: 26,
  color: '#64748B',
},

monthNavigation: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginVertical: 20,
},

monthTitle: {
  color: '#334E68',
  fontSize: 14,
  fontWeight: '800',
  textTransform: 'capitalize',
},

monthArrow: {
  width: 34,
  height: 34,
  borderRadius: 9,
  backgroundColor: '#E5F4F6',
  alignItems: 'center',
  justifyContent: 'center',
},

monthArrowText: {
  color: '#0E7490',
  fontSize: 25,
},

calendarGrid: {
  flexDirection: 'row',
  flexWrap: 'wrap',
},

calendarCell: {
  width: '14.2857%',
  height: 42,
  alignItems: 'center',
  justifyContent: 'center',
},

weekDayText: {
  color: '#94A3B8',
  fontSize: 12,
  fontWeight: '800',
},

calendarDay: {
  borderRadius: 10,
},

calendarDayActive: {
  backgroundColor: '#0E7490',
},

calendarDayDisabled: {
  opacity: 0.3,
},

calendarDayText: {
  color: '#334E68',
  fontSize: 13,
  fontWeight: '600',
},

calendarDayTextActive: {
  color: '#FFFFFF',
  fontWeight: '800',
},

calendarDayTextDisabled: {
  color: '#CBD5E1',
},

calendarCancel: {
  marginTop: 16,
  alignItems: 'center',
  padding: 12,
},

calendarCancelText: {
  color: '#64748B',
  fontSize: 13,
  fontWeight: '700',
},
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    paddingHorizontal: 22,
  },
  header: {
    marginBottom: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 17,
  },
  backArrow: {
    fontSize: 25,
    lineHeight: 26,
    color: '#0E7490',
    marginRight: 6,
  },
  backButtonText: {
    color: '#334E68',
    fontSize: 13,
    fontWeight: '700',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    color: '#0E7490',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.3,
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
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#DDF3F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  headerIconText: {
    fontSize: 27,
    color: '#0E7490',
    fontWeight: '700',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 17,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EDF3',
    borderRadius: 15,
    padding: 14,
    gap: 11,
  },
  statIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#E5F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconGreen: {
    backgroundColor: '#E8F7EF',
  },
  statIconText: {
    fontSize: 20,
    color: '#0E7490',
    fontWeight: '800',
  },
  statNumber: {
    color: '#172B4D',
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: '#8292A7',
    fontSize: 10,
    marginTop: 2,
  },
  searchContainer: {
    height: 49,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    marginBottom: 13,
  },
  searchIcon: {
    color: '#8292A7',
    fontSize: 25,
    marginRight: 9,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    color: '#243B53',
    fontSize: 13,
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
  clearSearchText: {
    color: '#64748B',
    fontSize: 21,
    lineHeight: 24,
  },
  exportButton: {
    minHeight: 76,
    backgroundColor: '#0E7490',
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },
  exportButtonDisabled: {
    opacity: 0.55,
  },
  exportIconContainer: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  exportIcon: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '700',
  },
  exportTextContainer: {
    flex: 1,
    minWidth: 0,
  },
  exportButtonTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  exportButtonSubtitle: {
    color: '#D5F0F3',
    fontSize: 11,
    marginTop: 4,
  },
  exportArrow: {
    color: '#FFFFFF',
    fontSize: 24,
    marginLeft: 10,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#243B53',
    fontSize: 16,
    fontWeight: '800',
  },
  resultCount: {
    color: '#8292A7',
    fontSize: 11,
  },
  userList: {
    flex: 1,
    minHeight: 0,
  },
  listContent: {
    paddingBottom: 25,
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    padding: 15,
    marginBottom: 11,
  },
  userCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#E5F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  avatarText: {
    color: '#0E7490',
    fontSize: 14,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    color: '#243B53',
    fontSize: 14,
    fontWeight: '800',
  },
  userEmail: {
    color: '#8292A7',
    fontSize: 11,
    marginTop: 4,
  },
  userBadge: {
    backgroundColor: '#E8F7EF',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    marginLeft: 7,
  },
  userBadgeText: {
    color: '#18794E',
    fontSize: 9,
    fontWeight: '800',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EDF1F5',
    marginVertical: 13,
  },
  userDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  detailBox: {
    flex: 1,
    minWidth: 0,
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
  phoneContainer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EDF1F5',
  },
  phoneLabel: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '800',
    marginBottom: 4,
  },
  phoneValue: {
    color: '#334E68',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 45,
  },
  emptyIcon: {
    color: '#94A3B8',
    fontSize: 35,
    marginBottom: 10,
  },
  emptyTitle: {
    color: '#334E68',
    fontSize: 15,
    fontWeight: '800',
  },
  emptyDescription: {
    color: '#8292A7',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#718096',
    fontSize: 13,
    marginTop: 12,
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },
  permissionIcon: {
    color: '#D97706',
    fontSize: 45,
    marginBottom: 12,
  },
  permissionTitle: {
    color: '#243B53',
    fontSize: 19,
    fontWeight: '800',
  },
  permissionDescription: {
    color: '#8292A7',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  successBanner: {
    backgroundColor: '#E8F7EF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  successText: {
    color: '#18794E',
    fontSize: 12,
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
    fontSize: 12,
  },
  retryText: {
    color: '#0E7490',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 7,
  },
});

export default Excel;
