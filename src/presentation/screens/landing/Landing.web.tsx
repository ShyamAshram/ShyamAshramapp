
import React, {useEffect, useState, useRef} from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    Linking,
    Dimensions,
    Animated,
    Easing,
    Platform,
    useWindowDimensions,
    Pressable,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import SoundUrl from '../../assets/cuenco.mp3';


import  {s} from './styles.web';
import LogoUrl from '../../assets/logo.svg?url';


const USE_NATIVE = Platform.OS !== 'web'; // Usar animaciones nativas solo en dispositivos móviles
const INTRO_SCALE = 1.5;
const{width, height} = Dimensions.get('window');


function Landing(): React.JSX.Element {
    const navigation = useNavigation<any>();
    const insets = useSafeAreaInsets();
    const { height: windowH } = useWindowDimensions();
    const logoRef = useRef<View>(null);
    const [offsetY, setOffsetY] = useState<number | null>(null);

    const measureLogo = () => {
      logoRef.current?.measureInWindow((_x, y, _w, h) => {
        if (h > 0) setOffsetY(windowH / 2 - (y + h / 2));
      });
    };
    const [introDone, setIntroDone] = useState(false);
    const appear = useRef(new Animated.Value(0)).current;
    const move = useRef(new Animated.Value(0)).current;
    const content = useRef(new Animated.Value(0)).current;
    const started = useRef(false);

    const timing = (value: Animated.Value, duration: number) =>
      Animated.timing(value, {
        toValue: 1,
        duration,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: USE_NATIVE,
      });

      useEffect(() => {
        if (offsetY === null || started.current) return;
        started.current = true;

        const sound = new Audio(SoundUrl);
        console.log('cuenco url:', SoundUrl);
        sound.play().catch(e => console.warn('cuenco:', e.name, e.message));

        Animated.sequence([
          timing(appear, 600),
          Animated.delay(700),
          timing(move, 800),
          timing(content, 450),
        ]).start(() => setIntroDone(true));
      }, [offsetY, appear, move, content]);

    const logoStyle = {
      opacity: appear,
      transform: [
        { translateY: move.interpolate({ inputRange: [0, 1], outputRange: [offsetY ?? 0, 0] }) },
        { scale: move.interpolate({ inputRange: [0, 1], outputRange: [INTRO_SCALE, 1] }) },
      ],
    };

    const contentStyle = {
      opacity: content,
      transform: [
        { translateY: content.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
      ],
    };


   const year = new Date().getFullYear();

  return (
  <View
    style={[s.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}
  >
      <View style={s.hero}>
        <View
          ref={logoRef}
          onLayout={measureLogo}
          collapsable={false}
          style={{ width: '100%', alignItems: 'center' }}
        >
          <Animated.View style={[{ width: '100%', alignItems: 'center' }, logoStyle]}>
            <Image source={{ uri: LogoUrl }} style={s.logo} resizeMode="contain" />
          </Animated.View>
        </View>
      </View>
      <Animated.View style={[s.actions, contentStyle]} pointerEvents={introDone ? 'auto' : 'none'}>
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
      </Animated.View>

      <Animated.View style={[s.footer, contentStyle]}>
        
        <Text style={s.copy}>© {year} · Desarrollado por Andromeda</Text>
      </Animated.View>

    </View>
  )};

export default Landing;
