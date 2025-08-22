import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyCnU9DiKNwanBihx2o5W6WO6W5DBYbNgMc',
  authDomain: 'aiassistant-33e75.firebaseapp.com',
  projectId: 'aiassistant-33e75',
  storageBucket: 'aiassistant-33e75.firebasestorage.app',
  messagingSenderId: '25705522426',
  appId: '1:25705522426:web:aaa500212541fee1275543',
  measurementId: 'G-WBG1N9P4JJ'
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;
