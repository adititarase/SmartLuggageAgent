import Constants from 'expo-constants';

const hostUri =
  Constants.expoConfig?.hostUri ||
  Constants.manifest2?.extra?.expoGo?.debuggerHost ||
  Constants.manifest?.debuggerHost ||
  '';

const host = hostUri.split(':')[0];

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || (host ? `http://${host}:5000` : 'http://localhost:5000');

export const AUTH_API_URL = `${API_BASE_URL}/api/auth`;
export const BOOKINGS_API_URL = `${API_BASE_URL}/api/bookings`;
export const AGENTS_API_URL = `${API_BASE_URL}/api/agents`;
