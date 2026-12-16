const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Cooldown = require('../models/Cooldown');
const { generateUniqueAccountNumber } = require('../utils/accountNumberGenerator');

// Open Account - Auto-generates 12-digit account number
exports.openAccount = async (req, res) => {
  try {
    const { name, pin } = req.body;
    
    if (!name || !pin) {
      return res.status(400).send('Name and PIN are required');
    }

    // Auto-generate unique 12-digit account number
    const accountNumber = await generateUniqueAccountNumber();

    const account = new Account({ name, accountNumber, pin });
    await account.save();
    res.json({ 
      message: 'Account created successfully',
      accountNumber: accountNumber,
      name: name
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// Deposit - Requires PIN verification
exports.deposit = async (req, res) => {
  try {
    const { accountNumber, amount, pin } = req.body;
    
    if (!pin) {
      return res.status(400).send('PIN is required for deposit');
    }

    const account = await Account.findOne({ accountNumber });
    if (!account) return res.status(404).send('Account not found');

    // Verify PIN
    if (account.pin !== pin) {
      return res.status(401).send('Incorrect PIN');
    }

    account.balance += Number(amount);
    await account.save();

    await Transaction.create({ accountNumber, type: 'deposit', amount });
    res.json({ 
      message: `Deposited ₹${amount} successfully`,
      newBalance: account.balance
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// Withdraw - Requires PIN verification
exports.withdraw = async (req, res) => {
  try {
    const { accountNumber, amount, pin } = req.body;
    
    if (!pin) {
      return res.status(400).send('PIN is required for withdrawal');
    }

    const account = await Account.findOne({ accountNumber });
    if (!account) return res.status(404).send('Account not found');

    // Verify PIN
    if (account.pin !== pin) {
      return res.status(401).send('Incorrect PIN');
    }

    if (account.balance < amount) return res.status(400).send('Insufficient balance');

    account.balance -= Number(amount);
    await account.save();

    await Transaction.create({ accountNumber, type: 'withdraw', amount });
    res.json({ 
      message: `Withdrew ₹${amount} successfully`,
      newBalance: account.balance
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// Transfer with 15-second Regret Payment Feature and PIN verification
exports.transfer = async (req, res) => {
  try {
    const { fromAccount, toAccount, amount, pin } = req.body;
    
    if (!pin) {
      return res.status(400).send('PIN is required for transfer');
    }

    const sender = await Account.findOne({ accountNumber: fromAccount });
    const receiver = await Account.findOne({ accountNumber: toAccount });
    if (!sender || !receiver) return res.status(404).send('Account not found');
    
    // Verify PIN
    if (sender.pin !== pin) {
      return res.status(401).send('Incorrect PIN');
    }

    if (sender.balance < amount) return res.status(400).send('Insufficient balance');

    sender.balance -= Number(amount);
    receiver.balance += Number(amount);

    await sender.save();
    await receiver.save();

    // Create cooldown transaction (15 seconds regret window)
    const transactionId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const expiresAt = new Date(Date.now() + 15000); // 15 seconds
    
    const cooldown = new Cooldown({
      transactionId,
      fromAccount,
      toAccount,
      amount: Number(amount),
      expiresAt
    });

    await cooldown.save();

    // Auto-finalize after 15 seconds
    setTimeout(async () => {
      const cd = await Cooldown.findById(cooldown._id);
      if (cd && cd.status === 'pending') {
        cd.status = 'finalized';
        await cd.save();

        await Transaction.create({ 
          accountNumber: fromAccount, 
          type: 'transfer', 
          amount: Number(amount), 
          toAccount 
        });
      }
    }, 15000);

    res.json({ 
      message: `Transfer initiated - ₹${amount} sent to ${toAccount}`,
      cooldownId: cooldown._id,
      amount: amount,
      toAccount: toAccount,
      regretWindowSeconds: 15
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// Update PIN - Requires current PIN verification
exports.updatePin = async (req, res) => {
  try {
    const { accountNumber, currentPin, newPin } = req.body;
    const account = await Account.findOne({ accountNumber });
    if (!account) return res.status(404).send('Account not found');

    // Verify current PIN
    if (account.pin !== currentPin) {
      return res.status(401).send('Current PIN is incorrect');
    }

    account.pin = newPin;
    await account.save();
    res.send('PIN updated successfully');
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// Delete Account - Requires PIN verification
exports.deleteAccount = async (req, res) => {
  try {
    const { accountNumber, pin } = req.body;
    
    if (!pin) {
      return res.status(400).send('PIN is required to delete account');
    }

    const account = await Account.findOne({ accountNumber });
    if (!account) return res.status(404).send('Account not found');

    // Verify PIN
    if (account.pin !== pin) {
      return res.status(401).send('Incorrect PIN');
    }

    await Account.findOneAndDelete({ accountNumber });
    res.send('Account deleted successfully');
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// Get Balance - Requires PIN verification
exports.getBalance = async (req, res) => {
  try {
    const { accountNumber, pin } = req.body;
    
    if (!pin) {
      return res.status(400).send('PIN is required to check balance');
    }

    const account = await Account.findOne({ accountNumber });
    if (!account) return res.status(404).send('Account not found');

    // Verify PIN
    if (account.pin !== pin) {
      return res.status(401).send('Incorrect PIN');
    }
    
    res.json({ 
      balance: account.balance, 
      accountNumber: account.accountNumber,
      name: account.name
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};
