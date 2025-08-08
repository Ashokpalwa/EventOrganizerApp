// MUST BE THE FIRST IMPORT IN YOUR ENTIRE PROJECT
import 'react-native-gesture-handler'; // <-- Keep this as line 1
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider } from './context/AuthContext';
import AuthStack from './navigation/AuthStack';
import AppStack from './navigation/AppStack';
import { useAuth } from './context/AuthContext';
import { useEffect } from 'react';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { user } = useAuth();
  
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="App" component={AppStack} />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  // Add initialization delay if needed
  useEffect(() => {
    // Optional: Add any initialization logic here
  }, []);

  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}