const Transaction = require('../models/Transaction');
const Cooldown = require('../models/Cooldown');
const Account = require('../models/Account');

// Get all transactions for an account
exports.getTransactions = async (req, res) => {
  try {
    const { accountNumber } = req.params;
    const transactions = await Transaction.find({ accountNumber }).sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// Undo a payment (regret payment)
exports.undoPayment = async (req, res) => {
  try {
    const { cooldownId } = req.body;
    const cooldown = await Cooldown.findById(cooldownId);
    
    if (!cooldown) return res.status(404).json({ message: 'Transaction not found' });
    if (cooldown.status !== 'pending') return res.status(400).json({ message: 'Cannot undo this transaction' });
    if (new Date() > cooldown.expiresAt) return res.status(400).json({ message: 'Undo window expired' });

    const sender = await Account.findOne({ accountNumber: cooldown.fromAccount });
    const receiver = await Account.findOne({ accountNumber: cooldown.toAccount });

    if (!sender || !receiver) return res.status(404).json({ message: 'Account not found' });

    // Revert: Give money back to sender, take from receiver
    sender.balance += cooldown.amount;
    receiver.balance -= cooldown.amount;

    await sender.save();
    await receiver.save();

    // Mark cooldown as reverted
    cooldown.status = 'reverted';
    cooldown.undone = true;
    await cooldown.save();

    res.json({ message: 'Payment undone successfully! Money restored to your account.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Finalize pending payment after cooldown period
exports.finalizePayment = async (req, res) => {
  try {
    const { cooldownId } = req.body;
    const cooldown = await Cooldown.findById(cooldownId);
    
    if (!cooldown) return res.status(404).json({ message: 'Transaction not found' });
    if (cooldown.status !== 'pending') return res.status(400).json({ message: 'Already finalized or reverted' });

    // Mark as finalized
    cooldown.status = 'finalized';
    await cooldown.save();

    // Create permanent transaction record
    await Transaction.create({ 
      accountNumber: cooldown.fromAccount, 
      type: 'transfer', 
      amount: cooldown.amount, 
      toAccount: cooldown.toAccount 
    });

    res.json({ message: 'Payment finalized' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
