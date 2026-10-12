const { celebrate, Joi } = require('celebrate');

const validateLogin = celebrate({
  body: Joi.object().keys({
    email: Joi.string().required().email(),
    password: Joi.string().required().min(8).max(72),
  }),
});

const validateUser = celebrate({
  body: Joi.object().keys({
    email: Joi.string().required().email(),
    password: Joi.string().required().min(8).max(72),
    username: Joi.string().required().min(2).max(30),
  }),
});

const validateQuizId = celebrate({
  params: Joi.object().keys({
    quizId: Joi.string().required().hex().length(24),
  }),
});

const optionsSchema = Joi.array()
  .items(Joi.string().required())
  .min(2)
  .max(4)
  .required();

const validateQuiz = celebrate({
  body: Joi.object().keys({
    title: Joi.string().required(),
    questions: Joi.array()
      .items(
        Joi.object().keys({
          questionText: Joi.string().required(),
          options: optionsSchema,
          correctAnswer: Joi.number().integer().min(0).max(3).required(),
        }),
      )
      .min(1)
      .required(),
  }),
});

module.exports = {
  validateUser,
  validateLogin,
  validateQuiz,
  validateQuizId,
};
