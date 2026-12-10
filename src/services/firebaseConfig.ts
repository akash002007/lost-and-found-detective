export interface FirebaseConfigOptions {
  apiKey?: string;
  projectId?: string;
  authDomain?: string;
  storageBucket?: string;
}

/** Optional Firebase Spark config; app runs 100% key-free via localStorage when unset. */
export const firebaseConfig: FirebaseConfigOptions = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID,
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN,
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}
