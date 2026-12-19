
import React, { useEffect, useState } from 'react';
import {
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Pressable,
  ActivityIndicator,
  Linking,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Book, Notification, Set, WhatsApp } from '../../icons/Icons';
import { Title } from '../../components/ui/Title';
import ImageSlider from '../../components/ui/Slide';
import Footer from '../../components/ui/Foot';

import {h}from './styles.web';
import { HOST_URL } from '../../../../web/env.web';
import { globalStyles as g, colors, spacing } from '../../../config/theme/index.ts';

import Fondo1 from '../../assets/Fondo1.png';
import Fondo6 from '../../assets/Fondo6.png';
import Fondo5 from '../../assets/Fondo5.png';
import Fondo7 from '../../assets/Fondo7.png';
import Fondo4 from '../../assets/Fondo4.png';
import Fondo8 from '../../assets/Fondo8.png';
import{ activateWebNotifications } from '../../../../web/notifications.ts';

const planCards = [
  { title: 'ANUALIDAD', planName: 'Anualidad', route: 'Plan4', image: (Fondo1 )},
  { title: '6 MESES', planName: '6 meses', route: 'Plan5', image: Fondo6 },
  { title: '3 MESES', planName: '3 meses', route: 'Plan6', image: Fondo5 },
  { title: 'ILIMITADO', planName: 'Mensualidad Ilimitada', route: 'Plans', image: Fondo7 },
  { title: '4 CLASES', planName: '4 clases', route: 'Plan2', image: Fondo4 },
  { title: '1 Clase', planName: 'Clase Individual', route: 'Plan3', image: Fondo8 },
];

