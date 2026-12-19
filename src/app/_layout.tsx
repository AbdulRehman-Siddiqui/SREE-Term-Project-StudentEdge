import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingState, ToastProvider } from '../components';
import { AuthProvider, useAuth } from '../features/auth/AuthProvider';
import { colors } from '../theme';

function RootNavigator() {
  const { state } = useAuth();
  if (state.status === 'loading') return <LoadingState message="Signing you in…" />;
  const signedIn = state.status === 'signedIn';
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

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
          <AuthProvider>
            <RootNavigator />
          </AuthProvider>
        </ToastProvider>
      )}
    </SafeAreaProvider>
  );
}
