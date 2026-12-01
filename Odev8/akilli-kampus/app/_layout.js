import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '../constants/Colors';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '800' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Akıllı Kampüs', headerShown: false }} />
      <Stack.Screen name="yeni-bildirim" options={{ title: 'Yeni Bildirim' }} />
      <Stack.Screen name="bildirimler" options={{ title: 'Bildirimlerim' }} />
      <Stack.Screen name="bildirim/[id]" options={{ title: 'Bildirim Detayı' }} />
      <Stack.Screen name="kampus-haritasi" options={{ title: 'Kampüs Haritası' }} />
      <Stack.Screen name="istatistik" options={{ title: 'Kampüs Özeti' }} />
    </Stack>
  );
}
