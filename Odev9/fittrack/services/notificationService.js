import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

function storageKey(uid) {
  return `fittrack.dailyReminder.${uid}`;
}

export async function scheduleDailyReminder(uid, hour = 20, minute = 0) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily-reminders', {
      name: 'Günlük hareket hatırlatmaları',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 180],
      lightColor: '#7C4D9E',
    });
  }

  const permissions = await Notifications.requestPermissionsAsync();
  if (!permissions.granted) return false;

  const previousIdentifier = await AsyncStorage.getItem(storageKey(uid));
  if (previousIdentifier) {
    await Notifications.cancelScheduledNotificationAsync(previousIdentifier);
  }

  const identifier = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Kendine küçük bir mola ver',
      body: 'Bugün biraz hareket etmek için hâlâ zamanın var. Kendi temponda ilerle!',
      sound: false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      ...(Platform.OS === 'android' ? { channelId: 'daily-reminders' } : {}),
    },
  });
  await AsyncStorage.setItem(storageKey(uid), identifier);
  return true;
}

export async function cancelDailyReminder(uid) {
  const identifier = await AsyncStorage.getItem(storageKey(uid));
  if (identifier) {
    await Notifications.cancelScheduledNotificationAsync(identifier);
    await AsyncStorage.removeItem(storageKey(uid));
  }
}
