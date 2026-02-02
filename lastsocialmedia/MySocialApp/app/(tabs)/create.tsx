import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, Alert, ActivityIndicator } from 'react-native';
import { db, auth } from '../../firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'expo-router';

export default function CreatePost() {
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handlePost = async () => {
    // 1. Validation check
    if (!imageUrl || !caption) {
      const msg = "Please fill in both fields";
      Platform.OS === 'web' ? alert(msg) : Alert.alert("Error", msg);
      return;
    }

    setLoading(true);

    try {
      // 2. Save to Firestore
      await addDoc(collection(db, "posts"), {
        username: auth.currentUser?.email?.split('@')[0] || "User",
        userEmail: auth.currentUser?.email || "anonymous",
        imageUrl: imageUrl,
        caption: caption,
        createdAt: serverTimestamp(),
      });
      
      // 3. Success Feedback
      const successMsg = "Post shared!";
      Platform.OS === 'web' ? alert(successMsg) : Alert.alert("Success", successMsg);
      
      // 4. Redirect to Home Feed
      router.replace('/'); 
    } catch (e) {
      // 5. Catch Permission errors
      const errorMsg = e instanceof Error ? e.message : String(e);
      Platform.OS === 'web' ? alert(errorMsg) : Alert.alert("Error", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.header}>Create New Post</Text>

        <TextInput 
          placeholder="Paste Image URL here..." 
          style={styles.input} 
          value={imageUrl}
          onChangeText={setImageUrl}
        />

        <TextInput 
          placeholder="Write a caption..." 
          style={[styles.input, { height: 80 }]} 
          multiline
          value={caption}
          onChangeText={setCaption}
        />

        <TouchableOpacity 
          style={[styles.button, loading && { backgroundColor: '#ccc' }]} 
          onPress={handlePost}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Share to Feed</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#fafafa', padding: 20, alignItems: 'center' },
  card: { backgroundColor: '#fff', width: '100%', maxWidth: 500, padding: 25, borderRadius: 12, borderWidth: 1, borderColor: '#dbdbdb', marginTop: 20 },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#262626' },
  input: { borderBottomWidth: 1, borderColor: '#dbdbdb', padding: 12, marginBottom: 25, width: '100%', fontSize: 16 },
  button: { backgroundColor: '#0095f6', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});