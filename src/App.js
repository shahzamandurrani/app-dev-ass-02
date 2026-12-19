/**
 * Lab 02's navigator with the Clock tab already added, first, so the app opens
 * on it. ClockScreen is an empty screen until you build it.
 *
 * index.js registers this under the name in app.json -- rn_lab_workspace --
 * which is the name the portal's emulator asks AppRegistry for. Leave both
 * alone: change one without the other and the app boots to a red "Application
 * rn_lab_workspace has not been registered" screen.
 */
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SessionProvider } from './session/SessionContext';
import ClockScreen from './screens/ClockScreen';
import StopwatchScreen from './screens/StopwatchScreen';
import LapsScreen from './screens/LapsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: '#FF9500',
              tabBarInactiveTintColor: '#8E8E93',
              tabBarStyle: {
                backgroundColor: '#000000',
                borderTopColor: '#2C2C2E',
              },
              // No icon set ships with this lab, so hide the icon slot and
              // let the labels carry the tab bar.
              tabBarIconStyle: { display: 'none' },
              tabBarLabelStyle: { fontSize: 13, marginBottom: 6 },
            }}>
            <Tab.Screen name="Clock" component={ClockScreen} />
            <Tab.Screen name="Stopwatch" component={StopwatchScreen} />
            <Tab.Screen name="Laps" component={LapsScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
