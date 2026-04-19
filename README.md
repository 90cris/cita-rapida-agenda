# 📅 CitaRápida - Agenda Online

Sistema de agendamiento de citas en tiempo real diseñado para profesionales. Este proyecto permite a los clientes reservar horas disponibles y al administrador visualizar las citas confirmadas de manera instantánea.

## 🚀 Tecnologías Utilizadas

El proyecto utiliza un stack moderno y eficiente:

* **Frontend**: [Astro](https://astro.build/) (Framework principal para optimización de rendimiento).
* **Interfaz de Usuario**: [React](https://reactjs.org/) (Componentes interactivos y manejo de estado).
* **Base de Datos y Backend**: [Firebase Firestore](https://firebase.google.com/products/firestore) (Base de datos NoSQL en tiempo real).
* **Lenguaje**: [TypeScript](https://www.typescriptlang.org/) (Tipado estático para un código más robusto).
* **Estilos**: [Tailwind CSS](https://tailwindcss.com/) (Diseño responsivo y utilitario).

## 🛠️ Cómo se realizó el proyecto

El desarrollo se dividió en fases clave para asegurar la escalabilidad:

1.  **Configuración de Firebase**: Se implementó una colección en Cloud Firestore llamada `citas` con reglas de seguridad específicas para proteger los datos.
2.  **Arquitectura de Componentes**: Se utilizó React para crear la lógica de la agenda (`AgendaReact.tsx`), permitiendo validaciones complejas de horarios ocupados antes de guardar en la base de datos.
3.  **Lógica en Tiempo Real**: Gracias al SDK de Firebase (`onSnapshot`), el listado de citas se actualiza automáticamente en la pantalla sin necesidad de recargar la página.
4.  **Diseño UI/UX**: Se aplicó una estética médica profesional utilizando capas de desenfoque (`backdrop-blur`) y fondos personalizados para mejorar la experiencia del usuario.
5.  **Optimización**: Se configuraron índices compuestos en Firebase para permitir consultas ordenadas por fecha y hora de forma eficiente.

## 📦 Instalación y Uso

1. Clonar el repositorio:
   ```bash
   git clone (https://github.com/90cris/cita-rapida-agenda.git)