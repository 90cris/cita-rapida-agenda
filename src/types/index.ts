import type { Timestamp } from 'firebase/firestore';

export interface Cita {
  id: string;
  profesionalId: string; // El "dueño" de la agenda
  clienteNombre: string;
  fecha: string;        // Ejemplo: "2026-04-20"
  hora: string;         // Ejemplo: "15:00"
  createdAt: Timestamp | Date;
}