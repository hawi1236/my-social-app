import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, TextInput, Share, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, updateDoc, increment, arrayUnion } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";

export default function Post({ postId, username, caption, imageUrl, onDelete, isOwner, comments = [] }) {
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likesCount, setLikesCount] = useState(0); 
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false); // Controls visibility of the comment list

  const handleLike = async () => {
    if (disliked) setDisliked(false);
    setLiked(!liked);
    setLikesCount(prev => liked ? prev - 1 : prev + 1);
    
    try {
      const postRef = doc(db, "posts", postId);
      await updateDoc(postRef, { likes: increment(liked ? -1 : 1) });
    } catch (e) { console.error("Error updating likes", e); }
  };

  const handleDislike = () => {
    if (liked) {
      setLiked(false);
      setLikesCount(prev => prev - 1);
    }
    setDisliked(!disliked);
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: `Check out ${username}'s post: ${imageUrl}` });
    } catch (error) {
      Platform.OS === 'web' ? alert("Sharing not supported on this browser") : console.log(error);
    }
  };

  const submitComment = async () => {
    if (!newComment.trim()) return;
    try {
      const postRef = doc(db, "posts", postId);
      await updateDoc(postRef, {
        comments: arrayUnion({
          text: newComment,
          user: auth.currentUser?.email?.split('@')[0] || "User",
          time: new Date().toISOString()
        })
      });
      setNewComment('');
      setShowComments(true); // Automatically show list after posting
      if (Platform.OS === 'web') alert("Comment added!");
    } catch (e) { alert(e.message); }
  };

  return (
    <View style={styles.postContainer}>
      <View style={styles.header}>
        <Text style={styles.usernameText}>{username}</Text>
        {isOwner && (
          <TouchableOpacity onPress={onDelete}>
            <Ionicons name="trash-outline" size={20} color="red" />
          </TouchableOpacity>
        )}
      </View>

      <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />

      <View style={styles.actions}>
        <View style={styles.leftActions}>
          <TouchableOpacity onPress={handleLike} style={styles.actionIcon}>
            <Ionicons name={liked ? "heart" : "heart-outline"} size={26} color={liked ? "#ed4956" : "black"} />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={handleDislike} style={styles.actionIcon}>
            <Ionicons name={disliked ? "thumbs-down" : "thumbs-down-outline"} size={24} color={disliked ? "orange" : "black"} />
          </TouchableOpacity>

          {/* FIX: Clicking this toggles the comment list and shows the count */}
          <TouchableOpacity 
            style={[styles.actionIcon, { flexDirection: 'row', alignItems: 'center' }]} 
            onPress={() => setShowComments(!showComments)}
          >
            <Ionicons name="chatbubble-outline" size={24} color="black" />
            <Text style={styles.countLabel}>{comments.length}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={handleShare} style={styles.actionIcon}>
            <Ionicons name="paper-plane-outline" size={24} color="black" />
          </TouchableOpacity>
        </View>
        <Text style={styles.likesText}>{likesCount} likes</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.captionText}>
          <Text style={{ fontWeight: 'bold' }}>{username} </Text>{caption}
        </Text>
      </View>

      {/* FIX: Only shows comments when showComments is true */}
      {showComments && (
        <View style={styles.commentList}>
          {comments.length > 0 ? (
            comments.map((c, index) => (
              <Text key={index} style={styles.commentItem}>
                <Text style={{ fontWeight: 'bold' }}>{c.user} </Text>{c.text}
              </Text>
            ))
          ) : (
            <Text style={styles.noComments}>No comments yet.</Text>
          )}
        </View>
      )}

      <View style={styles.commentSection}>
        <TextInput 
          placeholder="Add a comment..." 
          style={styles.input}
          value={newComment}
          onChangeText={setNewComment}
        />
        <TouchableOpacity onPress={submitComment}>
          <Text style={styles.postText}>Post</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  postContainer: { backgroundColor: '#fff', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#efefef' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, alignItems: 'center' },
  usernameText: { fontWeight: 'bold', fontSize: 14 },
  image: { width: '100%', aspectRatio: 1 },
  actions: { padding: 12 },
  leftActions: { flexDirection: 'row', marginBottom: 8, alignItems: 'center' },
  actionIcon: { marginRight: 15 },
  countLabel: { marginLeft: 5, fontSize: 14, fontWeight: '600' },
  likesText: { fontWeight: 'bold', fontSize: 14 },
  content: { paddingHorizontal: 12, paddingBottom: 4 },
  captionText: { fontSize: 14, lineHeight: 18 },
  commentList: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#fafafa' },
  commentItem: { fontSize: 13, marginBottom: 4 },
  noComments: { fontSize: 12, color: '#999', fontStyle: 'italic' },
  commentSection: { flexDirection: 'row', padding: 12, borderTopWidth: 0.5, borderTopColor: '#efefef', alignItems: 'center' },
  input: { flex: 1, fontSize: 14 },
  postText: { color: '#0095f6', fontWeight: 'bold', marginLeft: 10 }
});