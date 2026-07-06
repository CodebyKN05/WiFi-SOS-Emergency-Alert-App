import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { TextInput, Button } from 'react-native-paper';

export default function LoginScreen({ email, setEmail, password, setPassword, handleLogin, isDataLoading, setScreen }) {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Welcome Back</Text>
      <TextInput mode="outlined" label="Email" onChangeText={setEmail} value={email} autoCapitalize="none" style={styles.input} />
      <TextInput mode="outlined" label="Password" secureTextEntry onChangeText={setPassword} value={password} style={styles.input} />
      <Button mode="contained" onPress={handleLogin} loading={isDataLoading} style={styles.button}>Login</Button>
      <Button onPress={() => setScreen('signup')}>Don't have an account? Sign up</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  header: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  input: { width: '100%', marginBottom: 15 },
  button: { paddingVertical: 8, marginVertical: 10 },
});