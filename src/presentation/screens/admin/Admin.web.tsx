
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EnrollmentModal from '../../components/ui/enrrolment/EnrollmentModal';

import { HOST_URL } from '../../../../web/env.web';

import {
  Download,
  Form,
  ListForm,
  Profesores,
  Person,
  Set,
} from '../../icons/Icons';

import FloatingActionButton from '../../components/ui/FloatingButton';

import Logo from '../../assets/logo.svg?url';

interface User {
  _id: string;
  name: string;
  email: string;
  plan: string;
  planDuration: number;
}

type AccessStatus = 'checking' | 'authorized' | 'denied' | 'error';

const COLORS = {
  background: '#F5F3EE',
  surface: '#FFFFFF',
  primary: '#746344',
  primaryDark: '#51452F',
  accent: '#EAE3D6',
  text: '#302D27',
  secondary: '#858074',
  border: '#EAE7DF',
  danger: '#A64C43',
  success: '#617653',
  successLight: '#EDF1E9',
  shadow: '#3C3325',
};

export const AdminScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [accessStatus, setAccessStatus] =
    useState<AccessStatus>('checking');

  const [modalVisible, setModalVisible] = useState(false);

  const verifyAdmin = useCallback(async () => {
    setAccessStatus('checking');

    try {
      const token = await AsyncStorage.getItem('token');
      const userRole = await AsyncStorage.getItem('role');

      if (!token || userRole !== 'admin') {
        setAccessStatus('denied');
        return;
      }

      await axios.get(`${HOST_URL}/api/users/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setAccessStatus('authorized');
    } catch (error) {
      console.error('Error al verificar el acceso:', error);
      setAccessStatus('error');
    }
  }, []);

  useEffect(() => {
    verifyAdmin();
  }, [verifyAdmin]);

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
      console.error('Error al cerrar sesión:', error);
    }
  };

  const menuSections = [
    {
      title: 'Operación diaria',
      description: 'Las herramientas principales para gestionar tu comunidad.',
      items: [
        {
          title: 'Asignación de planes',
          description: 'Gestiona membresías, fechas y planes.',
          icon: <Form />,
          route: 'Asignacion',
          label: 'MEMBRESÍAS',
        },
        {
          title: 'Usuarios activos',
          description: 'Consulta y administra los usuarios registrados.',
          icon: <Person />,
          route: 'Activación',
          label: 'USUARIOS',
        },
        {
          title: 'Listas de asistencia',
          description: 'Revisa los registros de asistencia.',
          icon: <ListForm />,
          route: 'AttendanceListScreen',
          label: 'ASISTENCIA',
        },
      ],
    },
    {
      title: 'Administración',
      description: 'Configuración y herramientas administrativas.',
      items: [

        {
          title: 'Planes y precios',
          description: 'Edita los precios y configura el catálogo de membresías.',
          icon: <Form />,
          route: 'ManagePlans',
          label: 'CATÁLOGO',
        },
        {
          title: 'Horarios de clases',
          description: 'Consulta y modifica los días, fechas y horas de las clases.',
          icon: <Form />,
          route: 'ManageSchedules',
          label: 'HORARIOS',
        },
        {
          title: 'Profesores',
          description: 'Administra el equipo de profesores.',
          icon: <Profesores />,
          route: 'Profesores',
          label: 'EQUIPO',
        },
        {
          title: 'Roles y permisos',
          description: 'Gestiona los permisos de la aplicación.',
          icon: <Profesores />,
          route: 'Role',
          label: 'SEGURIDAD',
        },
        {
          title: 'Exportar Excel',
          description: 'Descarga reportes y datos de gestión.',
          icon: <Download />,
          route: 'Excel',
          label: 'REPORTES',
          special: true,
        },
      ],
    },
  ];

  if (accessStatus === 'checking') {
    return (
      <View style={styles.stateContainer}>
        <View style={styles.stateLogo}>
          <Image source={{ uri: Logo }} style={styles.stateLogoImage} />
        </View>

        <ActivityIndicator size="large" color={COLORS.primary} />

        <Text style={styles.stateTitle}>
          Verificando acceso
        </Text>

        <Text style={styles.stateDescription}>
          Estamos preparando tu panel administrativo.
        </Text>
      </View>
    );
  }

  if (accessStatus === 'denied' || accessStatus === 'error') {
    const hasError = accessStatus === 'error';

    return (
      <View style={styles.stateContainer}>
        <View style={styles.stateIcon}>
          <Set color={COLORS.primaryDark} />
        </View>

        <Text style={styles.stateTitle}>
          {hasError ? 'No se pudo verificar el acceso' : 'Acceso restringido'}
        </Text>

        <Text style={styles.stateDescription}>
          {hasError
            ? 'Comprueba tu conexión e inténtalo nuevamente.'
            : 'No tienes permisos para acceder al panel administrativo.'}
        </Text>

        {hasError && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={verifyAdmin}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>
              Reintentar
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleLogout}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryButtonText}>
            Cerrar sesión
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 18,
            paddingBottom: insets.bottom + 110,
          },
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <View style={styles.logoContainer}>
              <Image
                source={{ uri: Logo }}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <View>
              <Text style={styles.brandTitle}>
                YOGA ASHRAM
              </Text>
              <Text style={styles.brandSubtitle}>
                Administración
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutButton}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Cerrar sesión"
          >
            <Set color={COLORS.primaryDark} />
          </TouchableOpacity>
        </View>

        {/* WELCOME */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeContent}>
            <View style={styles.adminBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.adminBadgeText}>
                PANEL DE ADMINISTRADOR
              </Text>
            </View>

            <Text style={styles.welcomeTitle}>
              ¡Bienvenido!
            </Text>

            <Text style={styles.welcomeDescription}>
              Gestiona tu comunidad, organiza las actividades
              y mantén todo bajo control desde un solo lugar.
            </Text>
          </View>

          <View style={styles.welcomeDecoration}>
            <Text style={styles.decorationSymbol}>✦</Text>
          </View>
        </View>

        {/* QUICK ACTION */}
        {/* <View style={styles.quickInfo}>
          <View>
            <Text style={styles.quickInfoTitle}>
              Tu espacio de gestión
            </Text>
            <Text style={styles.quickInfoDescription}>
              Todo lo que necesitas, organizado para ti.
            </Text>
          </View>

          <View style={styles.quickInfoIcon}>
            <Set color={COLORS.primary} />
          </View>
        </View> */}

        {/* MENU SECTIONS */}
        {menuSections.map((section) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIndicator} />

              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>
                  {section.title}
                </Text>

                <Text style={styles.sectionDescription}>
                  {section.description}
                </Text>
              </View>
            </View>

            <View style={styles.menuGrid}>
              {section.items.map((item) => (
                <TouchableOpacity
                  key={item.route}
                  style={[
                    styles.menuCard,
                    item.special && styles.specialCard,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => navigation.navigate(item.route)}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.title}. ${item.description}`}
                >
                  <View style={styles.cardTop}>
                    <View
                      style={[
                        styles.iconContainer,
                        item.special && styles.specialIcon,
                      ]}
                    >
                      {item.icon}
                    </View>

                    <View style={styles.cardArrow}>
                      <Text style={styles.cardArrowText}>↗</Text>
                    </View>
                  </View>

                  <Text style={styles.cardLabel}>
                    {item.label}
                  </Text>

                  <Text style={styles.cardTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.cardDescription}>
                    {item.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />

          <Text style={styles.footerBrand}>
            YOGA ASHRAM
          </Text>

          <Text style={styles.footerText}>
            Administración · Tu comunidad, en armonía.
          </Text>
        </View>
      </ScrollView>

      {/* FLOATING ACTION BUTTON */}
      <FloatingActionButton
        onPress={() => setModalVisible(true)}
        top={90}
      />

      {/* REGISTRATION MODAL */}
      <EnrollmentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 28,
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  logoContainer: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  logo: {
    width: 40,
    height: 40,
  },

  brandTitle: {
    color: COLORS.primaryDark,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1.7,
  },

  brandSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 4,
  },

  logoutButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  } as any,

  welcomeCard: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 24,
    padding: 30,
    minHeight: 215,
    marginBottom: 30,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },

  welcomeContent: {
    maxWidth: 620,
    zIndex: 1,
  },

  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 30,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 19,
    gap: 8,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 10,
    backgroundColor: '#B9CBA7',
  },

  adminBadgeText: {
    color: '#E7E0D3',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.4,
  },

  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 10,
  },

  welcomeDescription: {
    color: '#E4DED2',
    fontSize: 14,
    lineHeight: 23,
    maxWidth: 530,
  },

  welcomeDecoration: {
    position: 'absolute',
    right: 35,
    top: 5,
    width: 180,
    height: 180,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  decorationSymbol: {
    color: 'rgba(255,255,255,0.15)',
    fontSize: 110,
  },

  quickInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 19,
    marginBottom: 34,
  },

  quickInfoTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },

  quickInfoDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },

  quickInfoIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  section: {
    marginBottom: 35,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 19,
    gap: 12,
  },

  sectionIndicator: {
    width: 4,
    height: 39,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginTop: 2,
  },

  sectionHeading: {
    flex: 1,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '800',
  },

  sectionDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },

  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },

  menuCard: {
    flexGrow: 1,
    flexBasis: 260,
    minWidth: 0,
    minHeight: 190,
    padding: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    cursor: 'pointer',
    justifyContent: 'flex-start',
  } as any,

  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardArrow: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: '#F6F4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardArrowText: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: '700',
  },

  cardLabel: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 7,
  },

  cardTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 7,
  },

  cardDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
  },

  specialCard: {
    backgroundColor: '#F0F3EB',
    borderColor: '#E0E7D9',
  },

  specialIcon: {
    backgroundColor: '#DDE6D4',
  },

  footer: {
    alignItems: 'center',
    paddingTop: 25,
    paddingBottom: 15,
  },

  footerLine: {
    width: 45,
    height: 2,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
    marginBottom: 17,
  },

  footerBrand: {
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },

  footerText: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 7,
  },

  // ACCESS STATES
  stateContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },

  stateLogo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },

  stateLogoImage: {
    width: 60,
    height: 60,
  },

  stateIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  stateTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 9,
  },

  stateDescription: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 340,
  },

  primaryButton: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 25,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  secondaryButton: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    marginTop: 12,
  },

  secondaryButtonText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: '700',
  },
});
