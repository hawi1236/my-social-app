import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, FlatList, Dimensions, ActivityIndicator, Platform, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { auth, db } from '../../firebaseConfig';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { signOut, updateProfile } from 'firebase/auth'; 
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const screenWidth = Dimensions.get('window').width;

export default function ProfileScreen() {
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [profilePic, setProfilePic] = useState(auth.currentUser?.photoURL || 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const user = auth.currentUser;

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const q = query(collection(db, "posts"), where("userEmail", "==", user.email));
      const querySnapshot = await getDocs(q);
      setUserPosts(querySnapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() ?? {}) })));
    };
    fetchData();
  }, [user]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1, 
    });

    if (!result.canceled) {
      uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string): Promise<void> => {
    setLoading(true);
    try {
      const storage = getStorage();
      const response = await fetch(uri);
      const blob = await response.blob();
      const uid = user?.uid ?? auth.currentUser?.uid;
      if (!uid) {
        throw new Error('No authenticated user to upload profile image.');
      }
      const fileRef = ref(storage, `profiles/${uid}.jpg`);
      await uploadBytes(fileRef, blob);
      const photoURL = await getDownloadURL(fileRef);
      const currentUser = auth.currentUser ?? user;
      if (!currentUser) {
        throw new Error('No authenticated user to update profile for.');
      }
      await updateProfile(currentUser, { photoURL });
      setProfilePic(photoURL);
    } catch (e) {
      console.error(e);
      const message = e instanceof Error ? e.message : String(e);
      Alert.alert('Upload failed', message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('./login');
    } catch (err) {
      console.warn('Sign out error', err);
    }
  };

  return (
    <View style={styles.container}>
      {/* IMPROVED HEADER: Keeps all buttons but uses less vertical space */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: profilePic }} style={styles.avatar} />
            <TouchableOpacity style={styles.addIcon} onPress={pickImage}>
              <Ionicons name="camera" size={16} color="white" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}><Text style={styles.statNum}>{userPosts.length}</Text><Text style={styles.statLabel}>Posts</Text></View>
            <View style={styles.statItem}><Text style={styles.statNum}>345</Text><Text style={styles.statLabel}>Followers</Text></View>
            <View style={styles.statItem}><Text style={styles.statNum}>123</Text><Text style={styles.statLabel}>Following</Text></View>
          </View>
        </View>

        <Text style={styles.username}>{user?.email?.split('@')[0] || "User"}</Text>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.editButton} onPress={pickImage}>
            <Text style={styles.buttonText}>Change Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* PHOTO GRID: Now clearly visible */}
      <FlatList
        data={userPosts}
        numColumns={3}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Image source={{ uri: item.imageUrl }} style={styles.gridImage} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  avatarContainer: { position: 'relative' },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: '#0095f6' },
  addIcon: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#0095f6', borderRadius: 12, padding: 4, borderWidth: 2, borderColor: '#fff' },
  statsContainer: { flexDirection: 'row', flex: 1, justifyContent: 'space-around', marginLeft: 20 },
  statItem: { alignItems: 'center' },
  statNum: { fontWeight: 'bold', fontSize: 18 },
  statLabel: { fontSize: 12, color: '#666' },
  username: { fontWeight: 'bold', fontSize: 16, marginBottom: 10 },
  buttonRow: { flexDirection: 'row', gap: 10 },
  editButton: { flex: 1, backgroundColor: '#efefef', paddingVertical: 8, borderRadius: 5, alignItems: 'center' },
  logoutButton: { flex: 1, backgroundColor: '#ff4d4d', paddingVertical: 8, borderRadius: 5, alignItems: 'center' },
  buttonText: { fontWeight: '600', color: '#000' },
  logoutText: { color: 'white', fontWeight: '600' },
  gridImage: { width: screenWidth / 3, height: screenWidth / 3, borderWidth: 1, borderColor: '#fff' }
});