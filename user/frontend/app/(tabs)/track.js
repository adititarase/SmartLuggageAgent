import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  completeAgentSession,
  getAssignmentStatus,
  requestAgent,
} from '../utils/agentAssignmentService';

export default function TrackScreen() {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [assignment, setAssignment] = useState({ assigned: false, queued: false, session: null });
  const pollRef = useRef(null);

  const loadStatus = useCallback(async () => {
    try {
      const data = await getAssignmentStatus();
      setAssignment({
        assigned: Boolean(data.assigned),
        queued: Boolean(data.queued),
        session: data.session || null,
      });
    } catch (error) {
      console.log('Track status load failed:', error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (pollRef.current) clearInterval(pollRef.current);

    if (assignment.queued && !assignment.assigned) {
      pollRef.current = setInterval(() => {
        loadStatus();
      }, 5000);
    }

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [assignment.queued, assignment.assigned, loadStatus]);

  const onRequestAgent = async () => {
    setActionLoading(true);
    try {
      const data = await requestAgent();
      setAssignment({
        assigned: Boolean(data.assigned),
        queued: Boolean(data.queued),
        session: data.session || null,
      });
    } catch (error) {
      Alert.alert('Request Failed', error.message || 'Unable to request agent');
    } finally {
      setActionLoading(false);
    }
  };

  const onCompleteSession = async () => {
    setActionLoading(true);
    try {
      await completeAgentSession();
      setAssignment({ assigned: false, queued: false, session: null });
      Alert.alert('Done', 'Session completed. Agent is available again.');
    } catch (error) {
      Alert.alert('Failed', error.message || 'Unable to complete session');
    } finally {
      setActionLoading(false);
    }
  };

  const hasAssignment = assignment.assigned && assignment.session?.agent;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.content}>
        <Text style={styles.title}>Agent Assignment</Text>
        <Text style={styles.subtitle}>Request support and get connected to an available agent.</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#FF6B00" style={styles.loader} />
        ) : null}

        {!loading && hasAssignment ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Assigned Agent</Text>
            <Text style={styles.agentName}>{assignment.session.agent.name}</Text>
            <Text style={styles.agentMeta}>Agent ID: {assignment.session.agent.agentId}</Text>
            <Text style={styles.agentMeta}>Status: Busy with your session</Text>
            <TouchableOpacity
              style={[styles.button, styles.completeButton, actionLoading && styles.disabled]}
              onPress={onCompleteSession}
              disabled={actionLoading}
            >
              <Text style={styles.buttonText}>{actionLoading ? 'Please wait...' : 'Complete Session'}</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {!loading && assignment.queued && !assignment.assigned ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>You are in Queue</Text>
            <Text style={styles.queueText}>No agent is available right now. We are checking every 5 seconds.</Text>
            <TouchableOpacity
              style={[styles.button, actionLoading && styles.disabled]}
              onPress={loadStatus}
              disabled={actionLoading}
            >
              <Text style={styles.buttonText}>Refresh Status</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {!loading && !assignment.queued && !assignment.assigned ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Need Help?</Text>
            <Text style={styles.queueText}>Tap below to request an available support agent.</Text>
            <TouchableOpacity
              style={[styles.button, actionLoading && styles.disabled]}
              onPress={onRequestAgent}
              disabled={actionLoading}
            >
              <Text style={styles.buttonText}>{actionLoading ? 'Requesting...' : 'Request Agent'}</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  loader: {
    marginTop: 24,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFE3CF',
    padding: 16,
    marginTop: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 10,
  },
  agentName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B00',
    marginBottom: 8,
  },
  agentMeta: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 4,
  },
  queueText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#FF6B00',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  completeButton: {
    backgroundColor: '#0EA05A',
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
