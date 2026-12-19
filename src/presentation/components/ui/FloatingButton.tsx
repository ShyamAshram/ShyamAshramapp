
import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Platform,
  View,
} from 'react-native';

import { Add2, Calendario } from '../../icons/Icons';

interface Props {
  onPress: () => void;
  top?: number;
  bg?: string;
}

const FloatingActionButton: React.FC<Props> = ({
  onPress,
  top,
  bg,
}) => {
  const isCalendar = Boolean(bg);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={isCalendar ? 'Abrir calendario' : 'Agregar'}
      style={[
        styles.position,
        { bottom: top ?? 40 },
      ]}
    >
      <View
        style={[
          styles.outer,
          { backgroundColor: bg || '#5A215E' },
        ]}
      >
        <View style={styles.inner}>
          {isCalendar ? (
            <Calendario color="#FFFFFF" />
          ) : (
            <Add2 color="#FFFFFF"/>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  position: {
    position: 'absolute',
    right: 22,
    zIndex: 100,
  },

  outer: {
    width: 62,
    height: 62,
    borderRadius: 22,
    padding: 3,

    justifyContent: 'center',
    alignItems: 'center',

    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',

    shadowColor: '#351139',
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.30,
    shadowRadius: 12,
    elevation: 10,
  },

  inner: {
    flex: 1,
    width: '100%',
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
});

export default FloatingActionButton;
