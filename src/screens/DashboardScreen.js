import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Button, Card, IconButton, Appbar } from 'react-native-paper';

export default function DashboardScreen({ isUser, username, bleStatus, handleSOS, isDataLoading, pairedUsers }) {
  if (!isUser) {
    return (
      <View style={styles.flexOne}>
        <Appbar.Header style={styles.appbar}>
          <Appbar.Content title="Users Paired With You" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <ScrollView style={styles.scrollContainer}>
          {pairedUsers.length > 0 ? pairedUsers.map((pUser, i) => (
            <View key={i} style={styles.pairedItem}>
              <Text style={styles.pairedUsername}>{pUser.username}</Text>
              <Text>ID: {pUser.uniqueId}</Text>
            </View>
          )) : <Text style={styles.noDataText}>No users paired yet.</Text>}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.mainContent}>
      <View style={styles.topBar}>
        <Card style={styles.usernameCard}>
          <Card.Content>
            <Text style={styles.usernameText}>Welcome, {username}</Text>
          </Card.Content>
        </Card>
        <IconButton icon="bluetooth" size={24} iconColor={bleStatus === 'Connected' ? '#4CDA64' : 'gray'} />
      </View>
      
      <View style={styles.centerContent}>
        <TouchableOpacity style={styles.sosButton} onPress={() => handleSOS('APP')} disabled={isDataLoading}>
          <Text style={styles.sosText}>SOS</Text>
        </TouchableOpacity>
        <Button icon="phone" mode="contained" onPress={() => Linking.openURL('tel:112')} style={styles.callButton}>CALL 112</Button>
      </View>

      <View style={styles.bottomBar}>
        <Text style={styles.pairedContactsTitle}>Paired Contacts</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {pairedUsers.length > 0 ? pairedUsers.map((pUser, i) => (
            <Card key={i} style={styles.contactCard}>
              <Card.Content>
                <Text style={styles.contactName}>{pUser.username}</Text>
                <Text style={styles.contactId}>ID: {pUser.uniqueId}</Text>
              </Card.Content>
            </Card>
          )) : (
            <View style={styles.fullWidthContainer}>
              <Text style={styles.noDataText}>No contacts paired yet.</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  mainContent: { flex: 1, justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, paddingBottom: 10 },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingHorizontal: 15, position: 'absolute', top: 45, zIndex: 1 },
  usernameCard: { flex: 1, marginRight: 10 },
  usernameText: { fontWeight: 'bold' },
  bottomBar: { width: '100%', paddingHorizontal: 10, paddingBottom: 10, height: 120 },
  pairedContactsTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, marginLeft: 10 },
  contactCard: { marginRight: 10, minWidth: 150, borderWidth: 1, borderColor: '#333', borderRadius: 10 },
  contactName: { fontWeight: 'bold' },
  contactId: { fontSize: 12, color: 'gray' },
  fullWidthContainer: { width: '100%', alignItems: 'center' },
  scrollContainer: { padding: 10 },
  sosButton: { backgroundColor: '#FF3B30', width: 200, height: 200, borderRadius: 100, justifyContent: 'center', alignItems: 'center', elevation: 10 },
  sosText: { color: '#fff', fontSize: 50, fontWeight: 'bold' },
  callButton: { marginTop: 30 },
  appbar: { backgroundColor: '#ffffff' },
  appbarTitle: { color: '#000000' },
  pairedItem: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10 },
  pairedUsername: { fontWeight: 'bold' },
  noDataText: { color: 'gray', marginTop: 20, textAlign: 'center' },
});