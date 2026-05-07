import './global.css';

import { AuthProvider } from '@/context/AuthContext';
import AppNavigator from '@/navigation/AppNavigator';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const bloodDotTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#b91c1c',
    secondary: '#dc2626',
    error: '#b91c1c',
    surface: '#ffffff',
    background: '#ffffff',
    onPrimary: '#ffffff',
  },
};

export default function App() {
  return (
    <GestureHandlerRootView className="flex-1 bg-white">
      <SafeAreaProvider>
        <PaperProvider theme={bloodDotTheme}>
          <AuthProvider>
            <AppNavigator />
          </AuthProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
