import { STORAGE_VERSION, seedData } from '../data/seed';

const STORAGE_KEY = 'mbeccul_data';

export function loadState() {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (!s) return null;
    const parsed = JSON.parse(s);
    // Versionnage : si données périmées, réinitialiser avec seedData
    if (!parsed.__version || parsed.__version < STORAGE_VERSION) {
      localStorage.removeItem(STORAGE_KEY);
      return seedData;
    }
    return parsed;
  } catch { return null; }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) { console.error('Could not save state:', err); }
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}