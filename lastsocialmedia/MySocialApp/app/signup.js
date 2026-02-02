import React, { useState } from 'react';
// FIX: Added 'View' to the imports to resolve the Server Error
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ActivityIndicator, 
  Platform 
} from 'react-native';
import { auth } from '../firebaseConfig';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'expo-router';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // 1. Logic for the Green "CREATE ACCOUNT" Button
  const handleSignUp = async () => {
    if (!email || !password) {
      const msg = "Please fill in all fields";
      Platform.OS === 'web' ? alert(msg) : Alert.alert("Error", msg);
      return;
    }

    setLoading(true);
    try {
      // .trim() removes accidental spaces that cause 'invalid-email' errors
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      const successMsg = "Account created successfully!";
      Platform.OS === 'web' ? alert(successMsg) : Alert.alert("Success", successMsg);
      router.replace('/'); 
    } catch (error) {
      // If user exists, this catches 'email-already-in-use'
      Platform.OS === 'web' ? alert(error.message) : Alert.alert("Registration Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. Logic for the Blue "LOGIN" Button
  const handleLogin = async () => {
    if (!email || !password) {
      const msg = "Please enter your email and password";
      Platform.OS === 'web' ? alert(msg) : Alert.alert("Error", msg);
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace('/'); 
    } catch (error) {
      Platform.OS === 'web' ? alert(error.message) : Alert.alert("Login Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.logo}>Social App</Text>
        <Text style={styles.subtitle}>Create an account or login to continue.</Text>

        <TextInput
          placeholder="Email"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          placeholder="Password"
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* BLUE BUTTON: For existing accounts */}
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: '#0095f6' }]} 
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>LOGIN</Text>}
        </TouchableOpacity>

        {/* GREEN BUTTON: For NEW accounts */}
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: '#4CAF50', marginTop: 10 }]} 
          onPress={handleSignUp}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>CREATE ACCOUNT</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fafafa', 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  card: { 
    backgroundColor: '#fff', 
    width: '100%', 
    maxWidth: 400, 
    padding: 30, 
    borderRadius: 8, 
    borderWidth: 1, 
    borderColor: '#dbdbdb', 
    alignItems: 'center' 
  },
  logo: { fontSize: 30, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { color: '#8e8e8e', textAlign: 'center', marginBottom: 20 },
  input: { 
    width: '100%', 
    backgroundColor: '#fafafa', 
    borderWidth: 1, 
    borderColor: '#dbdbdb', 
    borderRadius: 5, 
    padding: 12, 
    marginBottom: 10 
  },
  button: { 
    width: '100%', 
    padding: 14, 
    borderRadius: 5, 
    alignItems: 'center' 
  },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});