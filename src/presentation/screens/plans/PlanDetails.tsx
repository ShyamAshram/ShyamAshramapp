import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  StatusBar,
} from 'react-native';

import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';

import { globalStyles } from '../../../config/theme/Theme';
import styles from './PlanDetails.styles.ts';

import PaymentMethodsModal from './components/PaymentMethods';

import {
  copyTransferKey,
  openWhatsAppPayment,
  createPaymentIntent,
  stripePromise,
  WHATSAPP_NUMBER,
  TRANSFER_KEY,
} from './payments.web';

import LogoUrl from '../../assets/logo.svg?url';
import BackButton from '../../components/ui/BackButton.web';

// ------------------------------------------------
// TIPOS Y CONTENIDO POR DEFECTO
// ------------------------------------------------

interface Plan {
  _id: string;
  name: string;
  description?: string;
  price: number;
  price2?: number;
  currency?: string;
  interval?: string;
  duration?: number;
  features?: string[];
}

interface BenefitItem {
  title: string;
  description?: string;
}

const BENEFIT_ICONS = ['✦', '◷', '✧', '♡'];

const DEFAULT_DESCRIPTION =
  'Una experiencia para conectar contigo, disfrutar del movimiento y transformar tu bienestar.';

const DEFAULT_BENEFITS: BenefitItem[] = [
  {
    title: 'Acceso a las clases',
    description: 'Disfruta de las clases incluidas en tu membresía.',
  },
  {
    title: 'Flexibilidad de horarios',
    description: 'Organiza tu práctica según tu disponibilidad.',
  },
  {
    title: 'Acompañamiento profesional',
    description: 'Practica con orientación y atención personalizada.',
  },
  {
    title: 'Bienestar integral',
    description: 'Dedica tiempo a tu cuerpo y a tu tranquilidad.',
  },
];

// ------------------------------------------------
// PANTALLA
// ------------------------------------------------

