import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { TextInput, Button, RadioButton } from 'react-native-paper';

export default function SignupScreen({ username, setUsername, email, setEmail, password, setPassword, mobileNumber, setMobileNumber, accountType, setAccountType, handleSignup, isDataLoading, setScreen }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Create Account</Text>
      <TextInput mode="outlined" label="Username" onChangeText={setUsername} value={username} style={styles.input} />
      <TextInput mode="outlined" label="Email" onChangeText={setEmail} value={email} autoCapitalize="none" style={styles.input} />
      <TextInput mode="outlined" label="Password" secureTextEntry onChangeText={setPassword} value={password} style={styles.input} />
      <TextInput mode="outlined" label="Mobile Number" onChangeText={setMobileNumber} value={mobileNumber} keyboardType="phone-pad" style={styles.input} />
      
      <View style={styles.row}>
        <Text style={styles.radioLabel}>Account Type:</Text>
        <RadioButton.Group onValueChange={newValue => setAccountType(newValue)} value={accountType}>
          <View style={styles.radioRow}>
            <RadioButton value="user" />
            <Text>User</Text>
          </View>
          <View style={styles.radioRow}>
            <RadioButton value="contact" />
            <Text>Emergency Contact</Text>
          </View>
        </RadioButton.Group>
      </View>
      
      <Button mode="contained" onPress={handleSignup} loading={isDataLoading} style={styles.button}>Sign Up</Button>
      <Button onPress={() => setScreen('login')}>Already have an account? Login</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  header: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  input: { width: '100%', marginBottom: 15 },
  button: { paddingVertical: 8, marginVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 10, width: '100%' },
  radioLabel: { fontSize: 16, marginRight: 10 },
  radioRow: { flexDirection: 'row', alignItems: 'center', marginRight: 15 },
});