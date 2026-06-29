import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Vibration, ActivityIndicator } from 'react-native';
import { Camera } from 'expo-camera';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import api from '../services/api';

export default function ScannerScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { status: cameraStatus } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(cameraStatus === 'granted');
      await Location.requestForegroundPermissionsAsync();
    })();
  }, []);

  const handleBarCodeScanned = async ({ data }) => {
    if (scanned || scanning) return;
    setScanned(true);
    setScanning(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      await api.post('/attendance/mark', {
        token: data,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: new Date().toISOString()
      });
      Vibration.vibrate(100);
      Alert.alert('✅ Success', 'Attendance recorded!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (error) {
      Vibration.vibrate([200, 100, 200]);
      Alert.alert('❌ Failed', error.message || 'Unable to mark attendance', [{ text: 'Retry', onPress: () => setScanned(false) }]);
    } finally {
      setScanning(false);
    }
  };

  if (hasPermission === null) return <View style={styles.container}><Text>Requesting permission...</Text></View>;
  if (hasPermission === false) return <View style={styles.container}><Text>No camera access</Text></View>;

  return (
    <View style={styles.container}>
      <Camera ref={cameraRef} style={styles.camera} onBarCodeScanned={scanned ? undefined : handleBarCodeScanned} barCodeScannerSettings={{ barCodeTypes: ['qr'] }}>
        <View style={styles.overlay}>
          <View style={styles.scanFrame} />
          {scanning && <View style={styles.scanningIndicator}><ActivityIndicator color="white" /><Text style={styles.scanningText}>Processing...</Text></View>}
        </View>
      </Camera>
      <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}><Text style={styles.cancelButtonText}>✕</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  camera: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  scanFrame: { width: 250, height: 250, borderWidth: 2, borderColor: '#4a6cf7', borderRadius: 10 },
  scanningIndicator: { flexDirection: 'row', alignItems: 'center', marginTop: 30, gap: 10 },
  scanningText: { color: 'white', fontSize: 14, marginLeft: 10 },
  cancelButton: { position: 'absolute', top: 40, right: 20, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 30, width: 50, height: 50, justifyContent: 'center', alignItems: 'center' },
  cancelButtonText: { color: 'white', fontSize: 24, fontWeight: 'bold' },
});
