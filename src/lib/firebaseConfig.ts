/**
 * Prepared Firebase Configuration Structure for ET (Educational Training).
 *
 * The application runs out-of-the-box against the built-in Express persistence API (/api/*).
 * When deploying with external Firebase Auth, Cloud Firestore, and Firebase Storage,
 * configure the VITE_FIREBASE_* keys in your environment secrets (see .env.example)
 * and install the `firebase` SDK package.
 */

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  firestoreDatabaseId?: string;
}

export function getFirebaseEnvConfig(): FirebaseEnvConfig {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)',
  };
}

export function isFirebaseConfigured(): boolean {
  const cfg = getFirebaseEnvConfig();
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
}

export const REQUIRED_FIREBASE_COLLECTIONS = [
  'users',
  'courses',
  'registrations',
  'enrollments',
  'materials',
  'assignments',
  'submissions',
  'announcements',
  'certificates',
  'instructors',
  'contactMessages',
  'siteContent',
] as const;
