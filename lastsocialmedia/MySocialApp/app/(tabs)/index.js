import { useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, Text, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc } from "firebase/firestore";
import { db, auth } from "../../firebaseConfig";
import Post from "../../components/Post";
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function HomeFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const fetchPosts = () => {
    // This listens to your Firestore "posts" collection in real-time
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    
    return onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPosts(postsData);
      setLoading(false);
      setRefreshing(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoading(false);
      setRefreshing(false);
    });
  };

  useEffect(() => {
    const unsubscribe = fetchPosts();
    return () => unsubscribe();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const handleDelete = async (postId) => {
    try {
      await deleteDoc(doc(db, "posts", postId));
    } catch (error) {
      alert("Could not delete post: " + error.message);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#0095f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>SocialFeed</Text>
        <TouchableOpacity onPress={() => router.push('/create')}>
          <Ionicons name="add-circle-outline" size={30} color="#0095f6" />
        </TouchableOpacity>
      </View>

      {posts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="images-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No posts yet. Be the first to share something!</Text>
        </View>
      ) : (
        <FlatList 
          data={posts}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <Post 
              postId={item.id} 
              username={item.username || "Anonymous"} 
              caption={item.caption} 
              imageUrl={item.imageUrl}
              onDelete={() => handleDelete(item.id)}
              isOwner={auth.currentUser?.email === item.userEmail} 
              // --- FIX: Pass comments and likes from the Firestore document ---
              comments={item.comments || []} 
              likesCount={item.likes || 0}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignSelf: 'center', width: '100%', maxWidth: 600 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#efefef' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#262626' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#8e8e8e', fontSize: 16, marginTop: 10 }
});