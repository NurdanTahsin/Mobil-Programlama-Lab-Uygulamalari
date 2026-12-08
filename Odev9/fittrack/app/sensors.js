import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { Colors, Typography } from '../constants/theme';

function SensorChart({ title, values, scale, unit }) {
  return (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      {['x', 'y', 'z'].map((axis) => {
        const value = values[axis] || 0;
        const width = `${Math.min(100, (Math.abs(value) / scale) * 100)}%`;
        return (
          <View key={axis} style={styles.axisRow}>
            <Text style={styles.axisLabel}>{axis.toUpperCase()}</Text>
            <View
              accessibilityLabel={`${title} ${axis.toUpperCase()} ekseni: ${value.toFixed(2)} ${unit}`}
              accessibilityRole="progressbar"
              style={styles.track}
            >
              <View style={[styles.fill, { width }]} />
            </View>
            <Text style={styles.axisValue}>{value.toFixed(2)}</Text>
          </View>
        );
      })}
      <Text style={styles.unit}>Ölçü birimi: {unit}</Text>
    </View>
  );
}

export default function SensorsScreen() {
  const [acceleration, setAcceleration] = useState({ x: 0, y: 0, z: 0 });
  const [rotation, setRotation] = useState({ x: 0, y: 0, z: 0 });
  const [availability, setAvailability] = useState({ accelerometer: null, gyroscope: null });
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let accelerometerSubscription;
    let gyroscopeSubscription;

    Promise.all([Accelerometer.isAvailableAsync(), Gyroscope.isAvailableAsync()])
      .then(([accelerometerAvailable, gyroscopeAvailable]) => {
        if (!active) return;
        setAvailability({
          accelerometer: accelerometerAvailable,
          gyroscope: gyroscopeAvailable,
        });
        if (accelerometerAvailable) {
          Accelerometer.setUpdateInterval(250);
          accelerometerSubscription = Accelerometer.addListener(setAcceleration);
        }
        if (gyroscopeAvailable) {
          Gyroscope.setUpdateInterval(250);
          gyroscopeSubscription = Gyroscope.addListener(setRotation);
        }
      })
      .catch((reason) => {
        if (active) setError(reason.message || 'Sensör verileri okunamadı.');
      });

    return () => {
      active = false;
      accelerometerSubscription?.remove();
      gyroscopeSubscription?.remove();
    };
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>CİHAZININ HAREKETİ</Text>
        <Text style={styles.heading}>Sensör görünümü</Text>
        <Text style={styles.intro}>
          Telefonu yavaşça hareket ettirerek üç eksendeki anlık değerleri gözlemle.
        </Text>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {availability.accelerometer === false && (
          <Text style={styles.notice}>Bu cihazda ivmeölçer kullanılamıyor.</Text>
        )}
        {availability.gyroscope === false && (
          <Text style={styles.notice}>Bu cihazda jiroskop kullanılamıyor.</Text>
        )}
        <SensorChart title="İvmeölçer" values={acceleration} scale={2} unit="g" />
        <SensorChart title="Jiroskop" values={rotation} scale={3} unit="rad/s" />
        <Text style={styles.note}>
          Bu değerler bilgilendirme amaçlıdır ve sağlık ölçümü yerine geçmez.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  container: { gap: 12, padding: 18, paddingBottom: 30 },
  eyebrow: { color: Colors.primary, fontFamily: Typography.bodyBold, fontSize: 10, letterSpacing: 1 },
  heading: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 22, marginTop: 2 },
  intro: { color: Colors.muted, fontFamily: Typography.body, fontSize: 11, lineHeight: 17 },
  chartCard: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 18, borderWidth: 1, gap: 12, padding: 15 },
  chartTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 15 },
  axisRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  axisLabel: { color: Colors.muted, fontFamily: Typography.bodyBold, fontSize: 10, width: 15 },
  track: { backgroundColor: Colors.surface, borderRadius: 6, flex: 1, height: 12, overflow: 'hidden' },
  fill: { backgroundColor: Colors.primary, borderRadius: 6, height: '100%' },
  axisValue: { color: Colors.deep, fontFamily: Typography.bodyBold, fontSize: 10, textAlign: 'right', width: 44 },
  unit: { color: Colors.muted, fontFamily: Typography.body, fontSize: 9, marginTop: -4 },
  note: { color: Colors.muted, fontFamily: Typography.body, fontSize: 10, lineHeight: 15, textAlign: 'center' },
  notice: { backgroundColor: Colors.peach, borderRadius: 12, color: Colors.deep, fontFamily: Typography.body, fontSize: 11, padding: 11 },
  error: { color: Colors.danger, fontFamily: Typography.body, fontSize: 11 },
});
