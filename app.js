const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const { createUser, login } = require('./controllers/users');
const auth = require('./middleware/auth');
const usersRoutes = require('./routes/users');
const quizzesRoutes = require('./routes/quizzes');
const NotFoundError = require('./errors/not-found-err');
const { validateUser, validateLogin } = require('./middleware/validation');
const Quiz = require('./models/quiz');

const { PORT = 3000 } = process.env;
const app = express();
const server = http.createServer(app);

const allowedCors = [
  'https://api.cuestionarios-interactivos.mooo.com',
  'https://www.cuestionarios-interactivos.mooo.com',
  'https://cuestionarios-interactivos.mooo.com',
  'http://www.cuestionarios-interactivos.mooo.com',
  'http://cuestionarios-interactivos.mooo.com',
  'http://localhost:3000',
];

const io = new Server(server, {
  cors: {
    origin: allowedCors,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

mongoose
  .connect('mongodb://localhost:27017/CIdb')
  .then(() => console.log('Conectado a la base de datos!'))
  .catch((err) => console.error(err));

// eslint-disable-next-line consistent-return
app.use((req, res, next) => {
  const { origin } = req.headers;
  const { method } = req;
  const DEFAULT_ALLOWED_METHODS = 'GET,HEAD,POST,PATCH,DELETE';
  const requestHeaders = req.headers['access-control-request-headers'];

  if (allowedCors.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
  }

  if (method === 'OPTIONS') {
    res.header('Access-Control-Allow-Methods', DEFAULT_ALLOWED_METHODS);
    res.header('Access-Control-Allow-Headers', requestHeaders);
    return res.status(204).send();
  }

  next();
});

app.use(express.json());
app.post('/signin', validateLogin, login);
app.post('/signup', validateUser, createUser);
app.use('/users', auth, usersRoutes);
app.use('/quizzes', auth, quizzesRoutes);
app.use('/', () => {
  throw new NotFoundError('Recurso solicitado no encontrado');
});

const activeSessions = new Map();

const sendQuestion = (pin) => {
  const session = activeSessions.get(pin);
  if (!session) return;

  const question = session.quiz.questions[session.currentQuestionIndex];
  if (!question) {
    const ranking = [...session.players].sort((a, b) => b.score - a.score);
    io.to(pin).emit('game-over', ranking);
    return;
  }

  // 1. Envía la pregunta completa al Host (incluye questionText, options y correctAnswer)
  io.to(session.hostId).emit('new-question', { question, isHost: true });

  // 2. Envía la pregunta SIN 'correctAnswer' a los alumnos para evitar trampas
  io.to(pin)
    .except(session.hostId)
    .emit('new-question', {
      question: {
        questionText: question.questionText,
        options: question.options,
      },
      isHost: false,
    });
};

io.on('connection', (socket) => {
  // Crear sala (Host)
  socket.on('create-session', async ({ quizId }) => {
    try {
      const quiz = await Quiz.findById(quizId);
      if (!quiz)
        return socket.emit('session-error', 'Cuestionario no encontrado');

      const pin = Math.floor(100000 + Math.random() * 900000).toString();
      activeSessions.set(pin, {
        hostId: socket.id,
        quiz,
        currentQuestionIndex: 0,
        players: [],
      });

      socket.join(pin);
      socket.emit('session-created', { pin });
    } catch (err) {
      socket.emit('session-error', 'Error al crear la sesión');
    }
  });

  // Unirse a sala (Player)
  socket.on('join-session', ({ pin, nickname }) => {
    const session = activeSessions.get(pin);
    if (!session)
      return socket.emit('session-error', 'PIN inválido o sesión no existe');

    session.players.push({ id: socket.id, nickname, score: 0 });
    socket.join(pin);
    socket.emit('joined-success', { pin });
    io.to(pin).emit('update-players', session.players);
  });

  // Iniciar juego y avanzar preguntas
  socket.on('start-game', ({ pin }) => sendQuestion(pin));

  socket.on('next-question', ({ pin }) => {
    const session = activeSessions.get(pin);
    if (session) {
      session.currentQuestionIndex += 1;
      sendQuestion(pin);
    }
  });

  // Recibir respuesta y sumar puntaje
  socket.on('submit-answer', ({ pin, answerIndex }) => {
    const session = activeSessions.get(pin);
    if (!session) return;

    const currentQ = session.quiz.questions[session.currentQuestionIndex];
    const player = session.players.find((p) => p.id === socket.id);

    // Compara directamente contra tu campo 'correctAnswer'
    if (player && currentQ && currentQ.correctAnswer === answerIndex) {
      player.score += 100;
    }

    io.to(pin).emit('update-players', session.players);
  });

  // Limpiar si alguien sale
  socket.on('disconnect', () => {
    activeSessions.forEach((session, pin) => {
      if (session.hostId === socket.id) {
        activeSessions.delete(pin);
      } else {
        session.players = session.players.filter((p) => p.id !== socket.id);
        io.to(pin).emit('update-players', session.players);
      }
    });
  });
});

// 5. Cambiamos app.listen por server.listen
server.listen(PORT, () => {
  console.log(`Servidor encendido en el puerto ${PORT}`);
});
