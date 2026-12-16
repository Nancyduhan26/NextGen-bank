const mongoose = require('mongoose');

const cooldownSchema = new mongoose.Schema({
  transactionId: { type: String, required: true, unique: true },
  fromAccount: { type: String, required: true },
  toAccount: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'finalized', 'reverted'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  undone: { type: Boolean, default: false }
});

module.exports = mongoose.model('Cooldown', cooldownSchema);
