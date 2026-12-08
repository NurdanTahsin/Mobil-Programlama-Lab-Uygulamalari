import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, SplashScreen } from 'expo-router';
import { useFonts, Andika_400Regular, Andika_700Bold } from '@expo-google-fonts/andika';
import { MarckScript_400Regular } from '@expo-google-fonts/marck-script';
import * as Notifications from 'expo-notifications';
import { DemoProvider } from '../context/DemoContext';
import { Colors } from '../constants/theme';

SplashScreen.preventAutoHideAsync();
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Andika_400Regular,
    Andika_700Bold,
    MarckScript_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ alignItems: 'center', backgroundColor: Colors.background, flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  return (
    <DemoProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.background },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontFamily: 'Andika_700Bold' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="activity" options={{ title: 'Aktivite takibi' }} />
        <Stack.Screen name="history" options={{ title: 'Aktivite geçmişi' }} />
        <Stack.Screen name="stats" options={{ title: 'İstatistikler' }} />
        <Stack.Screen name="badges" options={{ title: 'Rozetler' }} />
        <Stack.Screen name="profile" options={{ title: 'Profil' }} />
        <Stack.Screen name="sensors" options={{ title: 'Sensör görünümü' }} />
      </Stack>
    </DemoProvider>
  );
}
