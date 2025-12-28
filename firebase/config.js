
const firebaseConfig = {
  apiKey: "AIzaSyDTR9FoRVEku7e_5RfoK1OVZQ-t1d87P0c",
  authDomain: "quivic-17e19.firebaseapp.com",
  projectId: "quivic-17e19",
  storageBucket: "quivic-17e19.firebasestorage.app",
  messagingSenderId: "263904121682",
  appId: "1:263904121682:web:60796943040d57cb91a08b"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();