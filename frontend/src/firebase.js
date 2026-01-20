import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// TODO: Replace with your actual Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyAx7dLzJjOXvC9dfGwLanvEt0m17TxNSd0",
  authDomain: "abse-623ae.firebaseapp.com",
  projectId: "abse-623ae",
  storageBucket: "abse-623ae.firebasestorage.app",
  messagingSenderId: "1098106537290",
  appId: "1:1098106537290:web:81e318d7173022a86f2db3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;
