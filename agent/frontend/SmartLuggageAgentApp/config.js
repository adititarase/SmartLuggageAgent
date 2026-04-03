import Constants from 'expo-constants';

// Derive backend host from the current Expo dev server host so mobile fetches
// keep working even when your LAN IP changes.
const hostUri =
	Constants.expoConfig?.hostUri ||
	Constants.manifest2?.extra?.expoGo?.debuggerHost ||
	Constants.manifest?.debuggerHost ||
	'';

const host = hostUri.split(':')[0];

export const API_URL = process.env.EXPO_PUBLIC_API_URL || (host ? `http://${host}:4000` : 'http://localhost:4000');
export const USER_API_URL = process.env.EXPO_PUBLIC_USER_API_URL || (host ? `http://${host}:5000` : 'http://localhost:5000');
