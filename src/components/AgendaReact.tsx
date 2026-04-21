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
    
    // Estados para el botón de Copiar Link
    const [copiando, setCopiando] = useState(false);
    const [mensajeLink, setMensajeLink] = useState(false);

    useEffect(() => {
        const citasRef = collection(db, 'citas');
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
            console.error("Error en el listener:", error);
        });

        return () => unsubscribe();
    }, [profesionalId]);

    // Función para copiar el link
    const copiarLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopiando(true);
            setMensajeLink(true);

            // Resetear después de 3 segundos
            setTimeout(() => {
                setCopiando(false);
                setMensajeLink(false);
            }, 3000);
        } catch (err) {
            console.error('Error al copiar:', err);
        }
    };

   const reservarCita = async (e: React.FormEvent) => {
        e.preventDefault();
        setMensaje({ tipo: '', texto: '' });
        
        try {
            const citasRef = collection(db, 'citas');
            const q = query(
                citasRef, 
                where('profesionalId', '==', profesionalId),
                where('fecha', '==', fecha),
                where('hora', '==', hora)
            );

            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                setMensaje({ tipo: 'error', texto: '❌ Esta hora ya está ocupada. Elige otra.' });
                
                // Limpiar mensaje de error después de 3 segundos
                setTimeout(() => {
                    setMensaje({ tipo: '', texto: '' });
                }, 3000);
                
                return;
            }

            await addDoc(citasRef, {
                profesionalId,
                clienteNombre: nombre,
                fecha,
                hora,
                createdAt: serverTimestamp()
            });

            setMensaje({ tipo: 'exito', texto: '✅ ¡Cita reservada con éxito!' });
            setNombre(''); setFecha(''); setHora('');

            // Limpiar mensaje de éxito después de 3 segundos
            setTimeout(() => {
                setMensaje({ tipo: '', texto: '' });
            }, 3000);
            
        } catch (error) {
            setMensaje({ tipo: 'error', texto: 'Hubo un problema al guardar la cita.' });
            
            // También limpiamos el mensaje de error inesperado
            setTimeout(() => {
                setMensaje({ tipo: '', texto: '' });
            }, 3000);
        }
    };
    return (
        <div className="w-full flex flex-col items-center gap-[30px]">
            
            <div className="w-[90%] bg-white/10 backdrop-blur-[5px] p-10 rounded-[30px] shadow-2xl flex flex-col items-center border border-white/20">
                
                {/* Cabecera con Título y Botón Copiar */}
                <div className="w-full flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <h2 className="text-3xl font-black text-white m-0 uppercase tracking-tight">
                        Agendar Cita
                    </h2>
                    
                    <div className="flex flex-col items-center gap-2">
                        <button 
                            onClick={copiarLink}
                            disabled={copiando}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${
                                copiando 
                                ? 'bg-gray-500/50 cursor-not-allowed text-white/50' 
                                : 'bg-white/20 hover:bg-white/30 text-white border border-white/30'
                            }`}
                        >
                            <span>📎</span> {copiando ? 'Copiado' : 'Copiar Link'}
                        </button>
                        {mensajeLink && (
                            <span className="text-blue-300 text-[10px] font-bold uppercase tracking-widest animate-pulse">
                                ¡Link Copiado!
                            </span>
                        )}
                    </div>
                </div>

                {/* Mensajes de Validación (Success/Error) */}
                {mensaje.texto && (
                    <div className={`w-full md:w-[85%] mb-6 p-4 rounded-xl text-center font-bold text-sm border ${
                        mensaje.tipo === 'exito' 
                        ? 'bg-green-500/20 border-green-500 text-green-200' 
                        : 'bg-red-500/20 border-red-500 text-red-200'
                    }`}>
                        {mensaje.texto}
                    </div>
                )}

                <form onSubmit={reservarCita} className="w-full flex flex-col items-center gap-[20px]">
                    <div className="w-full md:w-[85%] flex flex-col gap-[6px]">
                        <label className="text-[12px] font-bold text-white uppercase ml-2 tracking-wider">Nombre Completo</label>
                        <input 
                            required type="text" value={nombre} 
                            onChange={(e) => setNombre(e.target.value)} 
                            className="w-full p-4 bg-white/20 border border-white/30 rounded-[15px] outline-none text-white placeholder-white/50 font-medium" 
                            placeholder="Escribe tu nombre..." 
                        />
                    </div>

                    <div className="w-full md:w-[85%] grid grid-cols-1 md:grid-cols-2 gap-[15px]">
                        <div className="flex flex-col gap-[6px]">
                            <label className="text-[12px] font-bold text-white uppercase ml-2 tracking-wider">Fecha</label>
                            <input 
                                required type="date" value={fecha} 
                                onChange={(e) => setFecha(e.target.value)} 
                                className="w-full p-4 bg-white/20 border border-white/30 rounded-[15px] text-white outline-none" 
                            />
                        </div>
                        <div className="flex flex-col gap-[6px]">
                            <label className="text-[12px] font-bold text-white uppercase ml-2 tracking-wider">Hora</label>
                            <select 
                                required value={hora} 
                                onChange={(e) => setHora(e.target.value)} 
                                className="w-full p-4 bg-white/20 border border-white/30 rounded-[15px] text-white outline-none"
                            >
                                <option value="" className="text-slate-900">Seleccionar...</option>
                                <option value="09:00" className="text-slate-900">09:00 AM</option>
                                <option value="10:00" className="text-slate-900">10:00 AM</option>
                                <option value="11:00" className="text-slate-900">11:00 AM</option>
                            </select>
                        </div>
                    </div>

                    <button type="submit" className="w-full md:w-10/12 bg-blue-600 text-white font-black py-4 rounded-xl mt-4 mb-6 transition-all hover:bg-blue-500 shadow-lg uppercase tracking-widest">
                        Confirmar Reserva
                    </button>
                </form>
            </div>

            {/* SECCIÓN DE CITAS */}
            <div className="w-[90%] bg-slate-900/60 backdrop-blur-[5px] p-8 rounded-[30px] border border-white/10 shadow-2xl flex flex-col items-center mb-10">
                <h2 className="text-xl font-black text-white mb-8 uppercase tracking-[0.2em]">
                    Citas Agendadas
                </h2>
                <div className="w-full md:w-[90%] flex flex-col gap-[15px]">
                    {citas.map((cita) => (
                        <div key={cita.id} className="bg-white/10 backdrop-blur-md p-5 rounded-[20px] flex justify-between items-center border border-white/10">
                            <div className="flex flex-col gap-1">
                                <p className="font-bold text-white text-base uppercase">{cita.clienteNombre}</p>
                                <p className="text-[11px] text-blue-300 font-bold italic">{cita.fecha}</p>
                            </div>
                            <span className="bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-black">
                                {cita.hora}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};