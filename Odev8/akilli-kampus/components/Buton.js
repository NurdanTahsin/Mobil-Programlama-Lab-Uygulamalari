import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Colors } from '../constants/Colors';

export default function Buton({
  baslik,
  onPress,
  renk = Colors.primary,
  disabled = false,
  style,
  metinStili,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.buton,
        { backgroundColor: renk },
        disabled && styles.devreDisi,
        pressed && !disabled && styles.basilmis,
        style,
      ]}
    >
      <Text style={[styles.yazi, metinStili]}>{baslik}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    alignItems: 'center',
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 50,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  yazi: {
    color: '#FFFDF9',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  devreDisi: {
    opacity: 0.55,
  },
  basilmis: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
});
