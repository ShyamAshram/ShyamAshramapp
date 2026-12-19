
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Linking,
  Alert,
} from 'react-native';

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Arrow,
  Clock,
  Form,
  WhatsApp,
  Email,
} from '../../icons/Icons';

import { HOST_URL } from '../../../../utils/envconfig';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { globalStyles } from '../../../config/theme/Theme';
import { useNavigation } from '@react-navigation/native';

interface User {
  _id: string;
  name: string;
  email: string;
  plan: string;
  planDuration: number;
  phonenumber: string;
  role: string;
}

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

const ActiveU = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = await AsyncStorage.getItem('token');
      const userRole = await AsyncStorage.getItem('role');

      if (userRole !== 'admin' || !token) {
        setIsAdmin(false);
        return;
      }

      setIsAdmin(true);

      const response = await axios.get(`${HOST_URL}/api/users/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const activeUsers = response.data.filter(
        (user: User) => user.role === 'user'
      );

      setUsers(activeUsers);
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

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return users;

    return users.filter(user =>
      (user.name || '').toLowerCase().includes(query) ||
      (user.email || '').toLowerCase().includes(query) ||
      (user.phonenumber || '').toLowerCase().includes(query) ||
      (user.plan || '').toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  const activeCount = users.filter(
    user => user.plan !== 'No tienes un plan'
  ).length;

  const inactiveCount = users.length - activeCount;

const sendWhatsAppMessage = async (phone: string) => {
  if (!phone || !phone.trim()) {
    Alert.alert('Sin teléfono', 'Este usuario no tiene un número registrado.');
    return;
  }

 
  let cleanPhone = phone.replace(/\D/g, '');

  if (cleanPhone.length === 10) {
    cleanPhone = `57${cleanPhone}`;
  }

  const message = encodeURIComponent(
    'Hola, te invitamos a activar un plan de clases en nuestra plataforma.'
  );

  const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${message}`;

  try {
    await Linking.openURL(url);
  } catch (error) {
    console.error('Error abriendo WhatsApp:', error);
    Alert.alert('Error', 'No se pudo abrir WhatsApp.');
  }
};
  const sendEmail = async (email: string) => {
    if (!email) {
      Alert.alert('Sin correo', 'Este usuario no tiene un correo registrado.');
      return;
    }

    const subject = 'Activa tu plan de clases';
    const body =
      'Hola, te invitamos a activar un plan de clases en nuestra plataforma.';

    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Error', 'No se pudo abrir la aplicación de correo.');
    }
  };

  const renderUser = ({ item }: { item: User }) => {
    const isActive = item.plan !== 'No tienes un plan';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.userInfo}>
            <View style={[
              styles.avatar,
              { backgroundColor: isActive ? COLORS.greenLight : COLORS.redLight }
            ]}>
              <Text style={[
                styles.avatarText,
                { color: isActive ? COLORS.green : COLORS.red }
              ]}>
                {(item.name || '?').charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.nameContainer}>
              <Text style={styles.userName} numberOfLines={1}>
                {item.name}
              </Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: isActive ? COLORS.greenLight : COLORS.redLight }
              ]}>
                <View style={[
                  styles.statusDot,
                  { backgroundColor: isActive ? COLORS.green : COLORS.red }
                ]} />
                <Text style={[
                  styles.statusText,
                  { color: isActive ? COLORS.green : COLORS.red }
                ]}>
                  {isActive ? 'Activo' : 'Inactivo'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Email />
          <Text style={styles.detailText} numberOfLines={1}>
            {item.email}
          </Text>
        </View>

        <View style={styles.planContainer}>
          <View style={styles.planInfo}>
            <Form />
            <View style={styles.planTextContainer}>
              <Text style={styles.detailLabel}>PLAN ACTUAL</Text>
              <Text style={[
                styles.planName,
                { color: isActive ? COLORS.green : COLORS.secondary }
              ]}>
                {item.plan || 'No tienes un plan'}
              </Text>
            </View>
          </View>

          {isActive && (
            <View style={styles.durationBadge}>
              <Clock />
              <Text style={styles.durationText}>
                {item.planDuration} días
              </Text>
            </View>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.whatsappButton}
            onPress={() => sendWhatsAppMessage(item.phonenumber)}
            activeOpacity={0.8}
          >
            <WhatsApp />
            <Text style={styles.whatsappText}>WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.emailButton}
            onPress={() => sendEmail(item.email)}
            activeOpacity={0.8}
          >
            <Email />
            <Text style={styles.emailButtonText}>Correo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (checkingAccess || loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Cargando usuarios...</Text>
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
      style={[globalStyles.mainContainer, { paddingTop: insets.top, backgroundColor: COLORS.background }]}
      edges={['top']}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Arrow />
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>Usuarios</Text>
            <Text style={styles.subtitle}>
              Gestión de usuarios y planes
            </Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{users.length}</Text>
            <Text style={styles.statLabel}>Total usuarios</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.green }]}>
              {activeCount}
            </Text>
            <Text style={styles.statLabel}>Activos</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.red }]}>
              {inactiveCount}
            </Text>
            <Text style={styles.statLabel}>Inactivos</Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Buscar por nombre, correo o plan..."
            placeholderTextColor={COLORS.gray}
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            maxFontSizeMultiplier={1.4}
          />
        </View>

        {error ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchUsers}>
              <Text style={styles.retryText}>Reintentar</Text>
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
                  {searchQuery
                    ? 'Intenta con otro término de búsqueda.'
                    : 'Todavía no hay usuarios registrados.'}
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    gap: 14,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 23,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statNumber: {
    fontSize: 23,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 3,
  },
  searchContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  searchInput: {
    height: 48,
    paddingHorizontal: 15,
    color: COLORS.text,
    fontFamily: 'Quicksand-Medium',
    fontSize: 14,
    outlineStyle: 'none',
  } as any,
  listContent: {
    paddingBottom: 35,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontFamily: 'Quicksand-Bold',
  },
  nameContainer: {
    flex: 1,
    gap: 5,
  },
  userName: {
    fontSize: 16,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 10,
    fontFamily: 'Quicksand-Bold',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 13,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 14,
  },
  detailText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
  },
  planContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  planInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  planTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 9,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.gray,
    marginBottom: 3,
  },
  planName: {
    fontSize: 13,
    fontFamily: 'Quicksand-Bold',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF5F8',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  durationText: {
    fontSize: 11,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.primary,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  whatsappButton: {
    flex: 1,
    height: 42,
    borderRadius: 11,
    backgroundColor: COLORS.greenLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  whatsappText: {
    color: COLORS.green,
    fontSize: 12,
    fontFamily: 'Quicksand-Bold',
  },
  emailButton: {
    flex: 1,
    height: 42,
    borderRadius: 11,
    backgroundColor: '#EDF4F8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emailButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontFamily: 'Quicksand-Bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 25,
  },
  loadingText: {
    color: COLORS.secondary,
    marginTop: 12,
    fontFamily: 'Quicksand-Medium',
  },
  errorTitle: {
    fontSize: 20,
    fontFamily: 'Quicksand-Bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  errorText: {
    color: COLORS.red,
    fontFamily: 'Quicksand-Medium',
    textAlign: 'center',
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
    fontSize: 13,
    fontFamily: 'Quicksand-Medium',
    color: COLORS.secondary,
    marginTop: 7,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 15,
  },
  retryText: {
    color: COLORS.white,
    fontFamily: 'Quicksand-Bold',
  },
});

export default ActiveU;
