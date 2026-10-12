const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: true,
      trim: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator(arr) {
          return arr.length >= 2 && arr.length <= 4;
        },
        message: 'Las opciones de la pregunta deben ser entre 2 y 4',
      },
    },
    correctAnswer: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
  },
  { _id: false },
);

module.exports = questionSchema;
