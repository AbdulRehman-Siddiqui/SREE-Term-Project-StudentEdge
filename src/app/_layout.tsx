import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingState, ToastProvider } from '../components';
import { colors } from '../theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {/* If fonts fail to load we still render with the system font rather than blocking the app. */}
      {!fontsLoaded && !fontError ? (
        <LoadingState message="Starting Student-Edge…" />
      ) : (
        <ToastProvider>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
        </ToastProvider>
      )}
    </SafeAreaProvider>
  );
}
