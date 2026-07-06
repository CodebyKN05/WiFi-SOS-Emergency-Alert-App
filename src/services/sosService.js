import * as Location from 'expo-location';
import { Alert, Linking } from 'react-native';
import { collection, query, where, getDocs, addDoc, getDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { ANDROID_CHANNEL_ID } from './notificationService';

export const executeSOS = async (appId, setIsDataLoading, source = 'APP') => {
  setIsDataLoading(true);
  try {
    console.log(`SOS triggered from source: ${source}`);
    let location = await Location.getCurrentPositionAsync({});
    
    const googleMapsUrl = `https://maps.google.com/?q=${location.coords.latitude},${location.coords.longitude}`;
    
    const userDoc = await getDoc(doc(db, 'users', appId));
    const userData = userDoc.data();
    if (!userData) throw new Error("User data not found.");
    
    const currentUsername = userData.username;
    const pairedContactIds = userData.pairedContacts || [];
    const message = `SOS from ${currentUsername}! My location:`;

    if (pairedContactIds.length === 0) {
      Alert.alert("No Contacts", "You have no paired emergency contacts to alert.");
      setIsDataLoading(false); 
      return;
    }

    const contactsQuery = query(collection(db, 'users'), where('uniqueId', 'in', pairedContactIds));
    const contactsSnapshot = await getDocs(contactsQuery);
    const recipientNumbers = contactsSnapshot.docs.map(d => d.data().mobileNumber);

    contactsSnapshot.forEach(contactDoc => {
      const contactData = contactDoc.data();
      addDoc(collection(db, 'alerts'), { fromId: appId, fromUsername: currentUsername, toId: contactData.uniqueId, location: googleMapsUrl, message: message, timestamp: new Date().toISOString() });
      if (contactData.expoPushToken) {
        const notificationPayload = { to: contactData.expoPushToken, sound: 'alarm.mp3', channelId: ANDROID_CHANNEL_ID, title: '🚨 URGENT SOS ALERT', body: message, data: { url: googleMapsUrl } };
        fetch('https://exp.host/--/api/v2/push/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(notificationPayload) });
      }
    });

    Alert.alert('Alert Sent', 'Internet alert sent. Send backup SMS?',
      [{ text: 'No', style: 'cancel' },
      { text: 'Yes', onPress: () => Linking.openURL(`sms:${recipientNumbers.join(',')}?body=${encodeURIComponent(`${message} ${googleMapsUrl}`)}`) }]
    );
  } catch (error) { 
    console.error("Error in SOS: ", error); 
    Alert.alert("SOS Failed", "Could not get location. Ensure location services are enabled."); 
  } finally { 
    setIsDataLoading(false); 
  }
};