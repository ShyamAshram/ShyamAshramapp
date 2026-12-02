import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: 'shyamashram8.firebaseapp.com',
  projectId: 'shyamashram8',
  storageBucket: 'shyamashram8.firebasestorage.app',
  messagingSenderId: '288324066597',
  appId: '1:288324066597:web:6a196746bc593b24318ecc',
};

export const firebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const getWebMessaging = async () => {
  if (typeof window === 'undefined') return null;

  try {
    const supported = await isSupported();
    return supported ? getMessaging(firebaseApp) : null;
  } catch (error) {
    console.error('Firebase Messaging no está disponible:', error);
    return null;
  }
};