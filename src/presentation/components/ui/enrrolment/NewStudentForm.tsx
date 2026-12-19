import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import axios from 'axios';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import DateTimePicker from '@react-native-community/datetimepicker';
import { HOST_URL } from '../../../../../utils/envconfig';
import { NO_PLAN } from '../../../../constants/plans';
import { Banner, Body, Field, Footer } from './parts';
import { User } from './types';
import { s } from './styles';

interface Props { onRegistered: (student: User) => void; onBack: () => void }

const NewStudentForm: React.FC<Props> = ({ onRegistered, onBack }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phonenumber, setPhoneNumber] = useState('');
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setError(null);
    if (!name.trim() || !email.trim() || !password) {
      setError('Completa nombre, correo y contraseña.');
      return;
    }
    const phone = parsePhoneNumberFromString(phonenumber, 'CO');
    if (!phone || !phone.isValid()) {
      setError('El número de teléfono no es válido.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await axios.post(`${HOST_URL}/api/users/register`, {
        name, email, password,
        phonenumber: phone.formatInternational(),
        birthDate,
        role: '',
      });
      onRegistered({
        _id: data._id,
        name: data.name ?? name,
        email: data.email ?? email,
        plan: data.plan ?? NO_PLAN,
        planDuration: data.planDuration ?? 0,
      });
    } catch (e: any) {
      if (e.response) setError(e.response.data?.message || 'El servidor rechazó el registro.');
      else if (e.request) setError('No se pudo conectar con el servidor.');
      else setError('Ocurrió un problema inesperado.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Body>
        {error && <Banner tone="danger">{error}</Banner>}
        <Field label="Nombre completo" value={name} onChangeText={setName} placeholder="Ej. María Pérez" />
        <Field label="Correo electrónico" value={email} onChangeText={setEmail} placeholder="correo@ejemplo.com" autoCapitalize="none" keyboardType="email-address" />
        <Field label="Teléfono" value={phonenumber} onChangeText={setPhoneNumber} placeholder="300 123 4567" keyboardType="phone-pad" />

        <View style={s.field}>
          <Text style={s.label}>FECHA DE NACIMIENTO</Text>
          <TouchableOpacity style={[s.input, s.inputButton]} onPress={() => setShowDatePicker(true)}>
            <Text maxFontSizeMultiplier={1} style={birthDate ? s.inputValue : s.inputPlaceholder}>
              {birthDate ? birthDate.toLocaleDateString('es-CO') : 'Seleccionar fecha'}
            </Text>
          </TouchableOpacity>
        </View>
        {showDatePicker && (
          <DateTimePicker
            value={birthDate || new Date()}
            mode="date"
            display="default"
            onChange={(_, selected) => {
              setShowDatePicker(false);
              if (selected) setBirthDate(selected);
            }}
          />
        )}

        <Field label="Contraseña" value={password} onChangeText={setPassword} placeholder="Contraseña de acceso" secureTextEntry />
      </Body>
      <Footer
        secondary={{ label: 'Atrás', onPress: onBack, disabled: submitting }}
        primary={{ label: submitting ? 'Registrando...' : 'Registrar y continuar', onPress: handleRegister, disabled: submitting }}
      />
    </>
  );
};

export default NewStudentForm;