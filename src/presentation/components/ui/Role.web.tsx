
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
  Alert,
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HOST_URL } from '../../../../utils/envconfig';
import { Arrow, Person, Email } from '../../icons/Icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

interface User {
  _id: string;
  name: string;
  email: string;
  plan: string;
  planDuration: number;
  role: string;
}

interface RoleOption {
  label: string;
  value: string;
  description: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    label: 'Administrador',
    value: 'admin',
    description: 'Acceso a la administración de la plataforma.',
  },
  {
    label: 'Profesor',
    value: 'profe',
    description: 'Acceso a las funciones de profesor.',
  },
  {
    label: 'Usuario',
    value: 'user',
    description: 'Acceso estándar de usuario.',
  },
];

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
  purple: '#7952A0',
  purpleLight: '#F1EAF8',
  red: '#DC5555',
  redLight: '#FDECEC',
  gray: '#9AA5B1',
};

const getRoleInfo = (role: string) => {
  switch (role) {
    case 'admin':
      return {
        label: 'Administrador',
        color: COLORS.purple,
        background: COLORS.purpleLight,
      };
    case 'profe':
      return {
        label: 'Profesor',
        color: COLORS.primary,
        background: '#E8F3F8',
      };
    default:
      return {
        label: 'Usuario',
        color: COLORS.green,
        background: COLORS.greenLight,
      };
  }
};

