
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { globalStyles as g, colors, spacing, webOnly } from '../../../config/theme/index.ts';

import { HOST_URL, URL_DOMAIN_HOST} from '../../../../web/env.web';
import LogoUrl from '../../assets/logo.svg?url';


export const Inicio = () => {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  

  const validateEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const canSubmit = password.length >= 4 && validateEmail(email.trim());
  const isDisabled = !canSubmit || loading;

  const handleLogin = async () => {
    setError('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Por favor, ingresa tu correo y contraseña.');
      return;
    }

    if (!validateEmail(normalizedEmail)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    if (password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${HOST_URL}/api/users/login`,
        {
          email: normalizedEmail,
          password,
        },
      );

      const user = response.data?.user;
      const token = response.data?.token;

      if (!token || !user) {
        throw new Error('La respuesta del servidor no contiene los datos de acceso.');
      }

      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('role', user.role ?? '');
      await AsyncStorage.setItem(
        'rememberSession',
        rememberMe ? 'true' : 'false'
      );
        if (user._id) {
        await AsyncStorage.setItem('userId', user._id);
      }

      switch (user.role) {
        case 'admin':
          navigation.reset({
            index: 0,
            routes: [{ name: 'Admin' }],
          });
          break;

        case 'profe':
          navigation.reset({
            index: 0,
            routes: [{ name: 'Prof' }],
          });
          break;

        default:
          navigation.reset({
            index: 0,
            routes: [{ name: 'HomeScreen' }],
          });
          break;
      }
    } catch (err: any) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'No fue posible iniciar sesión. Inténtalo nuevamente.';

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[g.screen, styles.container]}>
      <View style={[styles.logoContainer, { width: Math.min(width * 0.9, 420) }]}>
        <Image
          source={{ uri: LogoUrl }}
          resizeMode="cover"
          style={styles.logo}
        />
      </View>

      <View style={styles.form}>
       <TextInput
          value={email}
          onChangeText={(text) => setEmail(text.toLowerCase())}
          style={[g.input, webOnly.noOutline]}
          placeholderTextColor={colors.textMuted}
          placeholder='Correo Electrónico'
          keyboardType='email-address'
          autoCapitalize='none'
        />

        <View style={[g.input, g.inputRow]}>
          <TextInput
            value={password}
            onChangeText={setPassword}
            style={[g.inputInner, webOnly.noOutline]}
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            placeholder='Contraseña'
          />
          <TouchableOpacity onPress={() => setShowPassword(p => !p)} disabled={loading}>
            <Text style={g.link}>{showPassword ? 'Ocultar' : 'Mostrar'}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={() => setRememberMe(prev => !prev)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            gap: 8,
          }}
        >
          <View
            style={{
              width: 19,
              height: 19,
              borderWidth: 1,
              borderColor: colors.primary,
              borderRadius: 4,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: rememberMe ? colors.primary : 'transparent',
            }}
          >
            {rememberMe && (
              <Text style={{ color: '#FFFFFF', fontSize: 13 }}>✓</Text>
            )}
          </View>

          <Text style={g.body}>Mantener sesión iniciada</Text>
        </TouchableOpacity>

        {error ? <Text accessibilityRole="alert" style={g.errorText}>{error}</Text> : null}

        <TouchableOpacity onPress={() => navigation.navigate('RecuperarContrasena')} disabled={loading} style={styles.forgotButton}>
          <Text style={g.link}>¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={isDisabled}
          accessibilityState={{ disabled: isDisabled, busy: loading }}
          style={[
            g.btn,
            g.btnPrimary,
            !canSubmit && !loading && [g.btnDisabled, webOnly.notAllowed],
            loading && webOnly.progress,
          ]}
          onPress={handleLogin}
          activeOpacity={0.85}
        >
          {loading ? (
            <View style={g.row}>
              <ActivityIndicator color={colors.onPrimary} />
              <Text style={[g.btnPrimaryText, { marginLeft: spacing.sm }]}>Entrando…</Text>
            </View>
          ) : (
            <Text style={g.btnPrimaryText}>Entrar</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', paddingBottom: spacing.lg },
  logoContainer: { height: 200, justifyContent: 'center', alignItems: 'center', marginTop: 55 },
  logo: { width: 350, height: 160 },
  form: { width: '100%', maxWidth: 420, alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md },
  forgotButton: { alignSelf: 'flex-end' },
});

export default Inicio;
