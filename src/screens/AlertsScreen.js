import React from 'react';
import { StyleSheet, View, Text, ScrollView, Linking } from 'react-native';
import { Appbar, Button } from 'react-native-paper';

export default function AlertsScreen({ isUser, incomingAlerts }) {
  return (
    <View style={styles.flexOne}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.Content title={isUser ? 'Alert History' : 'Alerts Received'} titleStyle={styles.appbarTitle} />
      </Appbar.Header>
      <ScrollView style={styles.scrollContainer}>
        {incomingAlerts.length > 0 ? incomingAlerts.map((alert, index) => (
          <View key={index} style={styles.alertItem}>
            <Text style={styles.alertFrom}>{isUser ? `Sent to contact` : `From: ${alert.fromUsername}`}</Text>
            <Text style={styles.alertTime}>{new Date(alert.timestamp).toLocaleString()}</Text>
            <Button icon="map-marker" mode="contained" onPress={() => Linking.openURL(alert.location)}>View Location</Button>
          </View>
        )) : <Text style={styles.noDataText}>No alerts found.</Text>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  appbar: { backgroundColor: '#ffffff' },
  appbarTitle: { color: '#000000' },
  scrollContainer: { padding: 10 },
  alertItem: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, borderLeftWidth: 5, borderLeftColor: '#FF3B30' },
  alertFrom: { fontWeight: 'bold', fontSize: 16 },
  alertTime: { color: 'gray', marginVertical: 5 },
  noDataText: { color: 'gray', marginTop: 20, textAlign: 'center' },
});