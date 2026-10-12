const mongoose = require('mongoose');
const questionSchema = require('./question');

const quizSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: [true, 'Se requiere un usuario como propietario de la tarjeta'],
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    questions: {
      type: [questionSchema],
      required: true,
      validate: {
        validator(arr) {
          return arr.length >= 1;
        },
        message: 'El cuestionario ddebe tener al menos una pregunta.',
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Quiz', quizSchema);
