import test from 'node:test';
import assert from 'node:assert/strict';
import { createAsyncStoragePersistence } from '../utils/firebaseNativePersistence.js';

test('persists Firebase auth data through an AsyncStorage-compatible adapter', async () => {
  const values = new Map();
  const storage = {
    async getItem(key) {
      return values.get(key) ?? null;
    },
    async removeItem(key) {
      values.delete(key);
    },
    async setItem(key, value) {
      values.set(key, value);
    },
  };
  const Persistence = createAsyncStoragePersistence(storage);
  const persistence = new Persistence();
  const user = { uid: 'user-123' };

  assert.equal(Persistence.type, 'LOCAL');
  assert.equal(persistence.type, 'LOCAL');
  assert.equal(await persistence._isAvailable(), true);
  await persistence._set('auth-user', user);
  assert.deepEqual(await persistence._get('auth-user'), user);
  await persistence._remove('auth-user');
  assert.equal(await persistence._get('auth-user'), null);
});
