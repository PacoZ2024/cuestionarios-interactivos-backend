const Quiz = require('../models/quiz');
const NotFoundError = require('../errors/not-found-err');
const BadRequestError = require('../errors/bad-request-err');
const ForbiddenError = require('../errors/forbidden-err'); // <-- Reincorporado

// 1. Obtener los quizzes EXCLUSIVOS del usuario autenticado
async function getQuizzesList(req, res, next) {
  const userId = req.user._id;

  await Quiz.find({ owner: userId })
    .then((quizzes) => res.send(quizzes))
    .catch(next);
}

// 2. Crear un nuevo Quiz vinculándolo a la cuenta del usuario
async function createQuiz(req, res, next) {
  const { title, questions } = req.body;
  const userId = req.user._id;

  await Quiz.create({ title, questions, owner: userId })
    .then((quiz) => res.status(201).send(quiz))
    .catch((err) => {
      if (err.name === 'ValidationError') {
        throw new BadRequestError(err.message);
      }
      next(err);
    })
    .catch(next);
}

// 3. Eliminar un Quiz asegurando que pertenezca al usuario autenticado
async function deleteQuiz(req, res, next) {
  const { quizId } = req.params;
  const userId = req.user._id;

  await Quiz.findById(quizId)
    .orFail(() => {
      throw new NotFoundError(
        'No se ha encontrado ningún cuestionario con esa ID',
      );
    })
    .then((quiz) => {
      // Comparamos si el dueño del cuestionario coincide con el usuario firmado
      if (quiz.owner.toString() !== userId) {
        throw new ForbiddenError(
          'No tienes permisos para eliminar este cuestionario',
        );
      }
      return Quiz.findByIdAndDelete(quizId);
    })
    .then((quiz) => {
      res.send({ message: 'Cuestionario eliminado con éxito', data: quiz });
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        throw new BadRequestError('ID de cuestionario inválido');
      }
      next(err);
    })
    .catch(next);
}

// 4. Actualizar un Quiz asegurando que pertenezca al usuario autenticado
async function updateQuiz(req, res, next) {
  const { quizId } = req.params;
  const userId = req.user._id;
  const { title, questions } = req.body;

  await Quiz.findById(quizId)
    .orFail(() => {
      throw new NotFoundError(
        'No se ha encontrado ningún cuestionario con esa ID',
      );
    })
    .then((quiz) => {
      // Bloqueamos la edición si un profesor intenta alterar el juego de otro
      if (quiz.owner.toString() !== userId) {
        throw new ForbiddenError(
          'No tienes permisos para modificar este cuestionario',
        );
      }

      // Si pasa la prueba de propiedad, actualizamos de manera segura
      return Quiz.findByIdAndUpdate(
        quizId,
        { title, questions },
        { new: true, runValidators: true },
      );
    })
    .then((updatedQuiz) => res.send(updatedQuiz))
    .catch((err) => {
      if (err.name === 'ValidationError') {
        throw new BadRequestError(err.message);
      }
      if (err.name === 'CastError') {
        throw new BadRequestError('ID de cuestionario inválido');
      }
      next(err);
    })
    .catch(next);
}

module.exports = {
  getQuizzesList,
  createQuiz,
  deleteQuiz,
  updateQuiz,
};
