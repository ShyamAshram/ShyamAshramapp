
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Modal,
  Platform,
  useWindowDimensions,
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HOST_URL } from '../../../../utils/envconfig';

import { Arrow, Clock, Email, Form, Person } from '../../icons/Icons.web';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';

interface User {
  _id: string;
  name: string;
  email: string;
  plan: string;
  planDuration: number;
  planStartDate: string;
  role: string;
}

const COLORS = {
  background: '#F5F3EE',
  surface: '#FFFFFF',
  primary: '#746344',
  primaryDark: '#51452F',
  accent: '#EAE3D6',
  text: '#302D27',
  secondary: '#858074',
  border: '#EAE7DF',
  green: '#617653',
  greenLight: '#EDF1E9',
  red: '#A64C43',
  redLight: '#F8ECE9',
  shadow: '#3C3325',
};

const PLAN_OPTIONS = [
  { label: 'Anualidad', value: 'Anualidad', duration: 365 },
  { label: '6 meses', value: '6 meses', duration: 186 },
  { label: '3 meses', value: '3 meses', duration: 93 },
  { label: 'Ilimitado', value: 'Ilimitado', duration: 30 },
  { label: '4 clases', value: '4 clases', duration: 4 },
  { label: '1 clase', value: '1 clase', duration: 1 },
  { label: 'Sin plan', value: 'No tienes un plan', duration: 0 },
];

