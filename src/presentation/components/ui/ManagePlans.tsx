
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HOST_URL } from '../../../../web/env.web';

type PlanInterval = 'day' | 'month' | 'year';

interface Plan {
  _id: string;
  name: string;
  description?: string;
  price: number;
  price2: number;
  currency: string;
  interval: PlanInterval;
  active: boolean;
  features?: string[];
}

interface PlanForm {
  name: string;
  description: string;
  price: string;
  price2: string;
  currency: string;
  interval: PlanInterval;
  active: boolean;
  features: string[];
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
  danger: '#A64C43',
  success: '#617653',
  successLight: '#EDF1E9',
};

const EMPTY_FORM: PlanForm = {
  name: '',
  description: '',
  price: '',
  price2: '',
  currency: 'COP',
  interval: 'month',
  active: true,
  features: [], 
};

const formatPrice = (value: number, currency = 'COP') => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value || 0);
};

const intervalLabel = (interval: PlanInterval) => {
  const labels = {
    day: 'Día',
    month: 'Mes',
    year: 'Año',
  };

  return labels[interval];
};

export default function ManagePlans() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [form, setForm] = useState<PlanForm>(EMPTY_FORM);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showInactive, setShowInactive] = useState(true);

  const getToken = async () => {
    const token = await AsyncStorage.getItem('token');

    if (!token) {
      throw new Error('No se encontró la sesión. Inicia sesión nuevamente.');
    }

    return token;
  };

  const loadPlans = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const token = await getToken();

      const response = await axios.get(`${HOST_URL}/api/plans/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setPlans(Array.isArray(response.data) ? response.data : []);
    } catch (err: any) {
      console.error('Error cargando planes:', err);

      setError(
        err.response?.data?.error ||
        err.message ||
        'No fue posible cargar los planes.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const openEditor = (plan: Plan) => {
    setSelectedPlan(plan);

    setForm({
      name: plan.name || '',
      description: plan.description || '',
      price: String(plan.price ?? ''),
      price2: String(plan.price2 ?? ''),
      currency: plan.currency || 'COP',
      interval: plan.interval || 'month',
      active: plan.active,
      features: plan.features?.length ? [...plan.features] : [],
    });

    setMessage('');
    setError('');
  };

  const closeEditor = () => {
    if (saving) return;

    setSelectedPlan(null);
    setForm(EMPTY_FORM);
    setError('');
  };

  const updateForm = (field: keyof PlanForm, value: any) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };
  const addFeature = () =>
  setForm((prev:any) => ({ ...prev, features: [...prev.features, ''] }));

  const updateFeature = (index: number, value: string) =>
    setForm((prev:any) => ({
      ...prev,
      features: prev.features.map((f:string, i:number) => (i === index ? value : f)),
    }));

  const removeFeature = (index: number) =>
    setForm((prev:any) => ({
      ...prev,
      features: prev.features.filter((_:any, i:number) => i !== index),
    }));

  const savePlan = async () => {
    setError('');
    setMessage('');

    const price = Number(form.price);
    const price2 = Number(form.price2);

    if (!form.name.trim()) {
      setError('El nombre del plan es obligatorio.');
      return;
    }

    if (
      form.price.trim() === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError('Ingresa un precio de efectivo válido.');
      return;
    }

    if (
      form.price2.trim() === '' ||
      !Number.isFinite(price2) ||
      price2 < 0
    ) {
      setError('Ingresa un precio de transferencia/tarjeta válido.');
      return;
    }

    if (!selectedPlan) return;

    try {
      setSaving(true);

      const token = await getToken();

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        price2,
        currency: form.currency.trim().toUpperCase(),
        interval: form.interval,
        active: form.active,
      };

      const response = await axios.put(
        `${HOST_URL}/api/plans/${selectedPlan._id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedPlan: Plan = response.data.plan;

      setPlans((previous) =>
        previous.map((plan) =>
          plan._id === updatedPlan._id ? updatedPlan : plan
        )
      );

      setSelectedPlan(null);
      setForm(EMPTY_FORM);
      setMessage('Los cambios se guardaron correctamente.');
    } catch (err: any) {
      console.error('Error actualizando plan:', err);

      setError(
        err.response?.data?.error ||
        'No fue posible guardar los cambios.'
      );
    } finally {
      setSaving(false);
    }
  };

  const visiblePlans = plans.filter(
    (plan) => showInactive || plan.active
  );

  const activeCount = plans.filter((plan) => plan.active).length;
  const inactiveCount = plans.length - activeCount;

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.stateText}>Cargando catálogo de planes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 18,
            paddingBottom: insets.bottom + 35,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.eyebrow}>ADMINISTRACIÓN</Text>
            <Text style={styles.title}>Planes y precios</Text>
            <Text style={styles.subtitle}>
              Administra el catálogo y los valores de las membresías.
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Configuración de precios</Text>
          <Text style={styles.infoDescription}>
            El precio en efectivo incluye el descuento. El precio de
            transferencia y tarjeta corresponde al valor normal.
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{plans.length}</Text>
            <Text style={styles.statLabel}>Planes totales</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.success }]}>
              {activeCount}
            </Text>
            <Text style={styles.statLabel}>Activos</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.danger }]}>
              {inactiveCount}
            </Text>
            <Text style={styles.statLabel}>Inactivos</Text>
          </View>
        </View>

        {message ? (
          <View style={styles.successMessage}>
            <Text style={styles.successText}>{message}</Text>
          </View>
        ) : null}

        {error && !selectedPlan ? (
          <View style={styles.errorMessage}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={() => loadPlans()}>
              <Text style={styles.retryText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.listHeader}>
          <View>
            <Text style={styles.sectionTitle}>Catálogo de planes</Text>
            <Text style={styles.sectionSubtitle}>
              {visiblePlans.length} planes encontrados
            </Text>
          </View>

          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => loadPlans(true)}
            disabled={refreshing}
          >
            <Text style={styles.refreshText}>
              {refreshing ? 'Actualizando...' : '↻ Actualizar'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>Mostrar planes inactivos</Text>
          <Switch
            value={showInactive}
            onValueChange={setShowInactive}
            trackColor={{
              false: COLORS.border,
              true: COLORS.primary,
            }}
            thumbColor="#FFFFFF"
          />
        </View>

        {visiblePlans.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No hay planes disponibles</Text>
            <Text style={styles.emptyDescription}>
              No se encontraron planes con el filtro seleccionado.
            </Text>
          </View>
        ) : (
          visiblePlans.map((plan) => (
            <View key={plan._id} style={styles.planCard}>
              <View style={styles.planTop}>
                <View style={styles.planNameContainer}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planInterval}>
                    Por {intervalLabel(plan.interval)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    plan.active
                      ? styles.activeBadge
                      : styles.inactiveBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: plan.active
                          ? COLORS.success
                          : COLORS.danger,
                      },
                    ]}
                  >
                    {plan.active ? 'ACTIVO' : 'INACTIVO'}
                  </Text>
                </View>
              </View>

              {plan.description ? (
                <Text style={styles.planDescription}>
                  {plan.description}
                </Text>
              ) : null}

              <View style={styles.priceRow}>
                <View style={styles.priceBox}>
                  <Text style={styles.priceLabel}>EFECTIVO</Text>
                  <Text style={styles.priceValue}>
                    {formatPrice(plan.price, plan.currency)}
                  </Text>
                  <Text style={styles.discountHint}>Precio con descuento</Text>
                </View>

                <View style={styles.priceBox}>
                  <Text style={styles.priceLabel}>TRANSFERENCIA / TARJETA</Text>
                  <Text style={styles.priceValue}>
                    {formatPrice(plan.price2, plan.currency)}
                  </Text>
                  <Text style={styles.discountHint}>Precio normal</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.editButton}
                onPress={() => openEditor(plan)}
                activeOpacity={0.8}
              >
                <Text style={styles.editButtonText}>Editar plan</Text>
                <Text style={styles.editArrow}>→</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <Text style={styles.footer}>
          Los cambios afectan los precios que se muestran en el catálogo.
        </Text>
      </ScrollView>

      <Modal
        visible={!!selectedPlan}
        transparent
        animationType="fade"
        onRequestClose={closeEditor}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.eyebrow}>CONFIGURACIÓN</Text>
                  <Text style={styles.modalTitle}>Editar plan</Text>
                </View>

                <TouchableOpacity
                  onPress={closeEditor}
                  style={styles.closeButton}
                  disabled={saving}
                >
                  <Text style={styles.closeText}>×</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.fieldLabel}>Nombre del plan</Text>
              <TextInput
                value={form.name}
                onChangeText={(value) => updateForm('name', value)}
                placeholder="Ej. Plan mensual"
                placeholderTextColor="#AAA49A"
                style={styles.input}
              />

              <Text style={styles.fieldLabel}>Descripción</Text>
              <TextInput
                value={form.description}
                onChangeText={(value) =>
                  updateForm('description', value)
                }
                placeholder="Descripción del plan"
                placeholderTextColor="#AAA49A"
                style={[styles.input, styles.descriptionInput]}
                multiline
              />

              <Text style={styles.fieldLabel}>Qué incluye el plan</Text>

                {form?.features.map((feature, index) => (
                  <View key={index} style={styles.featureRow}>
                    <TextInput
                      value={feature}
                      onChangeText={(value) => updateFeature(index, value)}
                      placeholder="Ej. Acceso a 4 clases al mes"
                      placeholderTextColor="#AAA49A"
                      style={[styles.input, { flex: 1 }]}
                    />
                    <TouchableOpacity
                      onPress={() => removeFeature(index)}
                      style={styles.removeFeatureButton}
                      disabled={saving}
                    >
                      <Text style={styles.closeText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}

                <TouchableOpacity
                  style={styles.addFeatureButton}
                  onPress={addFeature}
                  disabled={saving}
                >
                  <Text style={styles.addFeatureText}>+ Agregar beneficio</Text>
                </TouchableOpacity>
                <Text style={styles.helperText}>
                  Si no agregas ninguno, se mostrarán los beneficios generales.
                </Text>

              <Text style={styles.fieldLabel}>
                Precio en efectivo (COP)
              </Text>
              <TextInput
                value={form.price}
                onChangeText={(value) => updateForm('price', value)}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor="#AAA49A"
                style={styles.input}
              />
              <Text style={styles.helperText}>
                Precio con descuento para pagos en efectivo.
              </Text>

              <Text style={styles.fieldLabel}>
                Transferencia y tarjeta (COP)
              </Text>
              <TextInput
                value={form.price2}
                onChangeText={(value) => updateForm('price2', value)}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor="#AAA49A"
                style={styles.input}
              />
              <Text style={styles.helperText}>
                Precio normal para transferencia y pagos con tarjeta.
              </Text>

              <Text style={styles.fieldLabel}>Moneda</Text>
              <TextInput
                value={form.currency}
                onChangeText={(value) =>
                  updateForm('currency', value.toUpperCase())
                }
                placeholder="COP"
                placeholderTextColor="#AAA49A"
                style={styles.input}
                autoCapitalize="characters"
              />

              <Text style={styles.fieldLabel}>Duración del plan</Text>
              <View style={styles.intervalRow}>
                {(['day', 'month', 'year'] as PlanInterval[]).map(
                  (interval) => (
                    <TouchableOpacity
                      key={interval}
                      onPress={() => updateForm('interval', interval)}
                      style={[
                        styles.intervalButton,
                        form.interval === interval &&
                          styles.intervalButtonSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.intervalText,
                          form.interval === interval &&
                            styles.intervalTextSelected,
                        ]}
                      >
                        {intervalLabel(interval)}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>

              <View style={styles.activeRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Plan activo</Text>
                  <Text style={styles.helperText}>
                    Los planes inactivos no aparecen en el catálogo público.
                  </Text>
                </View>

                <Switch
                  value={form.active}
                  onValueChange={(value) =>
                    updateForm('active', value)
                  }
                  trackColor={{
                    false: COLORS.border,
                    true: COLORS.primary,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {error ? (
                <View style={styles.errorMessage}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  saving && styles.disabledButton,
                ]}
                onPress={savePlan}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    Guardar cambios
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeEditor}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    width: '100%',
    maxWidth: 1050,
    alignSelf: 'center',
    paddingHorizontal: 25,
  },
  centerState: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stateText: {
    marginTop: 15,
    color: COLORS.secondary,
    fontSize: 13,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
    gap: 15,
  },
  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 32,
    lineHeight: 35,
    color: COLORS.primaryDark,
  },
  headerTextContainer: {
    flex: 1,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 5,
  },
  title: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: '900',
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },
  infoCard: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 18,
    padding: 21,
    marginBottom: 18,
  },
  infoTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 7,
  },
  infoDescription: {
    color: '#E8E1D5',
    fontSize: 12,
    lineHeight: 19,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 25,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 15,
  },
  statNumber: {
    color: COLORS.primaryDark,
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 4,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '900',
  },
  sectionSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },
  refreshButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: COLORS.accent,
  },
  refreshText: {
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: '800',
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    marginBottom: 15,
  },
  filterLabel: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  planCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 19,
    marginBottom: 14,
  },
  planTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  planNameContainer: {
    flex: 1,
  },
  planName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
  },
  planInterval: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  activeBadge: {
    backgroundColor: COLORS.successLight,
  },
  inactiveBadge: {
    backgroundColor: '#F7EDEA',
  },
  statusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  planDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 13,
  },
  priceRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  priceBox: {
    flex: 1,
    minWidth: 0,
    padding: 13,
    borderRadius: 13,
    backgroundColor: '#F8F7F3',
  },
  priceLabel: {
    color: COLORS.secondary,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.5,
    minHeight: 23,
  },
  priceValue: {
    color: COLORS.primaryDark,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 5,
  },
  discountHint: {
    color: COLORS.secondary,
    fontSize: 9,
    marginTop: 5,
  },
  editButton: {
    marginTop: 16,
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editButtonText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: '800',
  },
  editArrow: {
    color: COLORS.primaryDark,
    fontSize: 18,
    fontWeight: '800',
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },
  footer: {
    textAlign: 'center',
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 18,
  },
  successMessage: {
    backgroundColor: COLORS.successLight,
    padding: 13,
    borderRadius: 12,
    marginBottom: 16,
  },
  successText: {
    color: COLORS.success,
    fontSize: 12,
    fontWeight: '700',
  },
  errorMessage: {
    backgroundColor: '#F7EDEA',
    padding: 13,
    borderRadius: 12,
    marginBottom: 15,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    lineHeight: 18,
  },
  retryText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(30, 27, 22, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    backgroundColor: COLORS.background,
    borderRadius: 22,
    padding: 23,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '900',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: COLORS.primaryDark,
    fontSize: 25,
    lineHeight: 28,
  },
  fieldLabel: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 13,
  },
  descriptionInput: {
    minHeight: 75,
    textAlignVertical: 'top',
  },
  helperText: {
    color: COLORS.secondary,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  intervalRow: {
    flexDirection: 'row',
    gap: 8,
  },
  intervalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  intervalButtonSelected: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.primaryDark,
  },
  intervalText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
  },
  intervalTextSelected: {
    color: '#FFFFFF',
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 17,
    marginBottom: 15,
  },
  saveButton: {
    backgroundColor: COLORS.primaryDark,
    padding: 15,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 18,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  cancelButton: {
    padding: 14,
    alignItems: 'center',
    marginBottom: 5,
  },
  cancelButtonText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '800',
  },
  featureRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
  marginBottom: 8,
},
removeFeatureButton: {
  width: 42,
  height: 42,
  borderRadius: 12,
  backgroundColor: COLORS.accent,
  alignItems: 'center',
  justifyContent: 'center',
},
addFeatureButton: {
  paddingVertical: 12,
  borderRadius: 12,
  borderWidth: 1,
  borderStyle: 'dashed',
  borderColor: COLORS.primary,
  alignItems: 'center',
  marginTop: 2,
},
addFeatureText: {
  color: COLORS.primaryDark,
  fontSize: 12,
  fontWeight: '800',
},
});
