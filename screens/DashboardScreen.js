import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Button, StyleSheet, Alert } from 'react-native';
import { database } from '../firebase';
import { ref, onValue, off, remove } from 'firebase/database';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';

const DashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const eventsRef = ref(database, 'events');
    const listener = onValue(eventsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const eventsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setEvents(eventsArray);
      } else {
        setEvents([]);
      }
    });

    return () => off(eventsRef, 'value', listener);
  }, []);

  // Delete event with confirmation
  const handleDelete = (eventId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this event?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await remove(ref(database, `events/${eventId}`));
              // No need to manually update events, onValue listener will handle it
            } catch (error) {
              Alert.alert('Error', 'Failed to delete event.');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Events</Text>
        <View style={styles.buttonGroup}>
          <Button 
            title="Create Event" 
            onPress={() => navigation.navigate('CreateEvent')} 
          />
          <Button 
            title="Favorites" 
            onPress={() => navigation.navigate('Favorites')} 
          />
          <Button 
            title="Logout" 
            onPress={logout} 
            color="red" 
          />
        </View>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View>
            <EventCard 
              event={item} 
              onPress={() => navigation.navigate('EditEvent', { eventId: item.id })}
              isOwner={item.userId === user?.uid}
            />
            {/* Show delete button only if current user owns the event */}
            {item.userId === user?.uid && (
              <Button
                title="Delete"
                color="red"
                onPress={() => handleDelete(item.id)}
              />
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No events found. Create your first event!</Text>
        }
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
  header: {
    marginBottom: 20
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666'
  }
});

export default DashboardScreen;
