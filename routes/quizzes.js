const router = require('express').Router();
const { validateQuiz, validateQuizId } = require('../middleware/validation');
const {
  getQuizzesList,
  createQuiz,
  deleteQuiz,
  updateQuiz,
} = require('../controllers/quizzes');

router.get('/', getQuizzesList);

router.post('/', validateQuiz, createQuiz);

router.delete('/:quizId', validateQuizId, deleteQuiz);

router.patch('/:quizId', validateQuizId, updateQuiz);

module.exports = router;
