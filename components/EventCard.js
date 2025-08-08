import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { database } from '../firebase';
import { ref, update } from 'firebase/database';
import { useAuth } from '../context/AuthContext';

const EventCard = ({ event, onPress, isOwner, isFavorite }) => {
  const { user } = useAuth();

  const handleFavorite = async () => {
    if (!user) return;
    
    try {
      const updates = {};
      updates[`userFavorites/${user.uid}/${event.id}`] = isFavorite ? null : true;
      updates[`events/${event.id}/favorites/${user.uid}`] = isFavorite ? null : true;
      
      await update(ref(database), updates);
    } catch (error) {
      Alert.alert('Error', 'Failed to update favorites');
      console.error('Favorite error:', error);
    }
  };

  return (
    <TouchableOpacity onPress={onPress} style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{event.title}</Text>
        <Icon 
          name={isFavorite ? "favorite" : "favorite-border"} 
          size={24} 
          color={isFavorite ? "red" : "#333"} 
          onPress={handleFavorite} 
        />
      </View>
      <Text style={styles.description}>{event.description}</Text>
      <View style={styles.details}>
        <Text style={styles.detailText}>
          <Icon name="event" size={16} /> {event.date}
        </Text>
        <Text style={styles.detailText}>
          <Icon name="location-on" size={16} /> {event.location}
        </Text>
      </View>
      {isOwner && (
        <Text style={styles.ownerBadge}>Your Event</Text>
      )}
      <Text style={styles.creator}>By: {event.userName}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1
  },
  description: {
    color: '#666',
    marginBottom: 12
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  detailText: {
    color: '#444'
  },
  ownerBadge: {
    marginTop: 8,
    color: '#2196F3',
    fontWeight: 'bold',
    fontSize: 12
  },
  creator: {
    fontStyle: 'italic',
    color: '#888',
    marginTop: 5,
    fontSize: 12
  }
});

export default EventCard;