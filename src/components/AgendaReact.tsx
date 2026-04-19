import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  serverTimestamp, 
  onSnapshot, 
  orderBy 
} from 'firebase/firestore';
import type { Cita } from '../types';

interface Props {
    profesionalId: string;
}

export const AgendaReact: React.FC<Props> = ({ profesionalId }) => {
 const [nombre, setNombre] = useState('');
    const [fecha, setFecha] = useState('');
    const [hora, setHora] = useState('');
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
    const [citas, setCitas] = useState<Cita[]>([]);

useEffect(() => {
        const citasRef = collection(db, 'citas');
        // RECUERDA: Esta consulta requiere un Índice Compuesto en Firebase
     const q = query(
            citasRef, 
            where('profesionalId', '==', profesionalId),
            orderBy('fecha', 'asc'),
            orderBy('hora', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const listaCitas = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Cita[];
            setCitas(listaCitas);
        }, (error) => {
            // Añadimos un log para ver si Firebase rechaza la consulta
            console.error("Error en el listener de tiempo real:", error);
        });

        return () => unsubscribe();
    }, [profesionalId]);

    const reservarCita = async (e: React.FormEvent) => {
        e.preventDefault();
        
        try {
            // 1. REFERENCIA A LA COLECCIÓN
            const citasRef = collection(db, 'citas');

            // 2. LA VALIDACIÓN (Lo más importante)
            // Consultamos si ya existe una cita para este profesional, fecha y hora
            const q = query(
                citasRef, 
                where('profesionalId', '==', profesionalId),
                where('fecha', '==', fecha),
                where('hora', '==', hora)
            );

            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                setMensaje({ tipo: 'error', texto: '❌ Esta hora ya está ocupada. Elige otra.' });
                return;
            }

            // 3. SI ESTÁ DISPONIBLE, GUARDAMOS
            await addDoc(citasRef, {
                profesionalId,
                clienteNombre: nombre,
                fecha,
                hora,
                createdAt: serverTimestamp()
            });

            setMensaje({ tipo: 'exito', texto: '✅ ¡Cita reservada con éxito!' });
            setNombre(''); setFecha(''); setHora('');
            
        } catch (error) {
            console.error("Error al reservar:", error);
            setMensaje({ tipo: 'error', texto: 'Hubo un problema al guardar la cita.' });
        }
    };

    return (
   <div className="w-full flex flex-col gap-[20px]">
            {/* SECCIÓN DEL FORMULARIO */}
            <div className="bg-white/95  backdrop-blur-sm p-8 rounded-2xl shadow-2xl flex flex-col items-center border border-slate-200">
                <h2 className="text-2xl font-black text-slate-800 mb-6 uppercase tracking-tight">Agendar Cita</h2>

                {/* Usamos gap-[10px] para asegurar la separación exacta */}
                <form onSubmit={reservarCita} className="w-full flex flex-col items-center gap-[10px]">
                    
                    {/* Campo Nombre */}
                    <div className="w-[70%] flex flex-col gap-[4px]">
                        <label className="text-[11px] font-bold text-blue-700 uppercase ml-1">Nombre Completo</label>
                        <input 
                            required type="text" value={nombre} 
                            onChange={(e) => setNombre(e.target.value)} 
                            className="w-full p-3 bg-white border-2 border-slate-300 rounded-xl focus:border-blue-500 focus:ring-0 outline-none text-slate-700 font-semibold transition-all" 
                            placeholder="Escribe tu nombre..." 
                        />
                    </div>

                    {/* Fila Fecha y Hora */}
                    <div className="w-[70%] grid grid-cols-2 gap-[10px]">
                        <div className="flex flex-col gap-[4px]">
                            <label className="text-[11px] font-bold text-blue-700 uppercase ml-1">Fecha</label>
                            <input 
                                required type="date" value={fecha} 
                                onChange={(e) => setFecha(e.target.value)} 
                                className="w-full p-3 bg-white border-2 border-slate-300 rounded-xl focus:border-blue-500 outline-none text-slate-700 font-semibold" 
                            />
                        </div>
                        <div className="flex flex-col gap-[4px]">
                            <label className="text-[11px] font-bold text-blue-700 uppercase ml-1">Hora</label>
                            <select 
                                required value={hora} 
                                onChange={(e) => setHora(e.target.value)} 
                                className="w-full p-3 bg-white border-2 border-slate-300 rounded-xl focus:border-blue-500 outline-none text-slate-700 font-semibold"
                            >
                                <option value="">Seleccionar...</option>
                                <option value="09:00">09:00 AM</option>
                                <option value="10:00">10:00 AM</option>
                                <option value="11:00">11:00 AM</option>
                            </select>
                        </div>
                    </div>

                    {/* Botón de Confirmar */}
                    <button type="submit" className="w-[70%] bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 uppercase tracking-wider mt-[5px]">
                        Confirmar Reserva
                    </button>
                </form>

                {mensaje.texto && (
                    <div className={`w-[70%] mt-4 p-3 rounded-xl text-center text-xs font-black border ${
                        mensaje.tipo === 'error' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-600 border-green-200'
                    }`}>
                        {mensaje.texto}
                    </div>
                )}
            </div>

            {/* SECCIÓN DE CITAS (Translúcida para ver el fondo) */}
            <div className="bg-slate-900/40 backdrop-blur-md p-8 rounded-2xl border border-white/10 shadow-2xl flex flex-col items-center">
                <h2 className="text-xl font-black text-white mb-6 uppercase tracking-widest drop-shadow-md">Citas Agendadas</h2>
                
                <div className="w-[85%] flex flex-col gap-[12px]">
                    {citas.map((cita) => (
                        <div key={cita.id} className="bg-white/95 p-4 rounded-xl flex justify-between items-center shadow-lg border-l-[6px] border-blue-500 transform transition-transform hover:scale-[1.02]">
                            <div>
                                <p className="font-black text-slate-800 text-sm uppercase">{cita.clienteNombre}</p>
                                <p className="text-[10px] text-blue-600 font-bold">{cita.fecha}</p>
                            </div>
                            <span className="bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-black">
                                {cita.hora}
                            </span>
                        </div>
                    ))}
                    {citas.length === 0 && (
                        <p className="text-white/60 text-center italic text-sm py-4">No hay registros disponibles</p>
                    )}
                </div>
            </div>
        </div>
    );
    
};