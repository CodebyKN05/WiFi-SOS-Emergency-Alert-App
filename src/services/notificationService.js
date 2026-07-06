import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const ANDROID_CHANNEL_ID = 'sos-alert-channel';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotifications() {
  const { status: notificationStatus } = await Notifications.requestPermissionsAsync();
  let expoPushToken = '';
  
  if (notificationStatus === 'granted') {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    
    if (tokenData && tokenData.data) { 
      expoPushToken = tokenData.data; 
    }
    
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: 'SOS Alerts', 
        importance: Notifications.AndroidImportance.MAX, 
        sound: 'alarm.mp3',
      });
    }
  }
  return expoPushToken;
}