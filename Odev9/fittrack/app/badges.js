import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BADGES } from '../constants/badges';
import { Colors, Typography } from '../constants/theme';
import { useDemoUser } from '../context/DemoContext';
import useFitTrack from '../hooks/useFitTrack';
import { awardEligibleBadges } from '../services/badgeService';

export default function BadgesScreen() {
  const { user } = useDemoUser();
  const { activities, loading, error } = useFitTrack();
  const [unlocked, setUnlocked] = useState([]);
  const [badgeError, setBadgeError] = useState('');

  useEffect(() => {
    if (loading || error) return undefined;
    let active = true;
    awardEligibleBadges(user.uid, activities)
      .then((ids) => {
        if (active) setUnlocked(ids);
      })
      .catch((reason) => {
        if (active) setBadgeError(reason.message || 'Rozetler yüklenemedi.');
      });
    return () => {
      active = false;
    };
  }, [activities, error, loading, user.uid]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>KÜÇÜK BAŞARILAR, GÜZEL ALIŞKANLIKLAR</Text>
        <Text style={styles.heading}>Rozet koleksiyonun</Text>
        <Text style={styles.intro}>Rozetler tamamladığın aktivitelere göre hesabına eklenir.</Text>
        {error || badgeError ? (
          <Text accessibilityRole="alert" style={styles.error}>{error || badgeError}</Text>
        ) : null}
        {BADGES.map((badge) => {
          const earned = unlocked.includes(badge.id);
          return (
            <View key={badge.id} style={[styles.card, earned && { backgroundColor: badge.surface, borderColor: badge.color }]}>
              <View style={[styles.icon, earned && { backgroundColor: Colors.surfaceAlt }]}>
                <Text style={[styles.iconText, earned && { color: badge.color }]}>{badge.icon}</Text>
              </View>
              <View style={styles.details}>
                <Text style={styles.title}>{badge.title}</Text>
                <Text style={styles.description}>{badge.description}</Text>
              </View>
              <Text style={[styles.state, earned && { color: badge.color }]}>
                {loading ? '…' : earned ? 'Kazandın' : 'Kilitli'}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  container: { gap: 11, padding: 18, paddingBottom: 30 },
  eyebrow: { color: Colors.primary, fontFamily: Typography.bodyBold, fontSize: 9, letterSpacing: 0.8 },
  heading: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 22, marginTop: 2 },
  intro: { color: Colors.muted, fontFamily: Typography.body, fontSize: 11, lineHeight: 17, marginBottom: 4 },
  card: { alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 17, borderWidth: 1, flexDirection: 'row', minHeight: 78, padding: 12 },
  icon: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 15, height: 45, justifyContent: 'center', width: 45 },
  earnedIcon: { backgroundColor: Colors.surfaceAlt },
  iconText: { color: Colors.muted, fontSize: 23 },
  details: { flex: 1, marginHorizontal: 10 },
  title: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 13 },
  description: { color: Colors.muted, fontFamily: Typography.body, fontSize: 10, lineHeight: 15, marginTop: 3 },
  state: { color: Colors.muted, fontFamily: Typography.bodyBold, fontSize: 9 },
  error: { color: Colors.danger, fontFamily: Typography.body, fontSize: 11 },
});
