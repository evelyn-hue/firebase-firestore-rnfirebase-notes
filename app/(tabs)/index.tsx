import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
} from 'react-native';

import { getApp } from '@react-native-firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
} from '@react-native-firebase/firestore';

const db = getFirestore(getApp());

export default function HomeScreen() {
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<any[]>([]);

  // 🔄 Real-time listener
  useEffect(() => {
    const q = query(
      collection(db, 'notes'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, snapshot => {
      const notesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setNotes(notesData);
    });

    return () => unsubscribe();
  }, []);

  // ➕ Add note
  const addNote = async () => {
    if (!note.trim()) return;

    try {
      await addDoc(collection(db, 'notes'), {
        text: note,
        createdAt: serverTimestamp(),
      });

      setNote('');
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Notes</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter note..."
        value={note}
        onChangeText={setNote}
      />

      <Button title="Add Note" onPress={addNote} />

      <FlatList
        data={notes}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.noteItem}>
            <Text>{item.text}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
  },
  noteItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
});