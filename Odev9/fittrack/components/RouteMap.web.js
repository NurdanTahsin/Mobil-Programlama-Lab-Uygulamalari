import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Typography } from '../constants/theme';

export default function RouteMap({ route, style }) {
  if (!route?.length) return null;

  return (
    <View accessibilityLabel="Kaydedilmiş GPS rota özeti" style={[styles.container, style]}>
      <Text style={styles.title}>Rota kaydedildi</Text>
      <Text style={styles.caption}>
        {route.length} konum noktası · Harita görünümü mobil uygulamada kullanılabilir.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 140,
    padding: 18,
  },
  title: {
    color: Colors.deep,
    fontFamily: Typography.bodyBold,
    fontSize: 14,
  },
  caption: {
    color: Colors.muted,
    fontFamily: Typography.body,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
    textAlign: 'center',
  },
});
