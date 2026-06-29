import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export default function DashboardScreen({ navigation }) {
  const [courses, setCourses] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem('user').then(data => data && setUser(JSON.parse(data)));
    api.get('/courses').then(res => setCourses(res.data)).catch(console.error);
  }, []);

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await AsyncStorage.removeItem('token'); await AsyncStorage.removeItem('user'); navigation.replace('Login'); } }
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View><Text style={styles.welcome}>Welcome,</Text><Text style={styles.userName}>{user?.name || 'Student'}</Text></View>
        <TouchableOpacity onPress={handleLogout}><Text style={styles.logoutText}>Logout</Text></TouchableOpacity>
      </View>
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('History')}><Text style={styles.actionText}>📋 History</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#28a745' }]} onPress={() => courses.length > 0 ? navigation.navigate('Scanner', { courseId: courses[0]._id }) : Alert.alert('No Courses')}><Text style={styles.actionText}>📷 Scan</Text></TouchableOpacity>
      </View>
      <Text style={styles.sectionTitle}>My Courses</Text>
      <FlatList data={courses} renderItem={({ item }) => (
        <TouchableOpacity style={styles.courseCard} onPress={() => navigation.navigate('Scanner', { courseId: item._id })}>
          <Text style={styles.courseCode}>{item.code}</Text>
          <Text style={styles.courseTitle}>{item.title}</Text>
          <TouchableOpacity style={styles.scanButton} onPress={() => navigation.navigate('Scanner', { courseId: item._id })}><Text style={styles.scanButtonText}>📷 Scan QR</Text></TouchableOpacity>
        </TouchableOpacity>
      )} keyExtractor={item => item._id} contentContainerStyle={{ paddingBottom: 20 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  welcome: { fontSize: 14, color: '#666' },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  logoutText: { color: '#dc3545', fontSize: 14 },
  quickActions: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  actionButton: { flex: 1, backgroundColor: '#4a6cf7', borderRadius: 10, padding: 15, alignItems: 'center', marginHorizontal: 5 },
  actionText: { color: 'white', fontSize: 14, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  courseCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  courseCode: { fontSize: 18, fontWeight: 'bold', color: '#4a6cf7' },
  courseTitle: { fontSize: 16, color: '#333', marginTop: 2 },
  scanButton: { backgroundColor: '#28a745', borderRadius: 8, padding: 10, alignItems: 'center', marginTop: 10 },
  scanButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
});