const Role = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [pendingRole, setPendingRole] = useState('');
  const [savingUserId, setSavingUserId] = useState<string | null>(null);

  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = await AsyncStorage.getItem('token');
      const userRole = await AsyncStorage.getItem('role');

      if (!token || userRole !== 'admin') {
        setIsAdmin(false);
        return;
      }

      setIsAdmin(true);

      const response = await axios.get(`${HOST_URL}/api/users/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error al obtener usuarios:', err);
      setError('No fue posible cargar los usuarios.');
    } finally {
      setLoading(false);
      setCheckingAccess(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const statistics = useMemo(() => ({
    total: users.length,
    admins: users.filter(user => user.role === 'admin').length,
    teachers: users.filter(user => user.role === 'profe').length,
    regular: users.filter(user => user.role === 'user').length,
  }), [users]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return users.filter(user => {
      const matchesSearch =
        (user.name || '').toLowerCase().includes(query) ||
        (user.email || '').toLowerCase().includes(query);

      const matchesRole =
        selectedFilter === 'all' || user.role === selectedFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, selectedFilter]);

  const openRoleSelector = (user: User) => {
    setSelectedUser(user);
    setPendingRole(user.role);
  };

  const closeRoleSelector = () => {
    if (savingUserId) return;

    setSelectedUser(null);
    setPendingRole('');
  };

  const updateRole = async () => {
    if (!selectedUser || !pendingRole) return;

    if (selectedUser.role === pendingRole) {
      closeRoleSelector();
      return;
    }

    const userId = selectedUser._id;
    const newRole = pendingRole;

    try {
      setSavingUserId(userId);

      const token = await AsyncStorage.getItem('token');

      if (!token) {
        throw new Error('No se encontró el token de autenticación.');
      }

      const response = await axios.put(
        `${HOST_URL}/api/users/${userId}/change-role`,
        {
          userId,
          role: newRole,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Actualizar la interfaz solamente después de confirmar el servidor.
      setUsers(previous =>
        previous.map(user =>
          user._id === userId
            ? { ...user, role: newRole }
            : user
        )
      );

      setSelectedUser(null);
      setPendingRole('');

      console.log('Usuario actualizado:', response.data);
    } catch (err) {
      console.error('Error al actualizar el rol:', err);
      Alert.alert(
        'No se pudo actualizar',
        'Ocurrió un error al cambiar el rol. Inténtalo nuevamente.'
      );
    } finally {
      setSavingUserId(null);
    }
  };

  const renderUser = ({ item }: { item: User }) => {
    const roleInfo = getRoleInfo(item.role);
    const isSaving = savingUserId === item._id;

    return (
      <View style={styles.userCard}>
        <View style={styles.userHeader}>
          <View style={styles.userIdentity}>
            <View style={[
              styles.avatar,
              { backgroundColor: roleInfo.background },
            ]}>
              <Text style={[
                styles.avatarText,
                { color: roleInfo.color },
              ]}>
                {(item.name || '?').charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.userDetails}>
              <Text style={styles.userName} numberOfLines={1}>
                {item.name || 'Usuario sin nombre'}
              </Text>

              <View style={styles.emailRow}>
                <Email />
                <Text style={styles.userEmail} numberOfLines={1}>
                  {item.email || 'Sin correo registrado'}
                </Text>
              </View>
            </View>
          </View>

          <View style={[
            styles.roleBadge,
            { backgroundColor: roleInfo.background },
          ]}>
            <Text style={[
              styles.roleBadgeText,
              { color: roleInfo.color },
            ]}>
              {roleInfo.label}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.cardFooter}>
          <View style={styles.currentRoleContainer}>
            <Text style={styles.currentRoleLabel}>ROL ACTUAL</Text>
            <Text style={[
              styles.currentRoleValue,
              { color: roleInfo.color },
            ]}>
              {roleInfo.label}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.changeButton,
              isSaving && styles.disabledButton,
            ]}
            onPress={() => openRoleSelector(item)}
            disabled={!!savingUserId}
            activeOpacity={0.8}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Text style={styles.changeButtonText}>
                Cambiar rol
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (checkingAccess || loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>
          Verificando permisos...
        </Text>
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorTitle}>Acceso restringido</Text>
        <Text style={styles.errorText}>
          No tienes permiso para acceder a esta pantalla.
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
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Arrow />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.title}>Roles y permisos</Text>
            <Text style={styles.subtitle}>
              Administra los accesos de los usuarios
            </Text>
          </View>
        </View>

        {/* STATISTICS */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {statistics.total}
            </Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.purple }]}>
              {statistics.admins}
            </Text>
            <Text style={styles.statLabel}>Admins</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.primary }]}>
              {statistics.teachers}
            </Text>
            <Text style={styles.statLabel}>Profesores</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.green }]}>
              {statistics.regular}
            </Text>
            <Text style={styles.statLabel}>Usuarios</Text>
          </View>
        </View>

        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nombre o correo..."
            placeholderTextColor={COLORS.gray}
            value={searchQuery}
            onChangeText={setSearchQuery}
            maxFontSizeMultiplier={1.3}
          />

          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearText}>Limpiar</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* FILTERS */}
        <View style={styles.filtersContainer}>
          {[
            { label: 'Todos', value: 'all' },
            { label: 'Admins', value: 'admin' },
            { label: 'Profesores', value: 'profe' },
            { label: 'Usuarios', value: 'user' },
          ].map(filter => {
            const active = selectedFilter === filter.value;

            return (
              <TouchableOpacity
                key={filter.value}
                style={[
                  styles.filterButton,
                  active && styles.filterButtonActive,
                ]}
                onPress={() => setSelectedFilter(filter.value)}
              >
                <Text style={[
                  styles.filterText,
                  active && styles.filterTextActive,
                ]}>
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Usuarios registrados</Text>
          <Text style={styles.listCount}>
            {filteredUsers.length} resultados
          </Text>
        </View>

        {/* USER LIST */}
        {error ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              style={styles.changeButton}
              onPress={fetchUsers}
            >
              <Text style={styles.changeButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredUsers}
            keyExtractor={item => item._id}
            renderItem={renderUser}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            refreshing={loading}
            onRefresh={fetchUsers}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>
                  No se encontraron usuarios
                </Text>
                <Text style={styles.emptyText}>
                  Intenta modificar los filtros de búsqueda.
                </Text>
              </View>
            }
          />
        )}
      </View>

      {/* ROLE SELECTOR MODAL */}
      <Modal
        visible={!!selectedUser}
        transparent
        animationType="fade"
        onRequestClose={closeRoleSelector}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIcon}>
                <Person />
              </View>

              <TouchableOpacity
                onPress={closeRoleSelector}
                disabled={!!savingUserId}
              >
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalTitle}>Cambiar rol</Text>

            <Text style={styles.modalSubtitle}>
              Selecciona el nuevo nivel de acceso para:
            </Text>

            <Text style={styles.modalUserName}>
              {selectedUser?.name}
            </Text>

            <View style={styles.roleOptions}>
              {ROLE_OPTIONS.map(option => {
                const active = pendingRole === option.value;
                const info = getRoleInfo(option.value);

                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.roleOption,
                      active && {
                        borderColor: info.color,
                        backgroundColor: info.background,
                      },
                    ]}
                    onPress={() => setPendingRole(option.value)}
                    disabled={!!savingUserId}
                  >
                    <View style={styles.roleOptionText}>
                      <Text style={[
                        styles.roleOptionTitle,
                        active && { color: info.color },
                      ]}>
                        {option.label}
                      </Text>

                      <Text style={styles.roleOptionDescription}>
                        {option.description}
                      </Text>
                    </View>

                    <View style={[
                      styles.radioOuter,
                      active && { borderColor: info.color },
                    ]}>
                      {active && (
                        <View style={[
                          styles.radioInner,
                          { backgroundColor: info.color },
                        ]} />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeRoleSelector}
                disabled={!!savingUserId}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  (pendingRole === selectedUser?.role || !!savingUserId) &&
                    styles.disabledButton,
                ]}
                onPress={updateRole}
                disabled={
                  pendingRole === selectedUser?.role || !!savingUserId
                }
              >
                {savingUserId ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <Text style={styles.confirmButtonText}>
                    Confirmar cambio
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    gap: 13,
    paddingVertical: 17,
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
    fontSize: 22,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 3,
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
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 18,
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingHorizontal: 12,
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
    fontSize: 10,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.secondary,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 15,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  listCount: {
    fontSize: 11,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
  },
  listContent: {
    paddingBottom: 35,
  },
  userCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.035,
    shadowRadius: 6,
    elevation: 1,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  userIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 19,
    fontFamily: 'Quicksand-Bold',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },
  userEmail: {
    flex: 1,
    fontSize: 10,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
  },
  roleBadge: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
  },
  roleBadgeText: {
    fontSize: 9,
    fontFamily: 'Quicksand-Bold',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 13,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentRoleContainer: {
    flex: 1,
  },
  currentRoleLabel: {
    fontSize: 9,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.gray,
  },
  currentRoleValue: {
    fontSize: 12,
    fontFamily: 'Quicksand-Bold',
    marginTop: 3,
  },
  changeButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    minWidth: 105,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontFamily: 'Quicksand-Bold',
  },
  disabledButton: {
    opacity: 0.5,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  loadingText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontFamily: 'Quicksand-Medium',
    marginTop: 12,
  },
  errorTitle: {
    fontSize: 19,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  errorText: {
    color: COLORS.red,
    fontSize: 13,
    fontFamily: 'Quicksand-Medium',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 45,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  emptyText: {
    fontSize: 12,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 7,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 15,
  },
  retryText: {
    color: COLORS.primary,
    fontFamily: 'Quicksand-Bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 30, 40, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 430,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#E8F3F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalClose: {
    fontSize: 19,
    color: COLORS.secondary,
    padding: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
    marginTop: 15,
  },
  modalSubtitle: {
    fontSize: 12,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 6,
  },
  modalUserName: {
    fontSize: 15,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.primary,
    marginTop: 4,
    marginBottom: 16,
  },
  roleOptions: {
    gap: 10,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleOptionText: {
    flex: 1,
    paddingRight: 10,
  },
  roleOptionTitle: {
    fontSize: 13,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  roleOptionDescription: {
    fontSize: 10,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 4,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.gray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 11,
    backgroundColor: '#F0F2F5',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontFamily: 'Quicksand-Bold',
  },
  confirmButton: {
    flex: 1.5,
    paddingVertical: 13,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontFamily: 'Quicksand-Bold',
  },
});

export default Role;
