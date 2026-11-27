import { readStorage, writeStorage } from "../utils/storage";

/**
 * Local persistence for the frontend's demo-only job and dashboard data.
 * Authentication uses the backend HTTP API instead.
 */
export const apiClient = {
  get(key, fallback = null) {
    return readStorage(key, fallback);
  },
  set(key, value) {
    writeStorage(key, value);
    return value;
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};
