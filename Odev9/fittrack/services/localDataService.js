import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'fittrack-demo-data-v1';
const listeners = new Set();
let data;
let initialization;
let writeQueue = Promise.resolve();

function daysAgo(days, hour, minute) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function createSampleData() {
  return {
    profile: {
      uid: 'local-demo-user',
      email: 'demo@fittrack.local',
      displayName: 'FitTrack üyesi',
      dailyStepGoal: 8000,
      notificationPreferences: { dailyReminder: false },
    },
    activities: [
      {
        id: 'sample-today-walk',
        activityType: 'walking',
        startedAt: daysAgo(0, 8, 20),
        durationSeconds: 1860,
        steps: 3240,
        distanceKm: 2.4,
        route: [],
      },
      {
        id: 'sample-yesterday-run',
        activityType: 'running',
        startedAt: daysAgo(1, 18, 10),
        durationSeconds: 2280,
        steps: 5120,
        distanceKm: 3.8,
        route: [],
      },
      {
        id: 'sample-two-days-walk',
        activityType: 'walking',
        startedAt: daysAgo(2, 9, 0),
        durationSeconds: 2700,
        steps: 4360,
        distanceKm: 3.1,
        route: [],
      },
      {
        id: 'sample-four-days-cycle',
        activityType: 'cycling',
        startedAt: daysAgo(4, 17, 35),
        durationSeconds: 3120,
        steps: 0,
        distanceKm: 7.2,
        route: [],
      },
    ],
    badges: [],
  };
}

async function ensureInitialized() {
  if (!initialization) {
    initialization = (async () => {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      data = saved ? JSON.parse(saved) : createSampleData();
      if (!saved) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    })().catch((error) => {
      initialization = null;
      throw error;
    });
  }
  await initialization;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(onChange, onError) {
  let active = true;
  const notify = () => {
    if (active && data) onChange();
  };
  listeners.add(notify);
  ensureInitialized()
    .then(notify)
    .catch((error) => {
      if (active) onError(error);
    });
  return () => {
    active = false;
    listeners.delete(notify);
  };
}

async function updateData(updater) {
  await ensureInitialized();
  const operation = writeQueue.then(async () => {
    const updated = updater(clone(data));
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    data = updated;
    notifyListeners();
  });
  writeQueue = operation.catch(() => undefined);
  await operation;
}

export function watchUserProfile(_uid, onChange, onError) {
  return subscribe(() => onChange(clone(data.profile)), onError);
}

export function watchUserActivities(_uid, onChange, onError) {
  return subscribe(
    () =>
      onChange(
        clone(data.activities).sort(
          (left, right) => new Date(right.startedAt) - new Date(left.startedAt)
        )
      ),
    onError
  );
}

export async function updateUserProfile(_uid, changes) {
  const allowedFields = ['displayName', 'dailyStepGoal', 'notificationPreferences'];
  const safeChanges = Object.fromEntries(
    Object.entries(changes).filter(([field]) => allowedFields.includes(field))
  );
  if (Object.keys(safeChanges).length === 0) {
    throw new Error('Güncellenecek bir profil alanı bulunamadı.');
  }
  await updateData((current) => ({
    ...current,
    profile: { ...current.profile, ...safeChanges },
  }));
}

export async function addActivity(_uid, activity) {
  const id = `activity-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  await updateData((current) => ({
    ...current,
    activities: [{ ...activity, id }, ...current.activities],
  }));
  return { id };
}

export async function updateActivity(_uid, activityId, changes) {
  const allowedFields = ['steps', 'distanceKm'];
  const safeChanges = Object.fromEntries(
    Object.entries(changes).filter(([field]) => allowedFields.includes(field))
  );
  if (Object.keys(safeChanges).length === 0) {
    throw new Error('Güncellenecek bir aktivite alanı bulunamadı.');
  }
  await updateData((current) => ({
    ...current,
    activities: current.activities.map((activity) =>
      activity.id === activityId ? { ...activity, ...safeChanges } : activity
    ),
  }));
}

export async function deleteActivity(_uid, activityId) {
  await updateData((current) => ({
    ...current,
    activities: current.activities.filter((activity) => activity.id !== activityId),
  }));
}

export async function awardBadges(badgeIds) {
  await updateData((current) => ({
    ...current,
    badges: [...new Set([...current.badges, ...badgeIds])],
  }));
  return clone(data.badges);
}

export async function getAwardedBadgeIds() {
  await ensureInitialized();
  return clone(data.badges);
}

export async function resetDemoData() {
  await updateData(() => createSampleData());
}
