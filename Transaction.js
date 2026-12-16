const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  accountNumber: { type: String, required: true },
  type: { type: String, enum: ['deposit', 'withdraw', 'transfer', 'dream-deposit', 'dream-withdraw'], required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  toAccount: { type: String } // For transfer
});

module.exports = mongoose.model('Transaction', transactionSchema);
