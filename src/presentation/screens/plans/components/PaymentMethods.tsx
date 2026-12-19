
import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StatusBar,
} from "react-native";
import styles from "./styles";
import { Key, Cash, Card } from "../../../icons/Icons";

interface Props {
  visible: boolean;
  onClose: () => void;
  onCard: () => void;
  onTransfer: () => void;
  onCash: () => void;
}

const PaymentMethodsModal: React.FC<Props> = ({
  visible,
  onClose,
  onCard,
  onTransfer,
  onCash,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <StatusBar backgroundColor="rgba(20, 15, 30, 0.65)" />

      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={styles.modalContent}
          onPress={(event) => event.stopPropagation()}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Card color="#5A215E" size={25} />
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.closeIcon}>×</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.modalTitle}>¿Cómo deseas pagar?</Text>

          <Text style={styles.modalSubtitle}>
            Selecciona el método de pago que prefieras para continuar con tu
            inscripción.
          </Text>

          {/* Métodos de pago */}
          <View style={styles.paymentList}>
            <TouchableOpacity
              style={styles.paymentOption}
              onPress={onCard}
              activeOpacity={0.8}
            >
              <View style={[styles.optionIcon, styles.cardIcon]}>
                <Card color="#5A215E" size={25} />
              </View>

              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Tarjeta</Text>
                <Text style={styles.optionDescription}>
                  Crédito o débito · Pago en línea
                </Text>
              </View>

              <Text style={styles.optionArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.paymentOption}
              onPress={onTransfer}
              activeOpacity={0.8}
            >
              <View style={[styles.optionIcon, styles.transferIcon]}>
                <Key color="#287A63" size={25} />
              </View>

              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Transferencia</Text>
                <Text style={styles.optionDescription}>
                  Copia nuestra llave de pago
                </Text>
              </View>

              <Text style={styles.optionArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.paymentOption}
              onPress={onCash}
              activeOpacity={0.8}
            >
              <View style={[styles.optionIcon, styles.cashIcon]}>
                <Cash color="#B7791F" size={25} />
              </View>

              <View style={styles.optionInfo}>
                <Text style={styles.optionTitle}>Efectivo</Text>
                <Text style={styles.optionDescription}>
                  Coordina tu pago con nosotros
                </Text>
              </View>

              <Text style={styles.optionArrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Nota */}
          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>ⓘ</Text>
            <Text style={styles.infoText}>
              Los pagos por transferencia y efectivo requieren activación
              manual. Después de realizar el pago, comunícate con nosotros
              por WhatsApp.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default PaymentMethodsModal;
