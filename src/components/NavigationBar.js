import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';

export default function NavigationBar({ screen, setScreen }) {
  return (
    <View style={styles.bottomNav}>
      <TouchableOpacity onPress={() => setScreen('dashboard')}>
        <Text style={screen === 'dashboard' ? styles.navTextActive : styles.navText}>Dashboard</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setScreen('alerts')}>
        <Text style={screen === 'alerts' ? styles.navTextActive : styles.navText}>Alerts</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setScreen('settings')}>
        <Text style={screen === 'settings' ? styles.navTextActive : styles.navText}>Settings</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', paddingVertical: 20, borderTopWidth: 1, borderColor: '#ddd', backgroundColor: '#fff', position: 'absolute', bottom: 0 },
  navText: { fontSize: 16, color: 'gray' },
  navTextActive: { fontSize: 16, color: '#6200ee', fontWeight: 'bold' },
});