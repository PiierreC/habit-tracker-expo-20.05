import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuthStore } from '../src/store/useAuthStore';

export default function RootLayout() {
  const { token, _hasHydrated } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    // Evita qualquer ação de redirecionamento antes do término da hidratação do AsyncStorage
    // e antes da árvore de rotas (navigationState) estar totalmente montada pelo Expo Router
    if (!_hasHydrated || !navigationState?.key) return;

    const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup';

    const timer = setTimeout(() => {
      if (!token && !inAuthGroup) {
        // Redireciona para o login se não houver token
        router.replace('/login');
      } else if (token && inAuthGroup) {
        // Redireciona para as tabs se houver token e estiver nas rotas de login/signup
        router.replace('/(tabs)');
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [token, segments, _hasHydrated, navigationState?.key]);


  const isReady = _hasHydrated && navigationState?.key;

  return (
    <View style={{ flex: 1 }}>
      {/* Sempre renderiza o Stack no primeiro render para satisfazer o Expo Router */}
      <Stack>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="habit/[id]" options={{ title: 'Detalhes do Hábito' }} />
      </Stack>

      {/* Sobreposição suave de Splash enquanto lê a sessão e monta as rotas, evitando flickers */}
      {!isReady && (
        <View style={styles.splashOverlay}>
          <ActivityIndicator size="large" color="#5C6BC0" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F3F4F9',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
});



