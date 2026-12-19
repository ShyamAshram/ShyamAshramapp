import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HOST_URL } from '../../../../../utils/envconfig';
import { hasNoPlan } from '../../../../constants/plans';
import { Banner, Body, Field, Footer } from './parts';
import { User } from './types';
import { C, s } from './styles';

const norm = (t: string) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

interface Props { onSelect: (u: User) => void; onBack: () => void }

const StudentSearch: React.FC<Props> = ({ onSelect, onBack }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const { data } = await axios.get(`${HOST_URL}/api/users/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) setUsers(data.filter((u: any) => u.role === 'user'));
      } catch (e) {
        console.error('Error al obtener los usuarios:', e);
        if (!cancelled) setError('No se pudo cargar la lista de usuarios.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const q = norm(query);
  const results = useMemo(
    () => q.length < 2 ? [] : users.filter(u => norm(u.name).includes(q) || norm(u.email).includes(q)).slice(0, 8),
    [q, users],
  );

  return (
    <>
      <Body>
        <Field label="Nombre o correo" value={query} onChangeText={setQuery} placeholder="Escribe al menos 2 letras" autoFocus autoCapitalize="none" />

        {error && <Banner tone="danger">{error}</Banner>}
        {loading && <ActivityIndicator color={C.primary} style={{ marginVertical: 18 }} />}

        {!loading && !error && q.length < 2 && (
          <Text style={s.hint}>Empieza a escribir para ver coincidencias.</Text>
        )}
        {!loading && !error && q.length >= 2 && results.length === 0 && (
          <Text style={s.hint}>Sin resultados para "{query.trim()}".</Text>
        )}

        {results.map(u => {
          const noPlan = hasNoPlan(u.plan, u.planDuration);
          return (
            <TouchableOpacity key={u._id} style={s.result} onPress={() => onSelect(u)} activeOpacity={0.8} accessibilityRole="button">
              <View style={s.avatar}><Text style={s.avatarText}>{u.name.charAt(0).toUpperCase()}</Text></View>
              <View style={s.resultBody}>
                <Text style={s.resultName} numberOfLines={1}>{u.name}</Text>
                <Text style={s.resultEmail} numberOfLines={1}>{u.email}</Text>
              </View>
              <View style={[s.badge, noPlan ? s.badgeWarn : s.badgeOk]}>
                <Text style={[s.badgeText, noPlan ? s.badgeTextWarn : s.badgeTextOk]}>
                  {noPlan ? 'Sin plan' : `${u.plan} · ${u.planDuration}`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </Body>
      <Footer secondary={{ label: 'Atrás', onPress: onBack }} />
    </>
  );
};

export default StudentSearch;