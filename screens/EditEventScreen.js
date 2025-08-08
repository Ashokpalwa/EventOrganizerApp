import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { database } from '../firebase';
import { ref, onValue, off, update } from 'firebase/database';
import { useAuth } from '../context/AuthContext';

const EditEventScreen = ({ route, navigation }) => {
  const { user } = useAuth();
  const { eventId } = route.params;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const eventRef = ref(database, `events/${eventId}`);
    
    const fetchData = onValue(eventRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setTitle(data.title);
        setDescription(data.description);
        setDate(data.date);
        setLocation(data.location);
      }
      setLoading(false);
    });

    return () => off(eventRef, 'value', fetchData);
  }, [eventId]);

  const handleUpdateEvent = async () => {
    if (!title || !description || !date || !location) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      await update(ref(database, `events/${eventId}`), {
        title,
        description,
        date,
        location
      });
      Alert.alert('Success', 'Event updated successfully!');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to update event');
      console.error('Update error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading event details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Edit Event</Text>
      <TextInput
        style={styles.input}
        placeholder="Event Title"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={[styles.input, styles.multilineInput]}
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
      />
      <TextInput
        style={styles.input}
        placeholder="Date (e.g., Aug 15, 2023)"
        value={date}
        onChangeText={setDate}
      />
      <TextInput
        style={styles.input}
        placeholder="Location"
        value={location}
        onChangeText={setLocation}
      />
      <Button 
        title="Update Event" 
        onPress={handleUpdateEvent} 
        disabled={loading} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5'
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    backgroundColor: 'white'
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top'
  }
});

export default EditEventScreen;