
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { HOST_URL } from '../../../../web/env.web';
import LogoUrl from '../../assets/logo.svg?url';
const c = { plum: '#5A215E', ivory: '#FBF8F1', line: '#D9CCDA', error: '#B3261E' };
const font = 'Quicksand';

type FieldProps = React.ComponentProps<typeof TextInput> & {
  label: string;
  error?: string;
  right?: React.ReactNode;
};



export const Registro = () => {
  const navigation = useNavigation<any>();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phonenumber, setPhoneNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    setError('');
    setSuccess('');

    

    const phoneNumberParsed = parsePhoneNumberFromString(phonenumber, 'CO');

    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Escribe tu nombre completo.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Escribe un correo válido.';
    if (password.length < 4) next.password = 'Usa al menos 4 caracteres.';
    if (!phoneNumberParsed?.isValid()) next.phone = 'Escribe un número de teléfono válido.';
    if (!birthDate) next.birthDate = 'Elige tu fecha de nacimiento.';

    setErrors(next);
    if (!phoneNumberParsed || Object.keys(next).length) return;

    setLoading(true);

    try {
      const response = await axios.post(`${HOST_URL}/api/users/register`, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phonenumber: phoneNumberParsed.formatInternational(),
        birthDate: new Date(`${birthDate}T12:00:00`),
        role: '',
      });

      if (response.status === 201) {
        setSuccess('Tu cuenta ha sido creada correctamente.');

        setTimeout(() => {
          navigation.navigate('Landing');
        }, 1200);
      } else {
        setError('Ocurrió un error al registrar tu cuenta.');
      }
    } catch (error: any) {
      setError(
        error.response?.data?.error ||
        'Ocurrió un error al registrar tu cuenta.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.column}>
        <Image source={{ uri: LogoUrl }} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Crea tu cuenta</Text>

        <Field label="Nombre completo" value={name} onChangeText={setName} error={errors.name} />
        <Field label="Correo electrónico" value={email} onChangeText={setEmail} error={errors.email}
          keyboardType="email-address" autoCapitalize="none" />
        <Field label="Contraseña" value={password} onChangeText={setPassword} error={errors.password}
          secureTextEntry={!showPassword}
          right={
            <TouchableOpacity onPress={() => setShowPassword(v => !v)} accessibilityRole="button">
              <Text style={styles.link}>{showPassword ? 'Ocultar' : 'Mostrar'}</Text>
            </TouchableOpacity>
          } />
        <Field label="Número de teléfono" value={phonenumber} onChangeText={setPhoneNumber}
          error={errors.phone} keyboardType="phone-pad" maxLength={10} />

        <View>
          <Text style={styles.label}>Fecha de nacimiento</Text>
          <View style={[styles.box, !!errors.birthDate && styles.boxError]}>
            <input
              type="date"
              aria-label="Fecha de nacimiento"
              value={birthDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={e => setBirthDate(e.target.value)}
              style={{ width: '100%', border: 'none', background: 'transparent',
                color: c.plum, fontFamily: font, fontSize: 16 }}
            />
          </View>
          {!!errors.birthDate && <Text style={styles.error}>{errors.birthDate}</Text>}
        </View>

        {!!error && <Text style={styles.error}>{error}</Text>}
        {!!success && <Text style={styles.success}>{success}</Text>}

        <TouchableOpacity disabled={loading} onPress={handleRegister}
          style={[styles.button, loading && styles.disabled]} accessibilityRole="button">
          {loading
            ? <ActivityIndicator color="white" />
            : <Text style={styles.buttonText}>Crear cuenta</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} accessibilityRole="link">
          <Text style={styles.footer}>¿Ya tienes cuenta? <Text style={styles.link}>Inicia sesión</Text></Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.ivory },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  column: { width: '100%', maxWidth: 400, alignSelf: 'center', gap: 14 },
  logo: { width: 160, height: 100, alignSelf: 'center' },
  title: { fontFamily: font, fontSize: 24, fontWeight: '700', color: c.plum, textAlign: 'center' },
  label: { fontFamily: font, fontSize: 13, color: c.plum, marginBottom: 4 },
  box: { flexDirection: 'row', alignItems: 'center', height: 48, paddingHorizontal: 16,
    borderWidth: 1, borderColor: c.line, borderRadius: 14, backgroundColor: 'white' },
  boxError: { borderColor: c.error },
  input: { flex: 1, height: '100%', fontFamily: font, fontSize: 16, color: '#222' },
  error: { fontFamily: font, fontSize: 12, color: c.error, marginTop: 4 },
  success: { fontFamily: font, color: '#2E7D32', textAlign: 'center' },
  button: { height: 50, marginTop: 8, borderRadius: 25, backgroundColor: c.plum,
    alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: font, fontSize: 16, fontWeight: '700', color: 'white' },
  disabled: { opacity: 0.6 },
  link: { fontFamily: font, fontWeight: '700', color: c.plum },
  footer: { fontFamily: font, color: c.plum, textAlign: 'center' },
});

const Field = ({ label, error, right, ...props }: FieldProps) => (
  <View>
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.box, !!error && styles.boxError]}>
      <TextInput {...props} accessibilityLabel={label} style={styles.input} />
      {right}
    </View>
    {!!error && <Text style={styles.error}>{error}</Text>}
  </View>
);