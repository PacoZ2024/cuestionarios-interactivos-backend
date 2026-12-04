# 🎯 Cuestionarios Interactivos API — Backend de Evaluaciones Gamificadas en Tiempo Real

Servidor backend para una plataforma interactiva de trivias y evaluaciones en tiempo real (inspirada en Kahoot), diseñada para dinamizar sesiones de capacitación corporativa, _onboarding_ y entornos educativos mediante salas multijugador sincronizadas.

---

## 🚀 Características Principales

- **Comunicación Bidireccional en Tiempo Real:** Sincronización de salas, temporizadores, envío de respuestas y actualización instantánea de puntajes mediante **Socket.io (WebSockets)**.
- **Gestión de Salas con PIN Único:** Generación dinámica de códigos de acceso para que los participantes se unan sin fricción.
- **Control de Flujo de Partida:** Arquitectura orientada a eventos que gestiona estados de sala (`lobby`, `question`, `leaderboard`, `finished`) controlados exclusivamente por el anfitrión (_Host_).
- **Cálculo Dinámico de Puntajes:** Algoritmo de puntuación basado en la precisión y velocidad de respuesta de cada participante.
- **API RESTful & Seguridad:** Endpoints estructurados para la gestión de cuestionarios, validación de datos de entrada, políticas de **CORS** y autenticación con **JWT**.

---

## 🛠️ Stack Tecnológico

- **Entorno y Framework:** Node.js, Express.js
- **Tiempo Real:** Socket.io
- **Base de Datos:** MongoDB / Mongoose
- **Seguridad y Autenticación:** JSON Web Tokens (JWT), bcrypt, CORS, dotenv
- **Despliegue / Infraestructura:** Google Cloud Platform (GCP), Nginx, PM2

---

## 🏗️ Arquitectura de Eventos (Socket.io)

| Evento               | Dirección       | Descripción                                                             |
| :------------------- | :-------------- | :---------------------------------------------------------------------- |
| `create-room`        | Host ➔ Server   | Crea una nueva sala de juego y devuelve un PIN único.                   |
| `join-room`          | Player ➔ Server | Valida el PIN y registra al participante en la sala activa.             |
| `start-game`         | Host ➔ Server   | Inicia la sesión y emite la primera pregunta a todos los clientes.      |
| `submit-answer`      | Player ➔ Server | Registra la respuesta del jugador, valida duplicados y calcula puntaje. |
| `next-question`      | Host ➔ Server   | Avanza a la siguiente ronda o dispara el cierre de la partida.          |
| `update-leaderboard` | Server ➔ All    | Envía la tabla de posiciones actualizada en tiempo real.                |

---

## ⚙️ Instalación y Ejecución Local

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/PacoZ2024/cuestionarios-interactivos-backend.git
   cd [nombre-repo-backend]
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz del proyecto con la siguiente estructura:

   ```env
   PORT=3001
   MONGODB_URI=mongodb://localhost:27017/quizlive
   JWT_SECRET=tu_clave_secreta_super_segura
   CLIENT_URL=http://localhost:5173
   ```

4. **Iniciar el servidor:**

   ```bash
   # Modo desarrollo
   npm run dev

   # Modo producción
   npm start
   ```

---

## 👨‍💻 Autor

**Francisco Zepeda** — Full Stack Developer

- **Portafolio:** [pacoz2024.github.io/portafolio](https://pacoz2024.github.io/portafolio/)
- **LinkedIn:** [linkedin.com/in/fcozepedadev](https://www.linkedin.com/in/fcozepedadev/)
- **GitHub:** [github.com/PacoZ2024](https://github.com/PacoZ2024)
