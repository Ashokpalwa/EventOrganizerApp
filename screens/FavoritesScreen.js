import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { database } from '../firebase';
import { ref, onValue, off, remove } from 'firebase/database';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';

const FavoritesScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const favoritesRef = ref(database, `userFavorites/${user.uid}`);
    
    const fetchData = onValue(favoritesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const favoriteIds = Object.keys(data);
        
        const eventsPromises = favoriteIds.map(eventId => {
          return new Promise((resolve) => {
            const eventRef = ref(database, `events/${eventId}`);
            onValue(eventRef, (eventSnapshot) => {
              const eventData = eventSnapshot.val();
              if (eventData) {
                resolve({ id: eventId, ...eventData });
              } else {
                resolve(null);
              }
            }, { onlyOnce: true });
          });
        });

        Promise.all(eventsPromises).then(events => {
          setFavorites(events.filter(event => event !== null));
          setLoading(false);
        });
      } else {
        setFavorites([]);
        setLoading(false);
      }
    });

    return () => off(favoritesRef, 'value', fetchData);
  }, [user]);

  const handleRemoveFavorite = (eventId) => {
    Alert.alert(
      'Remove Favorite',
      'Are you sure you want to remove this event from favorites?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const favoriteRef = ref(database, `userFavorites/${user.uid}/${eventId}`);
            remove(favoriteRef)
              .catch(error => {
                Alert.alert('Error', 'Failed to remove favorite');
                console.error('Remove favorite error:', error);
              });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Favorite Events</Text>
      
      {loading ? (
        <Text>Loading favorites...</Text>
      ) : favorites.length === 0 ? (
        <Text style={styles.emptyText}>No favorite events yet. Add some from the dashboard!</Text>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <EventCard
              event={item}
              onPress={() => navigation.navigate('EditEvent', { eventId: item.id })}
              onFavorite={() => handleRemoveFavorite(item.id)}
              isFavorite={true}
            />
          )}
        />
      )}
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
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666'
  }
});

export default FavoritesScreen;