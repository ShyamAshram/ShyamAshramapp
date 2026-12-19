
import React, { useEffect, useState } from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

import Navigator from './presentation/navigator/Navigator.web';
import { HOST_URL } from '../web/env.web';
import { colors } from './config/theme/index';

export const App = () => {
  const [checkingSession, setCheckingSession] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Landing');

  useEffect(() => {

  const checkSession = async () => {
    try {
      const rememberSession = await AsyncStorage.getItem('rememberSession');
      const token = await AsyncStorage.getItem('token');
      const savedRole = await AsyncStorage.getItem('role');

      if (rememberSession !== 'true' || !token) {
        await AsyncStorage.multiRemove([
          'token',
          'role',
          'userId',
        ]);
        return;
      }

      const response = await axios.get(`${HOST_URL}/api/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Soporta ambas estructuras de respuesta.
      const user = response.data?.user || response.data;

      // Si /me no devuelve el rol, utilizamos el guardado al iniciar sesión.
      const role = user.role || savedRole;

      console.log('Usuario restaurado:', user);
      console.log('Rol restaurado:', role);

      if (!role) {
        throw new Error('No se pudo identificar el rol del usuario.');
      }

      await AsyncStorage.setItem('role', role);

      const userId = user.id || user._id;

      if (userId) {
        await AsyncStorage.setItem('userId', userId);
      }

      switch (role.toLowerCase()) {
        case 'admin':
          setInitialRoute('Admin');
          break;

        case 'profe':
          setInitialRoute('Prof');
          break;

        default:
          setInitialRoute('HomeScreen');
          break;
      }

    } catch (error) {
      console.log('Error restaurando sesión:', error);

      await AsyncStorage.multiRemove([
        'token',
        'role',
        'userId',
        'rememberSession',
      ]);

      setInitialRoute('Landing');

    } finally {
      setCheckingSession(false);
    }
  };


    checkSession();
  }, []);

  if (checkingSession) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer
      documentTitle={{
        enabled: false,
        formatter: (options) =>
          `${options?.routeName} - Yoga Ashram`,
      }}
    >
      <Navigator initialRouteName={initialRoute} />
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default App;
