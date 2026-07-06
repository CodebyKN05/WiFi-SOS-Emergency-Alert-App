import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Appbar, Button } from 'react-native-paper';

export default function BleConnectScreen({ setScreen, bleStatus, scanAndConnect }) {
  return (
    <View style={styles.flexOne}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.BackAction onPress={() => setScreen('settings')} />
        <Appbar.Content title="Connect to Bluetooth Band" titleStyle={styles.appbarTitle} />
      </Appbar.Header>
      <View style={styles.container}>
        <Text style={styles.bleStatusText}>Status: {bleStatus}</Text>
        <Button 
          mode="contained" 
          icon="magnify" 
          onPress={scanAndConnect} 
          loading={['Scanning...', 'Connecting...', 'Auto-connecting...'].includes(bleStatus)} 
          disabled={['Scanning...', 'Connecting...', 'Auto-connecting...', 'Connected'].includes(bleStatus)}
        >
          Scan for SOS Band
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  appbar: { backgroundColor: '#ffffff' },
  appbarTitle: { color: '#000000' },
  bleStatusText: { fontSize: 18, marginBottom: 20, textAlign: 'center' },
});