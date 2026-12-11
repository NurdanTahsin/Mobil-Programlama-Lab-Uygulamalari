const REQUIRED_KEYS = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

export function getFirebaseConfig(values) {
  const config = Object.fromEntries(
    REQUIRED_KEYS.map((key) => [key, values[key]?.trim() || ''])
  );

  if (REQUIRED_KEYS.some((key) => !config[key])) return null;
  return config;
}
