const mongoose = require('mongoose');

const dreamSchema = new mongoose.Schema({
  accountNumber: { type: String, required: true },
  title: { type: String, required: true },
  targetAmount: { type: Number, required: true },
  savedAmount: { type: Number, default: 0 },
  deadline: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  unlocked: { type: Boolean, default: false },
  completedAt: { type: Date }
});

module.exports = mongoose.model('Dream', dreamSchema);
