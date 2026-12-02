
import { getToken, onMessage } from 'firebase/messaging';
import { getWebMessaging } from './firebase';

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

export async function activateWebNotifications(
  userId: string,
  authToken: string
) {
  try {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      throw new Error('Este navegador no admite notificaciones web.');
    }

    if (!VAPID_KEY) {
      throw new Error('Falta configurar VITE_FIREBASE_VAPID_KEY.');
    }

    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      return { success: false, message: 'No se concedió el permiso.' };
    }

    const registration = await navigator.serviceWorker.register(
      '/firebase-messaging-sw.js'
    );

    await navigator.serviceWorker.ready;

    const messaging = await getWebMessaging();

    if (!messaging) {
      throw new Error('Firebase Messaging no está disponible.');
    }

    const webFcmToken = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (!webFcmToken) {
      throw new Error('No se pudo generar el token web.');
    }

    const response = await fetch(
      `${import.meta.env.VITE_URL_DOMAIN_HOST}/api/users/save-web-fcm-token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ userId, webFcmToken }),
      }
    );

    if (!response.ok) {
      throw new Error('No se pudo guardar el token en el servidor.');
    }

    return { success: true, message: 'Notificaciones activadas.' };
  } catch (error) {
    console.error('Error activando notificaciones web:', error);

    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error desconocido.',
    };
  }
}

export async function listenWebMessages(
  callback: (payload: any) => void
) {
  const messaging = await getWebMessaging();

  if (!messaging) return;

  return onMessage(messaging, callback);
}
