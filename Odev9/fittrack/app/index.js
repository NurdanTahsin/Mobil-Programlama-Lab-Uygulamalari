import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Colors } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { firebaseReady } from '../services/firebase';

export default function IndexScreen() {
  const { user, loading } = useAuth();
  if (!firebaseReady) return <Redirect href="/setup" />;
  if (loading) {
    return (
      <View style={{ alignItems: 'center', backgroundColor: Colors.background, flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }
  return <Redirect href={user ? '/(tabs)' : '/auth'} />;
}
