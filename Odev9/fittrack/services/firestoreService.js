import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';

function userDocument(uid) {
  return doc(db, 'users', uid);
}

function activitiesCollection(uid) {
  return collection(userDocument(uid), 'activities');
}

function assertUid(uid) {
  if (!uid) throw new Error('Oturum açmış bir kullanıcı gerekli.');
}

export function watchUserProfile(uid, onChange, onError) {
  assertUid(uid);
  return onSnapshot(userDocument(uid), (snapshot) => {
    onChange(snapshot.exists() ? snapshot.data() : null);
  }, onError);
}

export function watchUserActivities(uid, onChange, onError) {
  assertUid(uid);
  const activitiesQuery = query(activitiesCollection(uid), orderBy('startedAt', 'desc'));
  return onSnapshot(
    activitiesQuery,
    (snapshot) => onChange(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
    onError
  );
}

export async function updateUserProfile(uid, changes) {
  assertUid(uid);
  const allowedFields = ['displayName', 'dailyStepGoal', 'notificationPreferences'];
  const safeChanges = Object.fromEntries(
    Object.entries(changes).filter(([field]) => allowedFields.includes(field))
  );
  if (!Object.keys(safeChanges).length) {
    throw new Error('Güncellenecek bir profil alanı bulunamadı.');
  }
  await setDoc(userDocument(uid), { ...safeChanges, updatedAt: serverTimestamp() }, { merge: true });
}

export async function addActivity(uid, activity) {
  assertUid(uid);
  const result = await addDoc(activitiesCollection(uid), {
    ...activity,
    createdAt: serverTimestamp(),
  });
  return { id: result.id };
}

export async function updateActivity(uid, activityId, changes) {
  assertUid(uid);
  const allowedFields = ['steps', 'distanceKm'];
  const safeChanges = Object.fromEntries(
    Object.entries(changes).filter(([field]) => allowedFields.includes(field))
  );
  if (!Object.keys(safeChanges).length) {
    throw new Error('Güncellenecek bir aktivite alanı bulunamadı.');
  }
  await updateDoc(doc(activitiesCollection(uid), activityId), safeChanges);
}

export async function deleteActivity(uid, activityId) {
  assertUid(uid);
  await deleteDoc(doc(activitiesCollection(uid), activityId));
}

export async function awardBadges(uid, badgeIds) {
  assertUid(uid);
  if (!badgeIds.length) return getAwardedBadgeIds(uid);
  await updateDoc(userDocument(uid), { badges: arrayUnion(...badgeIds) });
  return getAwardedBadgeIds(uid);
}

export async function getAwardedBadgeIds(uid) {
  assertUid(uid);
  const snapshot = await getDoc(userDocument(uid));
  return snapshot.exists() ? snapshot.data().badges || [] : [];
}