const PlanDetails = () => {
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();

  const userId: string | undefined = route.params?.userId;
  const plan: Plan | undefined = route.params?.plan;

  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);
  const [paymentModal, setPaymentModal] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCardPayment, setShowCardPayment] = useState(false);

  const [showManualActivation, setShowManualActivation] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');

  const showMessage = (text: string, isError = false) => {
    setMessage(text);
    setMessageIsError(isError);
  };

  const formatCOP = (value?: number) => {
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
    if (!userId || !plan?.price) {
      showMessage(
        'No se encontró la información necesaria para iniciar el pago.',
        true
      );
      setPaymentModal(false);
      return;
    }

    if (!stripePromise) {
      showMessage('No está configurada la clave pública de Stripe.', true);
      setPaymentModal(false);
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      const secret = await createPaymentIntent({
        amount: Math.round(Number(plan.price) * 100),
        userId,
        plan: plan.name,
        planDuration: plan.duration,
      });

      setClientSecret(secret);
      setShowCardPayment(true);
      setPaymentModal(false);
    } catch (error: any) {
      console.error('Error iniciando pago:', error);
      showMessage(error.message || 'No se pudo iniciar el pago.', true);
      setPaymentModal(false);
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------------------------
  // ACTIVACIÓN MANUAL (TRANSFERENCIA / EFECTIVO)
  // ------------------------------------------------

  const openManualActivation = (method: string) => {
    setSelectedPaymentMethod(method);
    setShowManualActivation(true);
  };

  const handleTransfer = async () => {
    const copied = await copyTransferKey(TRANSFER_KEY);
    setPaymentModal(false);

    if (!copied) {
      showMessage('No fue posible copiar la llave de transferencia.', true);
    }

    openManualActivation('Transferencia');
  };

  const handleCash = () => {
    setPaymentModal(false);
    openManualActivation('Efectivo');
  };

  const contactWhatsApp = () => {
    const paymentText =
      selectedPaymentMethod === 'Transferencia'
        ? 'Ya realicé la transferencia y quisiera solicitar la activación de mi plan.'
        : 'Quisiera coordinar el pago en efectivo y la activación de mi plan.';

    openWhatsAppPayment(
      WHATSAPP_NUMBER,
      `Hola, estoy adquiriendo el plan ${plan?.name}. ${paymentText}`
    );
  };

  // ------------------------------------------------
  // SIN PLAN
  // ------------------------------------------------

  if (!plan) {
    return (
      <View style={globalStyles.mainContainer}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No se encontró la información del plan.
          </Text>
        </View>
      </View>
    );
  }

  // ------------------------------------------------
  // CONTENIDO DERIVADO DEL PLAN
  // ------------------------------------------------

  const benefits: BenefitItem[] = plan.features?.length
    ? plan.features.map(title => ({ title }))
    : DEFAULT_BENEFITS;

  const hasCashPrice = Number(plan.price2) > 0;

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
          <Text style={styles.headerEyebrow}>SHYAM ASHRAM</Text>
          <Text style={styles.headerTitle}>Tu membresía</Text>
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
            <Text style={styles.planBadgeText}>MEMBRESÍA DISPONIBLE</Text>
          </View>

          <Text style={styles.heroTitle}>{plan.name}</Text>

          <Text style={styles.heroDescription}>
            {plan.description || DEFAULT_DESCRIPTION}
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
          <Text style={styles.sectionEyebrow}>TU EXPERIENCIA</Text>
          <Text style={styles.sectionTitle}>Todo lo que incluye</Text>
          <Text style={styles.sectionDescription}>
            Disfruta de los beneficios de tu membresía.
          </Text>

          <View style={styles.benefitsCard}>
            {benefits.map((benefit, index) => (
              <React.Fragment key={`${index}-${benefit.title}`}>
                {index > 0 && <View style={styles.benefitDivider} />}
                <Benefit
                  title={benefit.title}
                  description={benefit.description}
                  icon={BENEFIT_ICONS[index % BENEFIT_ICONS.length]}
                />
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* PRECIOS */}

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>INVERSIÓN</Text>
          <Text style={styles.sectionTitle}>Elige cómo pagar</Text>
          <Text style={styles.sectionDescription}>
            Selecciona el método de pago que prefieras.
          </Text>

          {hasCashPrice && (
            <View style={styles.priceCard}>
              <View style={styles.priceHeader}>
                <View style={styles.priceIcon}>
                  <Text style={styles.priceIconText}>$</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.priceTitle}>Pago en efectivo</Text>
                  <Text style={styles.priceDescription}>Precio especial</Text>
                </View>

                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>EFECTIVO</Text>
                </View>
              </View>

              <Text style={styles.priceValue}>{formatCOP(plan.price2)}</Text>

              <Text style={styles.manualNote}>
                Requiere confirmación y activación manual.
              </Text>
            </View>
          )}

          <View style={[styles.priceCard, styles.priceCardFeatured]}>
            <View style={styles.priceHeader}>
              <View style={[styles.priceIcon, styles.priceIconFeatured]}>
                <Text
                  style={[styles.priceIconText, styles.priceIconTextFeatured]}
                >
                  ◈
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.priceTitle}>Transferencia o tarjeta</Text>
                <Text style={styles.priceDescription}>Pago electrónico</Text>
              </View>
            </View>

            <Text style={styles.priceValue}>{formatCOP(plan.price)}</Text>

            <Text style={styles.manualNote}>
              La transferencia requiere activación manual. El pago con tarjeta
              se confirma automáticamente.
            </Text>
          </View>
        </View>

        {/* SEGURIDAD */}

        <View style={styles.securityCard}>
          <View style={styles.securityIcon}>
            <Text style={styles.securityIconText}>✓</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.securityTitle}>Tu pago, de forma segura</Text>
            <Text style={styles.securityDescription}>
              Los pagos con tarjeta se procesan mediante Stripe. Tus datos de
              pago están protegidos.
            </Text>
          </View>
        </View>

        {/* STRIPE */}

        {showCardPayment && clientSecret !== '' && stripePromise && (
          <View style={styles.stripeCard}>
            <Text style={styles.stripeTitle}>Finalizar compra</Text>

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
                  showMessage(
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
          <View
            style={[
              styles.messageCard,
              messageIsError && styles.messageCardError,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                messageIsError && styles.messageTextError,
              ]}
            >
              {message}
            </Text>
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
              <Text style={styles.bottomLabel}>PLAN SELECCIONADO</Text>
              <Text style={styles.bottomPlan}>{plan.name}</Text>
            </View>

            <Text style={styles.bottomPrice}>{formatCOP(plan.price)}</Text>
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
                <Text style={styles.buyButtonText}>Continuar con el pago</Text>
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
        onTransfer={handleTransfer}
        onCash={handleCash}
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

            <Text style={styles.activationTitle}>Activación manual</Text>

            <Text style={styles.activationDescription}>
              Los pagos realizados por{' '}
              <Text style={styles.activationHighlight}>
                {selectedPaymentMethod.toLowerCase()}
              </Text>{' '}
              requieren confirmación y activación manual.
            </Text>

            <View style={styles.activationInfo}>
              <Text style={styles.activationInfoTitle}>¿Qué debes hacer?</Text>
              <Text style={styles.activationInfoText}>
                Comunícate con nuestro equipo por WhatsApp para confirmar tu
                pago y solicitar la activación de tu membresía.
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
              <Text style={styles.dismissText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* CARGANDO */}

      {loading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#5A215E" />
            <Text style={styles.loadingText}>Preparando tu pago...</Text>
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
  description?: string;
  icon: string;
}) => (
  <View style={styles.benefitRow}>
    <View style={styles.benefitIcon}>
      <Text style={styles.benefitIconText}>{icon}</Text>
    </View>

    <View style={{ flex: 1 }}>
      <Text style={styles.benefitTitle}>{title}</Text>
      {!!description && (
        <Text style={styles.benefitDescription}>{description}</Text>
      )}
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

      const { error: stripeError, paymentIntent } =
        await stripe.confirmPayment({
          elements,
          confirmParams: {
            return_url: window.location.href,
          },
          redirect: 'if_required',
        });

      if (stripeError) {
        setError(stripeError.message || 'No se pudo procesar el pago.');
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        onSuccess();
      } else if (paymentIntent?.status === 'processing') {
        setError('Tu pago está siendo procesado.');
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
        onReady={() => {
          setReady(true);
          setError('');
        }}
        onLoadError={event => {
          console.error('Error cargando PaymentElement:', event.error);
          setReady(false);
          setError(
            event.error?.message || 'No se pudo cargar el formulario de pago.'
          );
        }}
      />

      {error !== '' && <Text style={styles.stripeError}>{error}</Text>}

      <TouchableOpacity
        onPress={handlePayment}
        disabled={!ready || !stripe || processing}
        style={[
          styles.stripePayButton,
          (!ready || processing) && styles.stripePayButtonDisabled,
        ]}
      >
        {processing ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.stripePayText}>Confirmar y pagar</Text>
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

export default PlanDetails;