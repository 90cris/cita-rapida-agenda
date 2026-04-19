import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Pega aquí el objeto que copiaste de Firebase
const firebaseConfig = {
 apiKey: "AIzaSyAJIVXfDhrjFV-L5pDUejS7KqlahUdXQrs",
  authDomain: "citarapida-de997.firebaseapp.com",
  projectId: "citarapida-de997",
  storageBucket: "citarapida-de997.firebasestorage.app",
  messagingSenderId: "994519155247",
  appId: "1:994519155247:web:23b9b500efa87145663cda",
  measurementId: "G-W919D20CD3"
};

// Inicializamos Firebase solo una vez
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);