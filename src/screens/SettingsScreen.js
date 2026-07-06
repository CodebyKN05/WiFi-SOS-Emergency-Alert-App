import React from 'react';
import { StyleSheet, View, Text, ScrollView, Alert } from 'react-native';
import { Appbar, Button, TextInput } from 'react-native-paper';

export default function SettingsScreen({ appId, isUser, bleStatus, setScreen, userPairingId, setUserPairingId, handleSendPairingRequest, isDataLoading, handleLogout }) {
  return (
    <View style={styles.flexOne}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.Content title="Settings" titleStyle={styles.appbarTitle} />
      </Appbar.Header>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.settingCard}>
          <Text style={styles.infoLabel}>Your Unique ID:</Text>
          <Text style={styles.infoValue}>{appId}</Text>
        </View>
        {isUser && (
          <>
            <View style={styles.settingCard}>
              <Text style={styles.infoLabel}>SOS Band Setup (Wi-Fi)</Text>
              <Text style={styles.instructions}>For the Wi-Fi hardware button, configure your band with your phone's Wi-Fi hotspot and your Unique ID.</Text>
              <Button mode="outlined" onPress={() => Alert.alert("Hotspot Info", "Your band needs your phone's hotspot name (SSID) and password.")}>Show Instructions</Button>
            </View>
            <View style={styles.settingCard}>
              <Text style={styles.infoLabel}>SOS Band Setup (Bluetooth)</Text>
              <Button mode="contained" icon="bluetooth" onPress={() => setScreen('bleConnect')} style={{ backgroundColor: bleStatus === 'Connected' ? '#4CDA64' : '#6200ee' }}>
                {bleStatus === 'Connected' ? 'Connected to Band' : 'Connect to Bluetooth Band'}
              </Button>
            </View>
            <View style={styles.pairingContainer}>
              <TextInput mode="outlined" label="Enter 6-digit Contact ID" onChangeText={setUserPairingId} value={userPairingId} keyboardType="numeric" maxLength={6} style={styles.input} />
              <Button mode="contained" onPress={handleSendPairingRequest} loading={isDataLoading} style={styles.button}>Send Pairing Request</Button>
            </View>
          </>
        )}
        <Button mode="contained" onPress={handleLogout} buttonColor={styles.logoutButton.backgroundColor} style={styles.button}>Logout</Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  appbar: { backgroundColor: '#ffffff' },
  appbarTitle: { color: '#000000' },
  scrollContainer: { padding: 10 },
  settingCard: { width: '90%', backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 20, alignSelf: 'center' },
  infoLabel: { color: 'gray' },
  infoValue: { fontSize: 18, fontWeight: 'bold', color: '#6200ee' },
  instructions: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 15, lineHeight: 20 },
  pairingContainer: { width: '90%', alignItems: 'center', alignSelf: 'center' },
  input: { width: '100%', marginBottom: 15 },
  button: { paddingVertical: 8, marginVertical: 10, width: '100%' },
  logoutButton: { backgroundColor: '#B00020' },
});