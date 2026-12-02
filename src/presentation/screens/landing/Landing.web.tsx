
import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    Linking,
    Dimensions,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Facebook, Instagram } from '../../icons/Icons';
import  {s} from './styles.web';
import LogoUrl from '../../assets/logo.svg?url';


const{width, height} = Dimensions.get('window');


function Landing(): React.JSX.Element {
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();

    const handlePress = () => {
        Linking.openURL('https://www.facebook.com/ShyamAshram/');
    };

    const handlePress2 = () => {
        Linking.openURL('https://www.instagram.com/shyam_ashram/');
    };

   const year = new Date().getFullYear();

  return (
    <View style={[s.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      {/* Mandala/curva decorativa opcional: ver nota abajo */}

      <View style={s.hero}>
        <Image
          source={{ uri: LogoUrl }}
          style={s.logo}
          resizeMode="contain"
        />
      </View>

      <View style={s.actions}>
        <TouchableOpacity
          style={s.btnPrimary}
          onPress={() => navigation.navigate('Login')}
          accessibilityRole="button"
          activeOpacity={0.85}
        >
          <Text style={s.btnPrimaryText}>Iniciar sesión</Text>
        </TouchableOpacity>

        <View style={s.signupRow}>
          <Text style={s.signupText}>¿Aún no tienes cuenta? </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Signin')}
            accessibilityRole="button"
            hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
          >
            <Text style={s.signupLink}>Regístrate</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.footer}>
        <View style={s.social}>
          <TouchableOpacity
            onPress={handlePress}
            accessibilityRole="link"
            accessibilityLabel="Facebook"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Facebook />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handlePress2}
            accessibilityRole="link"
            accessibilityLabel="Instagram"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Instagram />
          </TouchableOpacity>
        </View>
        <Text style={s.copy}>© {year} · Desarrollado por Andromeda</Text>
      </View>
    </View>
  )};

export default Landing;
