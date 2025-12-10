const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema(
  {
    // Task text shown in the list
    content: { type: String, required: true, trim: true, minlength: 1, maxlength: 500 },
    // Status used by filters: 전체/완료/아직 -> pending/done
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'done'],
      default: 'pending',
    },
    // Date selected in the UI (store as date-only; normalize to midnight if needed)
    day: { type: Date, required: true },
    // Mood choices: 행복해요/슬퍼요/차분해요/피곤해요/아쉬워요/신나요
    mood: {
      type: String,
      enum: ['happy', 'sad', 'calm', 'tired', 'regret', 'excited', null],
      default: null,
    },
  },
  { versionKey: false, timestamps: true }
);

// Optimize listing/filtering by date and status
todoSchema.index({ day: 1, status: 1 });

module.exports = mongoose.model('Todo', todoSchema);
