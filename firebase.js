import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyCUU5ENC2VerRpz9p4_qFUXeonmj1BdLMo",
  authDomain: "eventorganizer1-3243b.firebaseapp.com",
  databaseURL: "https://eventorganizer1-3243b-default-rtdb.firebaseio.com",
  projectId: "eventorganizer1-3243b",
  storageBucket: "eventorganizer1-3243b.appspot.com",
  messagingSenderId: "497712767025",
  appId: "1:497712767025:web:89d50e504a3493568cb510"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

export { auth, database };