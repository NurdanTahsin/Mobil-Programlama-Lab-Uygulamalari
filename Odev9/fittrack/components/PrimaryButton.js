import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Colors, Typography } from '../constants/theme';

export default function PrimaryButton({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
  style,
}) {
  const isSecondary = variant === 'secondary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isSecondary ? styles.secondary : styles.primary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.label, isSecondary && styles.secondaryLabel]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  primary: {
    backgroundColor: Colors.deep,
  },
  secondary: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
  },
  label: {
    color: Colors.surfaceAlt,
    fontFamily: Typography.bodyBold,
    fontSize: 15,
    textAlign: 'center',
  },
  secondaryLabel: {
    color: Colors.deep,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.99 }],
  },
});