export const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [activatingNotifications, setActivatingNotifications] = useState(false);
  const [webNotificationsEnabled, setWebNotificationsEnabled] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [hasNotification, setHasNotification] = useState(false);
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');
  const [progress, setProgress] = useState(0);
  const [plan, setPlan] = useState('');
  const [daysLeft, setDaysLeft] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [plans, setPlans] = useState<any[]>([]);

  const handleWhatsApp = async () => {
  const phone = '573165816082';
  const message = encodeURIComponent(
    'Hola, quisiera recibir información sobre los planes y servicios.'
  );

  const url = `https://wa.me/${phone}?text=${message}`;

  try {
    await Linking.openURL(url);
  } catch (error) {
    console.log('Error al abrir WhatsApp:', error);
  }
};

  const getPlans = async () => {
    try {
      const response = await fetch(`${HOST_URL}/api/plans`);

      if (!response.ok) {
        throw new Error(`Error al obtener planes: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.log('Error al obtener los planes:', error);
      return [];
    }
  };

  const calculateTotalPlanDuration = (selectedPlan: string) => {
    switch (selectedPlan) {
      case 'Ilimitado':
        return 30;
      case '4 clases':
        return 4;
      case '1 clase':
        return 1;
      case 'No tienes un plan':
        return 1;
      default:
        return 30;
    }
  };

  const getUserDetails = async () => {
    try {
      const token = await AsyncStorage.getItem('token');

      if (!token) {
        throw new Error('Token not found');
      }

      const response = await axios.get(`${HOST_URL}/api/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const userData = response.data;
      const notifications = Array.isArray(userData.notifications)
        ? userData.notifications
        : [];

      setHasNotification(notifications.length > 0);
      setNotificationCount(notifications.length);
      setUserId(userData.id || userData._id || '');
      setUserName(userData.name);
      setPlan(userData.plan);
      setProgress(0);
      setDaysLeft(0);

      const totalPlanDuration =
        Number(userData.planTotalDuration) ||
        calculateTotalPlanDuration(userData.planDuration);

      const remaining = Number(userData.planDuration) || 0;

      if (totalPlanDuration > 0 && remaining > 0) {
        setProgress(
          Math.min(100, Math.round((remaining * 100) / totalPlanDuration)),
        );
        setDaysLeft(remaining);
      }

      const unreadCount = notifications.filter(
        (notification: { read?: boolean }) => !notification.read,
      ).length;

      // Se conserva el cálculo de notificaciones no leídas.
      // El indicador visual muestra el total de notificaciones,
      // igual que en la pantalla original.
      void unreadCount;
    } catch (error) {
      console.log('Error al obtener los detalles del usuario:', error);
    }
  };

  useEffect(() => {
    let mounted = true;

    const loadPlans = async () => {
      const data = await getPlans();

      if (mounted) {
        setPlans(data);
      }
    };

    loadPlans();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    getUserDetails();

    const interval = setInterval(() => {
      getUserDetails();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleActivateNotifications = async () => {
    if (activatingNotifications) return;

    setActivatingNotifications(true);
    setNotificationMessage('');

    try {
      const token = await AsyncStorage.getItem('token');

      if (!token || !userId) {
        throw new Error('No se pudo identificar al usuario. Vuelve a iniciar sesión.');
      }

      const result = await activateWebNotifications(userId, token);

      if (result.success) {
        setWebNotificationsEnabled(true);
        setNotificationMessage('¡Notificaciones activadas correctamente!');
      } else {
        setNotificationMessage(result.message);
      }
    } catch (error: any) {
      console.error('Error activando notificaciones:', error);
      setNotificationMessage(
        error.message || 'No se pudieron activar las notificaciones.'
      );
    } finally {
      setActivatingNotifications(false);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('role');
      navigation.navigate('Landing');
    } catch (error) {
      console.log('Error al cerrar sesión:', error);
    }
  };

  const handlePlansNav = (planName: string, routeName: string) => {
    const selectedPlan = plans.find(
      (item: any) => item.name === planName,
    );

    if (!selectedPlan) {
      console.log(`No se encontró el plan: ${planName}`);
      return;
    }

    navigation.navigate('PlanDetails', {
      userId,
      plan: selectedPlan,
    });
  };

  return (
  <View style={g.screen}>
    <View style={[h.header, { paddingTop: insets.top }]}>
        <View
          style={{
            
            justifyContent: 'center',
            alignItems: 'flex-start',
            height: 70,
            width: '80%',
          }}
        >
          <Title text={`Bienvenido, ${userName}`} />
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          style={h.profileImage}
        >
          <Set />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }}>
        {/* PROGRESO DEL PLAN */}
      <View style={[g.card, h.progressCard]}>
          <Text style={g.body}>Tu suscripción tiene el {progress}% para tus clases</Text>
          <View style={h.progressTrack}>
            <View style={[h.progressFill, { width: `${progress}%` }]} />
          </View>
          <View style={h.statsRow}>
            <View style={h.stat}>
              <Text style={g.caption}>Plan</Text>
              <Text style={h.statValue}>{plan}</Text>
            </View>
            <View style={[h.stat, h.statDivider]}>
              <Text style={g.caption}>Días restantes</Text>
              <Text style={h.statValue}>{daysLeft} días</Text>
            </View>
          </View>
        </View>

        {/* ACCESOS PRINCIPALES */}
        <View style={h.actions}>
          <TouchableOpacity style={[g.card, h.action]} onPress={() => navigation.navigate('Class')} accessibilityRole="button">
            <Book color={colors.primary} />
            <Text style={h.actionLabel}>Horario de clases</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[g.card, h.action]}
            onPress={() => navigation.navigate('Alerts')}
            accessibilityRole="button"
            accessibilityLabel={`Notificaciones, ${notificationCount}`}
          >
            <View>
              <Notification color={colors.primary} />
              {notificationCount > 0 && (
                <View style={[g.badge, h.badgePos]}>
                  <Text style={g.badgeText}>{notificationCount}</Text>
                </View>
              )}
            </View>
            <Text style={h.actionLabel}>Notificaciones</Text>
          </TouchableOpacity>
        </View>
        {!webNotificationsEnabled && (
          <View style={{ marginTop: spacing.md, marginBottom: spacing.md }}>
            <TouchableOpacity
              onPress={handleActivateNotifications}
              disabled={activatingNotifications || !userId}
              style={[
                g.btn,
                g.btnPrimary,
                { alignItems: 'center' },
              ]}
              accessibilityRole="button"
            >
              {activatingNotifications ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={g.btnPrimaryText}>
                  Activar notificaciones
                </Text>
              )}
            </TouchableOpacity>

            {!!notificationMessage && (
              <Text style={[g.caption, { marginTop: spacing.sm }]}>
                {notificationMessage}
              </Text>
            )}
          </View>
        )}

        {/* SLIDER */}
        <View style={h.sliderContainer}>
          <ImageSlider />
        </View>

        {/* PLANES */}
        <Text style={[g.sectionTitle, { marginTop: spacing.xl }]}>Planes</Text>

        <View style={h.plansGrid}>
          {planCards.map(item => (
            <TouchableOpacity
              key={item.route}
              style={h.planCard}
              onPress={() => handlePlansNav(item.planName, item.route)}
              accessibilityRole="button"
              accessibilityLabel={`Plan ${item.title}`}
              activeOpacity={0.85}
            >
              <Image source={item.image} style={h.planImage} resizeMode="cover" />
              <Text style={h.planTitle}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* FOOTER */}
        <View
          style={{
            width: '100%',
            justifyContent: 'flex-start',
            alignItems: 'flex-start',
            paddingBottom: insets.bottom,
          }}
        >
          <Footer />
        </View>
              {/* BOTÓN FLOTANTE WHATSAPP */}
      <TouchableOpacity
        onPress={handleWhatsApp}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Contactar por WhatsApp"
        style={{
          position: 'absolute',
          right: 20,
          bottom: Math.max(insets.bottom, 16) + 30,
          backgroundColor: '#25D366',
          height: 56,
          width: 56,
          paddingHorizontal: 10,
          borderRadius: 30,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.25,
          shadowRadius: 5,
          zIndex: 999,
        }}
      >
        <WhatsApp />

      </TouchableOpacity>
      </ScrollView>
      
    </View>
  );
};

export default HomeScreen;
