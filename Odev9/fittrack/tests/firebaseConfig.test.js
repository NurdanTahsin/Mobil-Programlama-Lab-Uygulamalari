import test from 'node:test';
import assert from 'node:assert/strict';
import { getFirebaseConfig } from '../utils/firebaseConfig.js';

const completeConfig = {
  apiKey: 'key',
  authDomain: 'fittrack.example',
  projectId: 'fittrack',
  storageBucket: 'fittrack.example',
  messagingSenderId: '123',
  appId: '1:123:web:abc',
};

test('requires every Firebase client configuration value', () => {
  assert.equal(getFirebaseConfig({ ...completeConfig, appId: '' }), null);
});

test('trims and returns a complete Firebase configuration', () => {
  assert.deepEqual(
    getFirebaseConfig({ ...completeConfig, projectId: ' fittrack ' }),
    completeConfig
  );
});
