import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import { Colors, Typography } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

function getAuthErrorMessage(error) {
  const messages = {
    'auth/email-already-in-use': 'Bu e-posta adresiyle zaten bir hesap var. Giriş yapmayı dene.',
    'auth/invalid-email': 'Geçerli bir e-posta adresi yaz.',
    'auth/invalid-credential': 'E-posta veya şifre hatalı.',
    'auth/user-disabled': 'Bu hesap devre dışı bırakılmış.',
    'auth/weak-password': 'Şifre en az 6 karakter olmalıdır.',
    'auth/too-many-requests': 'Çok fazla deneme yapıldı. Bir süre sonra tekrar dene.',
    'auth/network-request-failed': 'İnternet bağlantını kontrol edip tekrar dene.',
    'auth/operation-not-allowed': 'Firebase Console’da Email/Password girişini etkinleştir.',
  };
  return messages[error.code] || error.message || 'İşlem tamamlanamadı. Tekrar deneyin.';
}

export default function AuthScreen() {
  const { signIn, register, resetPassword } = useAuth();
  const [mode, setMode] = useState('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('E-posta ve şifre alanlarını doldur.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Profilde görünecek adını yaz.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'register') await register(email, password, name);
      else await signIn(email, password);
    } catch (reason) {
      setError(getAuthErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  const sendPasswordReset = async () => {
    if (!email.trim()) {
      setError('Şifre sıfırlama bağlantısı için önce e-posta adresini yaz.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await resetPassword(email);
      Alert.alert('E-posta gönderildi', 'Şifre yenileme bağlantısını gelen kutunda kontrol et.');
    } catch (reason) {
      setError(getAuthErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  const isRegister = mode === 'register';
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.brand}>FitTrack</Text>
          <Text style={styles.heading}>{isRegister ? 'Hesabını oluştur' : 'Tekrar hoş geldin'}</Text>
          <Text style={styles.intro}>Kendi temponda ilerle. Hareketlerini güvenle hesabına kaydet.</Text>
          <View style={styles.card}>
            {isRegister ? (
              <FormField
                autoCapitalize="words"
                label="Görünen ad"
                onChangeText={setName}
                placeholder="Adın"
                value={name}
              />
            ) : null}
            <FormField
              autoComplete="email"
              keyboardType="email-address"
              label="E-posta"
              onChangeText={setEmail}
              placeholder="ornek@posta.com"
              textContentType="emailAddress"
              value={email}
            />
            <FormField
              autoComplete={isRegister ? 'new-password' : 'password'}
              label="Şifre"
              onChangeText={setPassword}
              placeholder="En az 6 karakter"
              secureTextEntry
              textContentType={isRegister ? 'newPassword' : 'password'}
              value={password}
            />
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            <PrimaryButton
              disabled={busy}
              onPress={submit}
              title={busy ? 'Lütfen bekle…' : isRegister ? 'Hesap oluştur' : 'Giriş yap'}
            />
            {!isRegister ? (
              <Pressable accessibilityRole="button" disabled={busy} onPress={sendPasswordReset} style={styles.textButton}>
                <Text style={styles.linkText}>Şifremi unuttum</Text>
              </Pressable>
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => {
              setError('');
              setMode(isRegister ? 'signIn' : 'register');
            }}
            style={styles.switchButton}
          >
            <Text style={styles.switchText}>
              {isRegister ? 'Zaten hesabın var mı? ' : 'FitTrack’te yeni misin? '}
              <Text style={styles.linkText}>{isRegister ? 'Giriş yap' : 'Hesap oluştur'}</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 22 },
  brand: { color: Colors.deep, fontFamily: Typography.display, fontSize: 48, textAlign: 'center' },
  heading: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 21, marginTop: 5, textAlign: 'center' },
  intro: { color: Colors.muted, fontFamily: Typography.body, fontSize: 12, lineHeight: 18, marginTop: 7, textAlign: 'center' },
  card: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 21, borderWidth: 1, marginTop: 22, padding: 18 },
  error: { color: Colors.danger, fontFamily: Typography.body, fontSize: 11, lineHeight: 16, marginBottom: 12 },
  textButton: { alignItems: 'center', justifyContent: 'center', minHeight: 44, marginTop: 5 },
  switchButton: { alignItems: 'center', justifyContent: 'center', marginTop: 18, minHeight: 44 },
  switchText: { color: Colors.muted, fontFamily: Typography.body, fontSize: 12, textAlign: 'center' },
  linkText: { color: Colors.deep, fontFamily: Typography.bodyBold, fontSize: 12 },
});