const formatDate = (value?: string) => {
  if (!value) return 'Sin fecha';

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return 'Sin fecha';

  return parsed.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const Asignacion = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [accessError, setAccessError] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [planModalVisible, setPlanModalVisible] = useState(false);
  const [dateModalVisible, setDateModalVisible] = useState(false);

  const [draftDate, setDraftDate] = useState(new Date());

  const [savingUserId, setSavingUserId] = useState<string | null>(null);
  const [savingDate, setSavingDate] = useState(false);

  const [feedback, setFeedback] = useState<{
    userId: string;
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const isWide = width >= 760;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setAccessError(false);

    try {
      const token = await AsyncStorage.getItem('token');
      const role = await AsyncStorage.getItem('role');

      if (!token || role !== 'admin') {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      const response = await axios.get(`${HOST_URL}/api/users/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const userList = response.data.filter(
        (user: User) => user.role === 'user'
      );

      setUsers(userList);
      setIsAdmin(true);
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      setAccessError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return users;

    return users.filter(user =>
      (user.name || '').toLowerCase().includes(query) ||
      (user.email || '').toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  const updateUserPlan = async (
    user: User,
    planValue: string,
    duration: number
  ) => {
    setSavingUserId(user._id);
    setFeedback(null);

    try {
      const token = await AsyncStorage.getItem('token');

      await axios.put(
        `${HOST_URL}/api/users/${user._id}`,
        {
          plan: planValue,
          planDuration: duration,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers(previous =>
        previous.map(current =>
          current._id === user._id
            ? {
                ...current,
                plan: planValue,
                planDuration: duration,
              }
            : current
        )
      );

      setFeedback({
        userId: user._id,
        message: 'Plan actualizado correctamente.',
        type: 'success',
      });

      setPlanModalVisible(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error al actualizar el plan:', error);

      setFeedback({
        userId: user._id,
        message: 'No se pudo actualizar el plan. Inténtalo nuevamente.',
        type: 'error',
      });
    } finally {
      setSavingUserId(null);
    }
  };

  const openDateModal = (user: User) => {
    setSelectedUser(user);

    const initialDate = user.planStartDate
      ? new Date(user.planStartDate)
      : new Date();

    setDraftDate(
      Number.isNaN(initialDate.getTime()) ? new Date() : initialDate
    );

    setDateModalVisible(true);
  };

  const updatePlanStartDate = async () => {
    if (!selectedUser) return;

    setSavingDate(true);
    setFeedback(null);

    try {
      const token = await AsyncStorage.getItem('token');

      const newDate = draftDate.toISOString();

      await axios.put(
        `${HOST_URL}/api/users/${selectedUser._id}`,
        {
          planStartDate: newDate,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers(previous =>
        previous.map(user =>
          user._id === selectedUser._id
            ? { ...user, planStartDate: newDate }
            : user
        )
      );

      setFeedback({
        userId: selectedUser._id,
        message: 'Fecha de inicio actualizada correctamente.',
        type: 'success',
      });

      setDateModalVisible(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error al actualizar la fecha:', error);

      setFeedback({
        userId: selectedUser._id,
        message: 'No se pudo actualizar la fecha.',
        type: 'error',
      });
    } finally {
      setSavingDate(false);
    }
  };

  const getPlanStyle = (plan: string) => {
    if (!plan || plan === 'No tienes un plan') {
      return {
        backgroundColor: COLORS.redLight,
        color: COLORS.red,
        label: 'SIN PLAN',
      };
    }

    return {
      backgroundColor: COLORS.greenLight,
      color: COLORS.green,
      label: 'PLAN ACTIVO',
    };
  };

  const renderUser = ({ item }: { item: User }) => {
    const planStyle = getPlanStyle(item.plan);
    const isSaving = savingUserId === item._id;

    return (
      <View style={[styles.userCard, isWide && styles.userCardWide]}>
        {/* USER HEADER */}
        <View style={styles.userHeader}>
          <View style={styles.avatar}>
            <Person color={COLORS.primaryDark} />
          </View>

          <View style={styles.userIdentity}>
            <Text style={styles.userName} numberOfLines={1}>
              {item.name}
            </Text>

            <View style={styles.emailRow}>
              <Email color={COLORS.secondary} />
              <Text style={styles.userEmail} numberOfLines={1}>
                {item.email}
              </Text>
            </View>
          </View>

          <View style={[
            styles.statusBadge,
            { backgroundColor: planStyle.backgroundColor },
          ]}>
            <Text style={[
              styles.statusText,
              { color: planStyle.color },
            ]}>
              {planStyle.label}
            </Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        {/* PLAN INFORMATION */}
        <Text style={styles.fieldLabel}>PLAN ACTUAL</Text>

        <View style={styles.planInfo}>
          <View style={styles.planNameContainer}>
            <View style={styles.planIcon}>
              <Form color={planStyle.color} />
            </View>

            <View style={styles.planTextContainer}>
              <Text style={styles.planName}>
                {item.plan || 'No tienes un plan'}
              </Text>
              <Text style={styles.planDuration}>
                {item.planDuration || 0} días de duración
              </Text>
            </View>
          </View>
        </View>

        {/* DATE */}
        {item.plan && item.plan !== 'No tienes un plan' && (
          <View style={styles.dateContainer}>
            <View style={styles.dateInformation}>
              <View style={styles.dateIcon}>
                <Clock color={COLORS.primary} />
              </View>

              <View>
                <Text style={styles.dateLabel}>Fecha de inicio</Text>
                <Text style={styles.dateValue}>
                  {formatDate(item.planStartDate)}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => openDateModal(item)}
              activeOpacity={0.7}
              accessibilityRole="button"
            >
              <Text style={styles.dateButtonText}>Editar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* CHANGE PLAN */}
        <TouchableOpacity
          style={[
            styles.changePlanButton,
            isSaving && styles.disabledButton,
          ]}
          disabled={isSaving}
          onPress={() => {
            setSelectedUser(item);
            setPlanModalVisible(true);
          }}
          activeOpacity={0.75}
          accessibilityRole="button"
        >
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Form color="#FFFFFF" />
              <Text style={styles.changePlanText}>
                Cambiar plan
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* FEEDBACK */}
        {feedback?.userId === item._id && (
          <View style={[
            styles.feedback,
            feedback.type === 'error'
              ? styles.feedbackError
              : styles.feedbackSuccess,
          ]}>
            <Text style={[
              styles.feedbackText,
              feedback.type === 'error'
                ? styles.feedbackErrorText
                : styles.feedbackSuccessText,
            ]}>
              {feedback.message}
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.stateContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.stateText}>Cargando usuarios...</Text>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.stateContainer}>
        <Text style={styles.stateTitle}>
          {accessError ? 'No se pudo cargar la información' : 'Acceso restringido'}
        </Text>

        <Text style={styles.stateText}>
          {accessError
            ? 'Comprueba tu conexión e inténtalo nuevamente.'
            : 'No tienes permisos para acceder a esta sección.'}
        </Text>

        {accessError && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={fetchUsers}
          >
            <Text style={styles.primaryButtonText}>Reintentar</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[
        styles.content,
        { paddingTop: insets.top + 15 },
      ]}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backIcon}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Arrow color={COLORS.primaryDark} />
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Asignación de planes</Text>
            <Text style={styles.headerSubtitle}>
              Administra las membresías de tu comunidad
            </Text>
          </View>
        </View>

        {/* SUMMARY */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTextContainer}>
            <Text style={styles.summaryLabel}>COMUNIDAD</Text>
            <Text style={styles.summaryTitle}>
              Gestión de usuarios
            </Text>
            <Text style={styles.summaryDescription}>
              Consulta, actualiza y administra los planes.
            </Text>
          </View>

          <View style={styles.summaryCounter}>
            <Text style={styles.summaryNumber}>
              {users.length}
            </Text>
            <Text style={styles.summaryCounterLabel}>
              USUARIOS
            </Text>
          </View>
        </View>

        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <View style={styles.searchIcon}>
            <Person color={COLORS.secondary} />
          </View>

          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nombre o correo..."
            placeholderTextColor="#A19B90"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            accessibilityLabel="Buscar usuarios"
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

        {/* LIST HEADER */}
        <View style={styles.listHeader}>
          <View>
            <Text style={styles.listTitle}>Usuarios registrados</Text>
            <Text style={styles.listSubtitle}>
              {filteredUsers.length} resultado(s)
            </Text>
          </View>
        </View>

        {/* USERS */}
        <FlatList
          data={filteredUsers}
          keyExtractor={item => item._id}
          renderItem={renderUser}
          key={isWide ? 'wide' : 'narrow'}
          numColumns={isWide ? 2 : 1}
          columnWrapperStyle={isWide ? styles.columnWrapper : undefined}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          style={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIcon}>
                <Person color={COLORS.secondary} />
              </View>

              <Text style={styles.emptyTitle}>
                {searchQuery
                  ? 'No encontramos usuarios'
                  : 'No hay usuarios registrados'}
              </Text>

              <Text style={styles.emptyDescription}>
                {searchQuery
                  ? 'Prueba con otro nombre o correo electrónico.'
                  : 'Cuando haya usuarios registrados, aparecerán aquí.'}
              </Text>

              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setSearchQuery('')}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearButtonText}>
                    Limpiar búsqueda
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      </View>

      {/* PLAN MODAL */}
      <Modal
        visible={planModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setPlanModalVisible(false);
          setSelectedUser(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>MEMBRESÍA</Text>
                <Text style={styles.modalTitle}>Cambiar plan</Text>
              </View>

              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => {
                  setPlanModalVisible(false);
                  setSelectedUser(null);
                }}
              >
                <Text style={styles.modalCloseText}>×</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDescription}>
              {selectedUser?.name}
            </Text>

            <Text style={styles.modalHint}>
              Selecciona el nuevo plan para este usuario.
            </Text>

            {PLAN_OPTIONS.map(option => {
              const isCurrent = selectedUser?.plan === option.value;

              return (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.planOption,
                    isCurrent && styles.planOptionSelected,
                  ]}
                  disabled={savingUserId !== null}
                  onPress={() => {
                    if (selectedUser) {
                      updateUserPlan(
                        selectedUser,
                        option.value,
                        option.duration
                      );
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.planOptionTextContainer}>
                    <Text style={[
                      styles.planOptionTitle,
                      isCurrent && styles.planOptionTitleSelected,
                    ]}>
                      {option.label}
                    </Text>

                    <Text style={styles.planOptionDuration}>
                      {option.duration === 0
                        ? 'Sin duración'
                        : `${option.duration} días`}
                    </Text>
                  </View>

                  {isCurrent && (
                    <Text style={styles.currentPlanLabel}>
                      ACTUAL
                    </Text>
                  )}

                  {savingUserId === selectedUser?._id &&
                    selectedUser?.plan !== option.value && (
                    <ActivityIndicator
                      size="small"
                      color={COLORS.primary}
                    />
                  )}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => {
                setPlanModalVisible(false);
                setSelectedUser(null);
              }}
              disabled={savingUserId !== null}
            >
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* DATE MODAL */}
      <Modal
        visible={dateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setDateModalVisible(false);
          setSelectedUser(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dateModalCard}>
            <Text style={styles.modalEyebrow}>MEMBRESÍA</Text>
            <Text style={styles.modalTitle}>Fecha de inicio</Text>

            <Text style={styles.modalDescription}>
              {selectedUser?.name}
            </Text>

            <View style={styles.datePickerContainer}>
              <DateTimePicker
                value={draftDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_event, selectedDate) => {
                  if (selectedDate) {
                    setDraftDate(selectedDate);
                  }
                }}
                style={styles.datePicker}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setDateModalVisible(false);
                  setSelectedUser(null);
                }}
                disabled={savingDate}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={updatePlanStartDate}
                disabled={savingDate}
              >
                {savingDate ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.modalSaveText}>
                    Guardar fecha
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    flex: 1,
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
    paddingHorizontal: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 25,
  },

  backIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  } as any,

  headerTextContainer: {
    flex: 1,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },

  summaryCard: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 21,
    padding: 23,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },

  summaryTextContainer: {
    flex: 1,
  },

  summaryLabel: {
    color: '#D7CDBB',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.6,
    marginBottom: 8,
  },

  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },

  summaryDescription: {
    color: '#E3DDCF',
    fontSize: 12,
    marginTop: 7,
    lineHeight: 18,
    maxWidth: 360,
  },

  summaryCounter: {
    width: 78,
    height: 78,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 15,
  },

  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
  },

  summaryCounterLabel: {
    color: '#E3DDCF',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 54,
    marginBottom: 27,
  },

  searchIcon: {
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    outlineStyle: 'none',
  } as any,

  clearSearch: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  } as any,

  clearSearchText: {
    color: COLORS.secondary,
    fontSize: 25,
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  listTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },

  listSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },

  list: {
    flex: 1,
  },

  listContent: {
    paddingBottom: 35,
    flexGrow: 1,
  },

  columnWrapper: {
    gap: 16,
  },

  userCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: COLORS.surface,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 19,
    marginBottom: 15,
  },

  userCardWide: {
    maxWidth: '50%',
  },

  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  avatar: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  userIdentity: {
    flex: 1,
    minWidth: 0,
  },

  userName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 5,
  },

  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  userEmail: {
    flex: 1,
    color: COLORS.secondary,
    fontSize: 10,
  },

  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },

  statusText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 17,
  },

  fieldLabel: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 10,
  },

  planInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },

  planNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  planIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  planTextContainer: {
    flex: 1,
  },

  planName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
  },

  planDuration: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 4,
  },

  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F7F3',
    borderRadius: 13,
    padding: 12,
    marginBottom: 16,
  },

  dateInformation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  dateIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dateLabel: {
    color: COLORS.secondary,
    fontSize: 9,
  },

  dateValue: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
  },

  dateButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: COLORS.accent,
    cursor: 'pointer',
  } as any,

  dateButtonText: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: '800',
  },

  changePlanButton: {
    minHeight: 43,
    backgroundColor: COLORS.primaryDark,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    cursor: 'pointer',
  } as any,

  changePlanText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.6,
  },

  feedback: {
    borderRadius: 9,
    padding: 10,
    marginTop: 12,
  },

  feedbackSuccess: {
    backgroundColor: COLORS.greenLight,
  },

  feedbackError: {
    backgroundColor: COLORS.redLight,
  },

  feedbackText: {
    fontSize: 11,
    lineHeight: 16,
  },

  feedbackSuccessText: {
    color: COLORS.green,
  },

  feedbackErrorText: {
    color: COLORS.red,
  },

  emptyContainer: {
    flex: 1,
    minHeight: 260,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 19,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 7,
    maxWidth: 300,
  },

  clearButton: {
    marginTop: 16,
    padding: 10,
  },

  clearButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(35,31,25,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 23,
    maxHeight: '90%',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  modalEyebrow: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 7,
  },

  modalTitle: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '900',
  },

  modalDescription: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 17,
  },

  modalHint: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
    marginBottom: 17,
  },

  modalClose: {
    width: 33,
    height: 33,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalCloseText: {
    color: COLORS.secondary,
    fontSize: 23,
  },

  planOption: {
    minHeight: 57,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
    cursor: 'pointer',
  } as any,

  planOptionSelected: {
    backgroundColor: COLORS.greenLight,
    borderColor: '#C8D5BE',
  },

  planOptionTextContainer: {
    flex: 1,
  },

  planOptionTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '800',
  },

  planOptionTitleSelected: {
    color: COLORS.green,
  },

  planOptionDuration: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 4,
  },

  currentPlanLabel: {
    color: COLORS.green,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },

  modalCancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 13,
    marginTop: 8,
  },

  modalCancelText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '800',
  },

  dateModalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 24,
  },

  datePickerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    minHeight: 65,
  },

  datePicker: {
    width: '100%',
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },

  modalSaveButton: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 11,
    minWidth: 115,
    alignItems: 'center',
  },

  modalSaveText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },

  stateContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  stateTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },

  stateText: {
    color: COLORS.secondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },

  primaryButton: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 11,
    paddingHorizontal: 23,
    paddingVertical: 12,
    marginTop: 20,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  backButton: {
    padding: 13,
    marginTop: 8,
  },

  backButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
});

export default Asignacion;
