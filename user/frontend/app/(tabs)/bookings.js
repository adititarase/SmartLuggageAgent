import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getUserBookings } from '../utils/bookingService';

export default function BookingsScreen() {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getUserBookings();
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (err) {
      setError(err.message || 'Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Bookings</Text>
        <Text style={styles.subtitle}>All your created bookings</Text>
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#FF4B2B" />
        </View>
      ) : null}

      {!loading && error ? (
        <View style={styles.centerState}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadBookings}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {!loading && !error ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {bookings.length > 0 ? bookings.map((booking) => (
            <View key={booking.id} style={styles.card}>
              <View style={styles.rowTop}>
                <View>
                  <Text style={styles.bookingId}>#{booking.id}</Text>
                  <Text style={styles.bookingName}>{booking.username || 'User'}</Text>
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{booking.status || 'pending'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="airplane" size={18} color="#FF4B2B" />
                <Text style={styles.infoText} numberOfLines={2}>
                  {booking.airline_name || 'To Be Updated'} • {booking.flight_number || 'TBD000'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="map-marker" size={18} color="#10B981" />
                <Text style={styles.infoText} numberOfLines={2}>
                  {booking.pickup_address || 'Pickup not set'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <MaterialCommunityIcons name="bag-suitcase" size={18} color="#6366F1" />
                <Text style={styles.infoText} numberOfLines={1}>
                  {booking.bag_count || 1} bag(s) • {booking.bag_weight || '-'} kg
                </Text>
              </View>
            </View>
          )) : (
            <View style={styles.centerState}>
              <Text style={styles.subtitle}>No bookings found yet.</Text>
            </View>
          )}
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookingId: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  bookingName: {
    fontSize: 18,
    color: '#111827',
    fontWeight: '700',
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: '#FFF1E8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF4B2B',
    textTransform: 'capitalize',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  infoText: {
    marginLeft: 10,
    flex: 1,
    color: '#374151',
    fontSize: 13,
    fontWeight: '500',
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  errorText: {
    color: '#DC2626',
    marginBottom: 12,
  },
  retryBtn: {
    backgroundColor: '#FF4B2B',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: {
    color: '#FFF',
    fontWeight: '700',
  },
});
