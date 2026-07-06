import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, View, ActivityIndicator, Alert, Linking, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BleManager, State as BleState } from 'react-native-ble-plx';
import { doc, getDocs, addDoc, setDoc, updateDoc, onSnapshot, collection, query, where, deleteDoc, arrayUnion } from 'firebase/firestore';

import { db } from './config/firebase';
import { setupNotifications } from './services/notificationService';
import { requestBluetoothPermission, BAND_NAME, SERVICE_UUID, CHARACTERISTIC_UUID } from './services/bleService';
import { executeSOS } from './services/sosService';

import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import DashboardScreen from './screens/DashboardScreen';
import AlertsScreen from './screens/AlertsScreen';
import SettingsScreen from './screens/SettingsScreen';
import BleConnectScreen from './screens/BleConnectScreen';
import NavigationBar from './components/NavigationBar';

const generateID = () => Math.floor(100000 + Math.random() * 900000).toString();

function AppContent() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [screen, setScreen] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [accountType, setAccountType] = useState('user');
  const [appId, setAppId] = useState('');
  const [isUser, setIsUser] = useState(true);
  const [userPairingId, setUserPairingId] = useState('');
  const [incomingAlerts, setIncomingAlerts] = useState([]);
  const [pairedUsers, setPairedUsers] = useState([]);
  const [expoPushToken, setExpoPushToken] = useState('');
  const [isDataLoading, setIsDataLoading] = useState(false);
  
  const bleManager = useMemo(() => new BleManager(), []);
  const [bleDevice, setBleDevice] = useState(null);
  const [bleStatus, setBleStatus] = useState('Disconnected');

  useEffect(() => {
    const checkSessionAndPermissions = async () => {
      try {
        await Location.requestForegroundPermissionsAsync();
        await Location.requestBackgroundPermissionsAsync();
        await requestBluetoothPermission();
        
        const token = await setupNotifications();
        if (token) setExpoPushToken(token);
        
        const savedUserId = await AsyncStorage.getItem('user_id');
        if (savedUserId) {
          setAppId(savedUserId);
          setScreen('dashboard');
        }
      } catch (e) {
        console.error("Setup failed.", e);
      } finally {
        setAppIsReady(true);
      }
    };
    checkSessionAndPermissions();
  }, []);

  useEffect(() => {
    return () => bleManager.destroy();
  }, [bleManager]);

  useEffect(() => {
    const foregroundSubscription = Notifications.addNotificationReceivedListener(notification => console.log('✅ NOTIFICATION RECEIVED (FG)'));
    const backgroundSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      const url = response.notification.request.content.data.url;
      if (url) Linking.openURL(url);
    });
    return () => {
      foregroundSubscription.remove();
      backgroundSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!appId) return;
    const unsubscribe = onSnapshot(doc(db, 'users', appId), async (docSnap) => {
      if (docSnap.exists()) {
        const userData = docSnap.data();
        setIsUser(userData.isUser);
        setUsername(userData.username);
        setMobileNumber(userData.mobileNumber);
        const pairedIds = userData.isUser ? userData.pairedContacts : userData.pairedUsers;
        if (pairedIds?.length > 0) {
          const q = query(collection(db, 'users'), where('uniqueId', 'in', pairedIds));
          const snapshot = await getDocs(q);
          setPairedUsers(snapshot.docs.map(d => d.data()));
        } else {
          setPairedUsers([]);
        }
      }
    });
    return () => unsubscribe();
  }, [appId]);

  useEffect(() => {
    if (!appId) return;
    const q = query(collection(db, 'alerts'), where(isUser ? 'fromId' : 'toId', '==', appId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alerts = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setIncomingAlerts(alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
    });
    return () => unsubscribe();
  }, [appId, isUser]);

  useEffect(() => {
    if (!appId || isUser) return;
    const q = query(collection(db, 'pairingRequests'), where('toId', '==', appId), where('status', '==', 'pending'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.forEach(docSnap => {
        const req = docSnap.data();
        Alert.alert('Pairing Request', `User ${req.fromUsername} wants to pair.`, [
          { text: 'Reject', style: 'cancel', onPress: () => deleteDoc(docSnap.ref) }, 
          { text: 'Accept', onPress: () => handleAcceptPairing(req.fromId, req.fromUsername, docSnap.id) }
        ]);
      });
    });
    return () => unsubscribe();
  }, [appId, isUser]);

  useEffect(() => {
    if (!appId || !isUser) return;
    const unsubscribe = onSnapshot(doc(db, 'triggers', appId), (docSnap) => {
      if (docSnap.exists()) {
        deleteDoc(docSnap.ref);
        executeSOS(appId, setIsDataLoading, 'Wi-Fi');
      }
    });
    return () => unsubscribe();
  }, [appId, isUser]);

  useEffect(() => {
    const subscription = bleManager.onStateChange((state) => {
      if (state === BleState.PoweredOn && isUser && appId) autoConnect();
    }, true);
    return () => subscription.remove();
  }, [bleManager, isUser, appId]);

  const handleLogin = async () => {
    setIsDataLoading(true);
    try {
      const q = query(collection(db, 'users'), where('email', '==', email.toLowerCase()), where('password', '==', password));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        await AsyncStorage.setItem('user_id', userDoc.id);
        setAppId(userDoc.id);
        if (expoPushToken) await updateDoc(doc(db, 'users', userDoc.id), { expoPushToken });
        setScreen('dashboard');
      } else { Alert.alert('Login Failed', 'Invalid email or password.'); }
    } catch (error) { console.error("Error logging in: ", error); } finally { setIsDataLoading(false); }
  };

  const handleSignup = async () => {
    setIsDataLoading(true);
    try {
      if (!email || !password || !mobileNumber || !username) { Alert.alert('Error', 'All fields required.'); setIsDataLoading(false); return; }
      const existing = await getDocs(query(collection(db, 'users'), where('email', '==', email.toLowerCase())));
      if (!existing.empty) { Alert.alert('Error', 'Email already in use.'); setIsDataLoading(false); return; }
      const newId = generateID();
      await setDoc(doc(db, 'users', newId), {
        username, email: email.toLowerCase(), password, mobileNumber, isUser: accountType === 'user', uniqueId: newId,
        expoPushToken: expoPushToken || '', pairedContacts: [], pairedUsers: [],
      });
      setScreen('login');
      Alert.alert('Success', `Account created! ID is ${newId}.`);
    } catch (error) { console.error("Error signing up: ", error); } finally { setIsDataLoading(false); }
  };

  const handleSendPairingRequest = async () => {
    if (!userPairingId || userPairingId.length !== 6) { Alert.alert('Error', 'Valid 6-digit ID required.'); return; }
    setIsDataLoading(true);
    try {
      const q = query(collection(db, 'users'), where('uniqueId', '==', userPairingId));
      const targetUser = await getDocs(q);
      if (targetUser.empty || targetUser.docs[0].data().isUser) {
        Alert.alert('Error', 'No Emergency Contact found.');
      } else {
        await addDoc(collection(db, 'pairingRequests'), { fromId: appId, fromUsername: username, toId: userPairingId, status: 'pending' });
        Alert.alert('Success', `Request sent to ${userPairingId}.`);
        setUserPairingId('');
      }
    } catch (error) { console.error("Pairing request error:", error); } finally { setIsDataLoading(false); }
  };

  const handleAcceptPairing = async (userIdToPair, userUsername, requestId) => {
    try {
      await updateDoc(doc(db, 'users', appId), { pairedUsers: arrayUnion(userIdToPair) });
      await updateDoc(doc(db, 'users', userIdToPair), { pairedContacts: arrayUnion(appId) });
      await deleteDoc(doc(db, 'pairingRequests', requestId));
      Alert.alert('Success', `Paired with ${userUsername}.`);
    } catch (error) { console.error("Pairing error: ", error); }
  };

  const handleLogout = async () => {
    if (bleDevice) try { await bleDevice.cancelConnection(); } catch (e) {}
    await AsyncStorage.clear();
    setAppId(''); setUsername(''); setEmail(''); setPassword(''); setScreen('login');
    setPairedUsers([]); setIncomingAlerts([]); setBleDevice(null); setBleStatus('Disconnected');
  };

  const autoConnect = async () => {
    const hasPermission = await requestBluetoothPermission();
    if (!hasPermission) return;
    const savedDeviceId = await AsyncStorage.getItem('ble_device_id');
    if (!savedDeviceId) return;
    setBleStatus('Auto-connecting...');
    try {
      const isConnected = await bleManager.isDeviceConnected(savedDeviceId);
      if (isConnected) {
        const devices = await bleManager.devices([savedDeviceId]);
        if (devices.length > 0) return setupConnectionMonitoring(devices[0]);
      }
      const device = await bleManager.connectToDevice(savedDeviceId, { autoConnect: true });
      setupConnectionMonitoring(device);
    } catch (error) {
      setBleStatus('Disconnected');
      await AsyncStorage.removeItem('ble_device_id');
    }
  };

  const scanAndConnect = async () => {
    const hasPermission = await requestBluetoothPermission();
    if (!hasPermission) return;
    setBleStatus('Scanning...');
    bleManager.startDeviceScan(null, null, (error, device) => {
      if (error) { bleManager.stopDeviceScan(); setBleStatus('Error'); return; }
      if (device && device.name === BAND_NAME) {
        bleManager.stopDeviceScan();
        setBleStatus('Connecting...');
        connectToDevice(device);
      }
    });
    setTimeout(() => {
      if (bleStatus === 'Scanning...') {
        bleManager.stopDeviceScan();
        setBleStatus('Disconnected');
      }
    }, 10000);
  };
  
  const connectToDevice = async (device) => {
    try {
      const connectedDevice = await device.connect();
      setupConnectionMonitoring(connectedDevice);
    } catch (error) { setBleStatus('Disconnected'); }
  };

  const setupConnectionMonitoring = async (device) => {
    await AsyncStorage.setItem('ble_device_id', device.id);
    setBleDevice(device);
    setBleStatus('Connected');
    
    device.onDisconnected(() => {
      Alert.alert("Disconnected", "SOS band lost connection.");
      setBleDevice(null);
      setBleStatus('Disconnected');
      AsyncStorage.removeItem('ble_device_id');
    });

    await device.discoverAllServicesAndCharacteristics();
    device.monitorCharacteristicForService(SERVICE_UUID, CHARACTERISTIC_UUID, (error) => {
      if (!error) executeSOS(appId, setIsDataLoading, 'BLE');
    });
    setTimeout(() => setScreen('settings'), 500);
  };

  if (!appIsReady) return <View style={styles.container}><ActivityIndicator size="large" /></View>;

  let content;
  let showNav = false;
  switch (screen) {
    case 'login': content = <LoginScreen {...{email, setEmail, password, setPassword, handleLogin, isDataLoading, setScreen}} />; break;
    case 'signup': content = <SignupScreen {...{username, setUsername, email, setEmail, password, setPassword, mobileNumber, setMobileNumber, accountType, setAccountType, handleSignup, isDataLoading, setScreen}} />; break;
    case 'dashboard': content = <View style={styles.dashboardContainer}><DashboardScreen {...{isUser, username, bleStatus, handleSOS: () => executeSOS(appId, setIsDataLoading, 'APP'), isDataLoading, pairedUsers}} /></View>; showNav = true; break;
    case 'alerts': content = <AlertsScreen {...{isUser, incomingAlerts}} />; showNav = true; break;
    case 'settings': content = <SettingsScreen {...{appId, isUser, bleStatus, setScreen, userPairingId, setUserPairingId, handleSendPairingRequest, isDataLoading, handleLogout}} />; showNav = true; break;
    case 'bleConnect': content = <BleConnectScreen {...{setScreen, bleStatus, scanAndConnect}} />; break;
    default: content = <LoginScreen {...{email, setEmail, password, setPassword, handleLogin, isDataLoading, setScreen}} />; break;
  }

  return (
    <View style={styles.flexOne}>
      <StatusBar style="auto" />
      {content}
      {showNav && <NavigationBar screen={screen} setScreen={setScreen} />}
    </View>
  );
}

export default function Main() {
  return (
    <PaperProvider>
      <AppContent />
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  dashboardContainer: { flex: 1, backgroundColor: '#f5f5f5', paddingBottom: 80 },
});