const express = require('express');
const mongoose = require('mongoose');
const { createUser, login } = require('./controllers/users');
const auth = require('./middleware/auth');
const usersRoutes = require('./routes/users');
const quizzesRoutes = require('./routes/quizzes');
const NotFoundError = require('./errors/not-found-err');
const { validateUser, validateLogin } = require('./middleware/validation');

const { PORT = 3000 } = process.env;
const app = express();

mongoose
  .connect('mongodb://localhost:27017/CIdb')
  .then(() => console.log('Conectado a la base de datos!'))
  .catch((err) => console.error(err));

app.use(express.json());
app.post('/signin', validateLogin, login);
app.post('/signup', validateUser, createUser);
app.use('/users', auth, usersRoutes);
app.use('/quizzes', auth, quizzesRoutes);
app.use('/', () => {
  throw new NotFoundError('Recurso solicitado no encontrado');
});

app.listen(PORT, () => {
  console.log(`Servidor encendido en el puerto ${PORT}`);
});
