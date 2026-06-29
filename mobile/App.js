import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import ScannerScreen from './screens/ScannerScreen';
import HistoryScreen from './screens/HistoryScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'My Courses' }} />
        <Stack.Screen name="Scanner" component={ScannerScreen} options={{ title: 'Scan QR' }} />
        <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'My Attendance' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
