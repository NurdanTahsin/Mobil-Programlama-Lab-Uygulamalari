const STORAGE_AVAILABLE_KEY = '__fittrack_storage_available__';

export function createAsyncStoragePersistence(storage) {
  class AsyncStoragePersistence {
    constructor() {
      this.type = 'LOCAL';
    }

    async _isAvailable() {
      await storage.setItem(STORAGE_AVAILABLE_KEY, '1');
      await storage.removeItem(STORAGE_AVAILABLE_KEY);
      return true;
    }

    _set(key, value) {
      return storage.setItem(key, JSON.stringify(value));
    }

    async _get(key) {
      const value = await storage.getItem(key);
      return value ? JSON.parse(value) : null;
    }

    _remove(key) {
      return storage.removeItem(key);
    }

    // AsyncStorage does not broadcast changes to other app instances.
    _addListener() {}

    _removeListener() {}
  }

  AsyncStoragePersistence.type = 'LOCAL';
  return AsyncStoragePersistence;
}
