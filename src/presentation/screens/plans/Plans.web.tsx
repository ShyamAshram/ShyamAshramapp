
import React, { useState } from 'react';

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Modal,
  Linking,
  StatusBar,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';

import { globalStyles } from '../../../config/theme/Theme';

import PaymentMethodsModal from './components/PaymentMethods';
import { copyTransferKey } from './payments';

import LogoUrl from '../../assets/logo.svg?url';
import BackButton from '../../components/ui/BackButton.web';

import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';

import { stripePromise } from './payments.web';

const Plans = () => {
  const [message, setMessage] = useState('');
  const [paymentModal, setPaymentModal] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCardPayment, setShowCardPayment] = useState(false);

  const [showManualActivation, setShowManualActivation] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');

  const insets = useSafeAreaInsets();
  const route = useRoute<any>();

  const userId = route.params?.userId;
  const plan = route.params?.plan;

  const formatCOP = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: plan?.currency || 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  };

  // ------------------------------------------------
  // PAGO CON TARJETA
  // ------------------------------------------------

  const startCardPayment = async () => {
    try {
      if (!userId || !plan?.price) {
        setMessage(
          'No se encontró la información necesaria para iniciar el pago.'
        );
        return;
      }

      setLoading(true);
      setMessage('');

      const response = await fetch(
        `${import.meta.env.VITE_URL_DOMAIN_HOST}/api/subscriptions/create-payment-intent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: Math.round(Number(plan.price) * 100),
            userId,
            plan: plan.name,
            planDuration: plan.duration || 30,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.clientSecret) {
        throw new Error(data.message || 'No se pudo iniciar el pago.');
      }

      setClientSecret(data.clientSecret);
      setShowCardPayment(true);
      setPaymentModal(false);
    } catch (error: any) {
      console.error('Error iniciando pago:', error);
      setMessage(error.message || 'No se pudo iniciar el pago.');
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------------------------
  // ACTIVACIÓN MANUAL
  // ------------------------------------------------

  const openManualActivation = (method: string) => {
    setSelectedPaymentMethod(method);
    setShowManualActivation(true);
  };

  const contactWhatsApp = async () => {
    const phone = '573165816082';

    const paymentText =
      selectedPaymentMethod === 'Transferencia'
        ? 'Ya realicé la transferencia y quisiera solicitar la activación de mi plan.'
        : 'Quisiera coordinar el pago en efectivo y la activación de mi plan.';

    const messageText = encodeURIComponent(
      `Hola, estoy adquiriendo el plan ${plan?.name}. ${paymentText}`
    );

    try {
      await Linking.openURL(
        `https://wa.me/${phone}?text=${messageText}`
      );
    } catch (error) {
      setMessage('No se pudo abrir WhatsApp. Intenta nuevamente.');
    }
  };

  // ------------------------------------------------
  // UI
  // ------------------------------------------------

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#321B38" />

      {/* HEADER */}

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <BackButton fallback="Plans" color="#FFFFFF" />

        <View style={styles.headerCenter}>
          <Text style={styles.headerEyebrow}>
            SHYAM ASHRAM
          </Text>
          <Text style={styles.headerTitle}>
            Tu membresía
          </Text>
        </View>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: showCardPayment ? 30 : 125 },
        ]}
      >
        {/* PLAN PRINCIPAL */}

        <View style={styles.heroCard}>
          <Image
            source={{ uri: LogoUrl }}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.planBadge}>
            <View style={styles.planBadgeDot} />
            <Text style={styles.planBadgeText}>
              MEMBRESÍA DISPONIBLE
            </Text>
          </View>

          <Text style={styles.heroTitle}>
            {plan?.name || 'Tu plan'}
          </Text>

          <Text style={styles.heroDescription}>
            Una experiencia para conectar contigo, disfrutar del movimiento
            y transformar tu bienestar.
          </Text>

          <View style={styles.heroDecoration}>
            <View style={styles.decorationCircleOne} />
            <View style={styles.decorationCircleTwo} />
          </View>

          <View style={styles.heroBottom}>
            <Text style={styles.heroBottomText}>
              BIENESTAR · MOVIMIENTO · EQUILIBRIO
            </Text>
          </View>
        </View>

        {/* BENEFICIOS */}

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>
            TU EXPERIENCIA
          </Text>

          <Text style={styles.sectionTitle}>
            Todo lo que incluye
          </Text>

          <Text style={styles.sectionDescription}>
            Disfruta de los beneficios de tu membresía.
          </Text>

          <View style={styles.benefitsCard}>
            <Benefit
              title="Acceso a las clases"
              description="Disfruta de las clases incluidas en tu membresía."
              icon="✦"
            />

            <View style={styles.benefitDivider} />

            <Benefit
              title="Flexibilidad de horarios"
              description="Organiza tu práctica según tu disponibilidad."
              icon="◷"
            />

            <View style={styles.benefitDivider} />

            <Benefit
              title="Acompañamiento profesional"
              description="Practica con orientación y atención personalizada."
              icon="✧"
            />

            <View style={styles.benefitDivider} />

            <Benefit
              title="Bienestar integral"
              description="Dedica tiempo a tu cuerpo y a tu tranquilidad."
              icon="♡"
            />
          </View>
        </View>

        {/* PRECIOS */}

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>
            INVERSIÓN
          </Text>

          <Text style={styles.sectionTitle}>
            Elige cómo pagar
          </Text>

          <Text style={styles.sectionDescription}>
            Selecciona el método de pago que prefieras.
          </Text>

          <View style={styles.priceCard}>
            <View style={styles.priceHeader}>
              <View style={styles.priceIcon}>
                <Text style={styles.priceIconText}>$</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.priceTitle}>
                  Pago en efectivo
                </Text>
                <Text style={styles.priceDescription}>
                  Precio especial
                </Text>
              </View>

              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>
                  EFECTIVO
                </Text>
              </View>
            </View>

            <Text style={styles.priceValue}>
              {formatCOP(plan?.price2)}
            </Text>

            <Text style={styles.manualNote}>
              Requiere confirmación y activación manual.
            </Text>
          </View>

          <View style={[styles.priceCard, styles.priceCardFeatured]}>
            <View style={styles.priceHeader}>
              <View style={[styles.priceIcon, styles.priceIconFeatured]}>
                <Text style={[styles.priceIconText, { color: '#FFFFFF' }]}>
                  ◈
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.priceTitle}>
                  Transferencia o tarjeta
                </Text>
                <Text style={styles.priceDescription}>
                  Pago electrónico
                </Text>
              </View>
            </View>

            <Text style={styles.priceValue}>
              {formatCOP(plan?.price)}
            </Text>

            <Text style={styles.manualNote}>
              La transferencia requiere activación manual.
              El pago con tarjeta se confirma automáticamente.
            </Text>
          </View>
        </View>

        {/* SEGURIDAD */}

        <View style={styles.securityCard}>
          <View style={styles.securityIcon}>
            <Text style={styles.securityIconText}>✓</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.securityTitle}>
              Tu pago, de forma segura
            </Text>
            <Text style={styles.securityDescription}>
              Los pagos con tarjeta se procesan mediante Stripe.
              Tus datos de pago están protegidos.
            </Text>
          </View>
        </View>

        {/* STRIPE */}

        {showCardPayment && clientSecret !== '' && (
          <View style={styles.stripeCard}>
            <Text style={styles.stripeTitle}>
              Finalizar compra
            </Text>

            <Text style={styles.stripeDescription}>
              Ingresa los datos de tu tarjeta para completar el pago.
            </Text>

            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: {
                  theme: 'stripe',
                  variables: {
                    colorPrimary: '#5A215E',
                    borderRadius: '12px',
                  },
                },
                locale: 'es',
              }}
            >
              <StripeForm
                onCancel={() => {
                  setShowCardPayment(false);
                  setClientSecret('');
                }}
                onSuccess={() => {
                  setMessage(
                    '¡Pago realizado correctamente! Tu plan se activará automáticamente.'
                  );
                  setShowCardPayment(false);
                  setClientSecret('');
                }}
              />
            </Elements>
          </View>
        )}

        {/* MENSAJES */}

        {message !== '' && (
          <View style={styles.messageCard}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}
      </ScrollView>

      {/* FOOTER DE COMPRA */}

      {!showCardPayment && (
        <View
          style={[
            styles.bottomContainer,
            { paddingBottom: Math.max(insets.bottom, 14) },
          ]}
        >
          <View style={styles.bottomInfo}>
            <View>
              <Text style={styles.bottomLabel}>
                PLAN SELECCIONADO
              </Text>
              <Text style={styles.bottomPlan}>
                {plan?.name}
              </Text>
            </View>

            <Text style={styles.bottomPrice}>
              {formatCOP(plan?.price)}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.buyButton}
            onPress={() => setPaymentModal(true)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.buyButtonText}>
                  Continuar con el pago
                </Text>
                <Text style={styles.buyButtonArrow}>→</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* MODAL DE MÉTODOS DE PAGO */}

      <PaymentMethodsModal
        visible={paymentModal}
        onClose={() => setPaymentModal(false)}
        onCard={startCardPayment}
        onTransfer={() => {
          copyTransferKey('@sheyna755');
          setPaymentModal(false);
          openManualActivation('Transferencia');
        }}
        onCash={() => {
          setPaymentModal(false);
          openManualActivation('Efectivo');
        }}
      />

      {/* MODAL DE ACTIVACIÓN MANUAL */}

      <Modal
        visible={showManualActivation}
        transparent
        animationType="fade"
        onRequestClose={() => setShowManualActivation(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.activationModal}>
            <View style={styles.warningIcon}>
              <Text style={styles.warningIconText}>!</Text>
            </View>

            <Text style={styles.activationTitle}>
              Activación manual
            </Text>

            <Text style={styles.activationDescription}>
              Los pagos realizados por{' '}
              <Text style={styles.activationHighlight}>
                {selectedPaymentMethod.toLowerCase()}
              </Text>{' '}
              requieren confirmación y activación manual.
            </Text>

            <View style={styles.activationInfo}>
              <Text style={styles.activationInfoTitle}>
                ¿Qué debes hacer?
              </Text>
              <Text style={styles.activationInfoText}>
                Comunícate con nuestro equipo por WhatsApp para confirmar
                tu pago y solicitar la activación de tu membresía.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.whatsappButton}
              activeOpacity={0.85}
              onPress={contactWhatsApp}
            >
              <Text style={styles.whatsappButtonText}>
                Contactar por WhatsApp
              </Text>
              <Text style={styles.whatsappArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dismissButton}
              onPress={() => setShowManualActivation(false)}
            >
              <Text style={styles.dismissText}>
                Entendido
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* CARGANDO */}

      {loading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#5A215E" />
            <Text style={styles.loadingText}>
              Preparando tu pago...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

// ------------------------------------------------
// BENEFIT
// ------------------------------------------------

const Benefit = ({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
}) => (
  <View style={styles.benefitRow}>
    <View style={styles.benefitIcon}>
      <Text style={styles.benefitIconText}>{icon}</Text>
    </View>

    <View style={{ flex: 1 }}>
      <Text style={styles.benefitTitle}>{title}</Text>
      <Text style={styles.benefitDescription}>{description}</Text>
    </View>
  </View>
);

// ------------------------------------------------
// STRIPE FORM
// ------------------------------------------------

const StripeForm = ({
  onCancel,
  onSuccess,
}: {
  onCancel: () => void;
  onSuccess: () => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const [processing, setProcessing] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  const handlePayment = async () => {
    if (!stripe || !elements || !ready || processing) return;

    try {
      setProcessing(true);
      setError('');

      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.href,
        },
        redirect: 'if_required',
      });

      if (result.error) {
        setError(
          result.error.message || 'No se pudo procesar el pago.'
        );
        return;
      }

      if (result.paymentIntent?.status === 'succeeded') {
        onSuccess();
      } else {
        setError('El pago todavía no ha sido confirmado.');
      }
    } catch (err: any) {
      console.error('Error confirmando pago:', err);
      setError(err.message || 'Ocurrió un error al confirmar el pago.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <View>
      <PaymentElement
        onReady={() => setReady(true)}
        onLoadError={event => {
          console.error('Error cargando PaymentElement:', event.error);
          setError('No se pudo cargar el formulario de pago.');
        }}
      />

      {error !== '' && (
        <Text style={styles.stripeError}>{error}</Text>
      )}

      <TouchableOpacity
        onPress={handlePayment}
        disabled={!ready || !stripe || processing}
        style={[
          styles.stripePayButton,
          (!ready || processing) && { opacity: 0.55 },
        ]}
      >
        {processing ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.stripePayText}>
            Confirmar y pagar
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onCancel}
        disabled={processing}
        style={styles.stripeCancel}
      >
        <Text style={styles.stripeCancelText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );
};

// ------------------------------------------------
// STYLES
// ------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F7F6F8',
  },

  header: {
    backgroundColor: '#321B38',
    paddingHorizontal: 20,
    paddingBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },

  headerEyebrow: {
    color: '#CDB6D0',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    marginTop: 3,
  },

  headerRight: {
    width: 40,
  },

  scrollContent: {
    paddingHorizontal: 19,
    paddingTop: 20,
  },

  // HERO

  heroCard: {
    backgroundColor: '#5A215E',
    borderRadius: 24,
    padding: 23,
    minHeight: 235,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },

  logo: {
    width: 54,
    height: 44,
    marginBottom: 19,
  },

  planBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.13)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 7,
  },

  planBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: '#DCC3DF',
  },

  planBadgeText: {
    color: '#E9D9EB',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },

  heroTitle: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '800',
    marginTop: 16,
  },

  heroDescription: {
    color: '#E3D2E5',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    maxWidth: '85%',
  },

  heroDecoration: {
    position: 'absolute',
    right: -45,
    top: 25,
  },

  decorationCircleOne: {
    width: 150,
    height: 150,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },

  decorationCircleTwo: {
    position: 'absolute',
    width: 105,
    height: 105,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    top: 22,
    left: 22,
  },

  heroBottom: {
    marginTop: 22,
  },

  heroBottomText: {
    color: '#D4B8D7',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  // SECTIONS

  section: {
    marginTop: 28,
  },

  sectionEyebrow: {
    color: '#A17BA5',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.7,
  },

  sectionTitle: {
    color: '#302439',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 5,
  },

  sectionDescription: {
    color: '#99919C',
    fontSize: 12,
    marginTop: 6,
    marginBottom: 15,
  },

  // BENEFITS

  benefitsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#EFEBF0',
  },

  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 13,
  },

  benefitIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F5EDF6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  benefitIconText: {
    color: '#5A215E',
    fontSize: 21,
    fontWeight: '700',
  },

  benefitTitle: {
    color: '#342A3A',
    fontSize: 12,
    fontWeight: '800',
  },

  benefitDescription: {
    color: '#9B94A0',
    fontSize: 10,
    marginTop: 5,
    lineHeight: 16,
  },

  benefitDivider: {
    height: 1,
    backgroundColor: '#F1EEF2',
  },

  // PRICES

  priceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EFEBF0',
    marginBottom: 12,
  },

  priceCardFeatured: {
    borderColor: '#DCC9DF',
    borderWidth: 1.5,
  },

  priceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  priceIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#F5EDF6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  priceIconFeatured: {
    backgroundColor: '#5A215E',
  },

  priceIconText: {
    color: '#5A215E',
    fontSize: 22,
    fontWeight: '800',
  },

  priceTitle: {
    color: '#342A3A',
    fontSize: 13,
    fontWeight: '800',
  },

  priceDescription: {
    color: '#A29AA5',
    fontSize: 10,
    marginTop: 4,
  },

  discountBadge: {
    backgroundColor: '#E9F6EF',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  discountText: {
    color: '#26835C',
    fontSize: 8,
    fontWeight: '800',
  },

  priceValue: {
    color: '#5A215E',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 17,
  },

  manualNote: {
    color: '#9C95A0',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 6,
  },

  // SECURITY

  securityCard: {
    backgroundColor: '#F0EDF4',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },

  securityIcon: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  securityIconText: {
    color: '#5A215E',
    fontSize: 19,
    fontWeight: '800',
  },

  securityTitle: {
    color: '#45344A',
    fontSize: 11,
    fontWeight: '800',
  },

  securityDescription: {
    color: '#8E8492',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },

  // FOOTER

  bottomContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEEAF0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 10,
  },

  bottomInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },

  bottomLabel: {
    color: '#A69CA9',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },

  bottomPlan: {
    color: '#342A3A',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 4,
  },

  bottomPrice: {
    color: '#5A215E',
    fontSize: 20,
    fontWeight: '800',
  },

  buyButton: {
    height: 54,
    backgroundColor: '#5A215E',
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#5A215E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.20,
    shadowRadius: 8,
    elevation: 5,
  },

  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  buyButtonArrow: {
    color: '#FFFFFF',
    fontSize: 20,
  },

  // ACTIVATION MODAL

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(24,15,29,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },

  activationModal: {
    width: '100%',
    maxWidth: 410,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },

  warningIcon: {
    width: 62,
    height: 62,
    borderRadius: 21,
    backgroundColor: '#FFF2DF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 17,
  },

  warningIconText: {
    color: '#D99432',
    fontSize: 34,
    fontWeight: '800',
  },

  activationTitle: {
    color: '#302439',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },

  activationDescription: {
    color: '#8F8794',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
  },

  activationHighlight: {
    color: '#5A215E',
    fontWeight: '800',
  },

  activationInfo: {
    width: '100%',
    backgroundColor: '#F7F3F8',
    borderRadius: 14,
    padding: 15,
    marginVertical: 20,
  },

  activationInfoTitle: {
    color: '#5A215E',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 7,
  },

  activationInfoText: {
    color: '#827986',
    fontSize: 11,
    lineHeight: 18,
  },

  whatsappButton: {
    width: '100%',
    height: 52,
    backgroundColor: '#168C62',
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  whatsappButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  whatsappArrow: {
    color: '#FFFFFF',
    fontSize: 20,
  },

  dismissButton: {
    padding: 13,
    marginTop: 5,
  },

  dismissText: {
    color: '#8D8491',
    fontSize: 12,
    fontWeight: '700',
  },

  // STRIPE

  stripeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 19,
    marginTop: 22,
    borderWidth: 1,
    borderColor: '#EEEAF0',
  },

  stripeTitle: {
    color: '#342A3A',
    fontSize: 19,
    fontWeight: '800',
  },

  stripeDescription: {
    color: '#99919C',
    fontSize: 11,
    marginTop: 6,
    marginBottom: 18,
  },

  stripeError: {
    color: '#C62828',
    fontSize: 12,
    marginTop: 12,
  },

  stripePayButton: {
    backgroundColor: '#5A215E',
    padding: 15,
    borderRadius: 13,
    marginTop: 20,
  },

  stripePayText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 13,
  },

  stripeCancel: {
    padding: 12,
    marginTop: 6,
  },

  stripeCancelText: {
    color: '#827986',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },

  // MESSAGES AND LOADING

  messageCard: {
    backgroundColor: '#E9F5EE',
    borderRadius: 13,
    padding: 14,
    marginTop: 18,
  },

  messageText: {
    color: '#28764F',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(30,20,35,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },

  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 25,
    alignItems: 'center',
    minWidth: 180,
  },

  loadingText: {
    color: '#5A215E',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 13,
  },
});

export default Plans;
