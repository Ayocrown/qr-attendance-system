import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import api from '../services/api';

export default function HistoryScreen() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/my').then(res => setRecords(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <View style={styles.centerContainer}><ActivityIndicator size="large" color="#4a6cf7" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.headerTitle}>📋 Attendance History</Text><Text style={styles.headerSubtitle}>{records.length} records</Text></View>
      {records.length === 0 ? <View style={styles.emptyContainer}><Text style={styles.emptyText}>No records found</Text></View> :
        <FlatList data={records} renderItem={({ item }) => (
          <View style={styles.recordCard}>
            <View style={styles.recordHeader}><Text style={styles.courseCode}>{item.course}</Text></View>
            <Text style={styles.courseTitle}>{item.courseTitle}</Text>
            <Text style={styles.recordDate}>{new Date(item.date).toLocaleString()}</Text>
          </View>
        )} keyExtractor={item => item.id} contentContainerStyle={{ padding: 16 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f4f6f9' },
  header: { backgroundColor: 'white', padding: 20, paddingTop: 30, borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  headerSubtitle: { fontSize: 14, color: '#888', marginTop: 4 },
  recordCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  recordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  courseCode: { fontSize: 18, fontWeight: 'bold', color: '#4a6cf7' },
  courseTitle: { fontSize: 14, color: '#333' },
  recordDate: { fontSize: 12, color: '#888', marginTop: 4 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#888', fontSize: 16 },
});
