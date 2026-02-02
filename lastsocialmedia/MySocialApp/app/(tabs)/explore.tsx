import React, { useState, useEffect } from 'react';
import { View, FlatList, Image, Dimensions, StyleSheet, Text } from 'react-native';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

const screenWidth = Dimensions.get('window').width;

export default function ExploreScreen() {
  const [allPosts, setAllPosts] = useState<any[]>([]);

  useEffect(() => {
    const fetchExplorePosts = async () => {
      const q = query(collection(db, "posts"), limit(20));
      const querySnapshot = await getDocs(q);
      setAllPosts(querySnapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() ?? {}) })));
    };
    fetchExplorePosts();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explore</Text>
      </View>
      <FlatList
        data={allPosts}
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
  header: { padding: 15, paddingTop: 50, borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  gridImage: { 
    width: screenWidth / 3, 
    height: screenWidth / 3, 
    borderWidth: 1, 
    borderColor: '#fff' 
  },
});