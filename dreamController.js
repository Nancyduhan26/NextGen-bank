const Account = require('../models/Account');
const Dream = require('../models/Dream');
const Transaction = require('../models/Transaction');

const daysBetween = (from, to) =>
  Math.max(0, Math.ceil((to - from) / (1000 * 60 * 60 * 24)));

const buildSummary = (dream) => {
  const now = new Date();

  const remainingAmount = Math.max(
    0,
    Number(dream.targetAmount) - Number(dream.savedAmount)
  );

  const remainingDays = daysBetween(now, dream.deadline);

  const progressPercent = Math.min(
    100,
    Math.round(
      (Number(dream.savedAmount) / Number(dream.targetAmount)) * 100
    )
  );

  const dailyGoal =
    remainingDays > 0
      ? remainingAmount / remainingDays
      : remainingAmount;

  const fasterDays = Math.max(
    0,
    Math.ceil(remainingAmount / 235)
  );

  const earlyBy = remainingDays - fasterDays;

  return {
    title: dream.title,
    targetAmount: dream.targetAmount,
    savedAmount: dream.savedAmount,
    deadline: dream.deadline,
    unlocked: dream.unlocked,

    remainingAmount,
    remainingDays,
    progressPercent,

    dailyGoal: Number(dailyGoal.toFixed(0)),

    motivation:
      remainingAmount > 0
        ? `Save ₹235/day and reach your goal in ${fasterDays} days${
            earlyBy > 0
              ? `, ${earlyBy} days earlier than planned`
              : ''
          }.`
        : 'Goal complete — congratulations!',

    canUnlock:
      dream.unlocked ||
      dream.savedAmount >= dream.targetAmount ||
      now >= dream.deadline
  };
};



// CREATE DREAM
exports.createDream = async (req, res) => {
  try {
    const {
      accountNumber,
      title,
      targetAmount,
      deadline,
      pin
    } = req.body;

    if (
      !accountNumber ||
      !title ||
      !targetAmount ||
      !deadline ||
      !pin
    ) {
      return res
        .status(400)
        .send('All dream fields and PIN are required');
    }

    const account = await Account.findOne({
      accountNumber
    });

    if (!account) {
      return res.status(404).send('Account not found');
    }

    // Verify PIN
    if (account.pin !== pin) {
      return res.status(401).send('Incorrect PIN');
    }

    // CHECK ACTIVE DREAM
    const existing = await Dream.findOne({
      accountNumber,
      unlocked: false
    });

    if (existing) {
      return res
        .status(400)
        .send(
          'Finish or unlock your existing dream first'
        );
    }

    const dream = new Dream({
      accountNumber,
      title,
      targetAmount: Number(targetAmount),
      savedAmount: 0,
      deadline: new Date(deadline),
      unlocked: false
    });

    await dream.save();

    res.send('Dream Vault created successfully');
  } catch (err) {
    res.status(500).send(err.message);
  }
};



// ADD SAVINGS
exports.addSavings = async (req, res) => {
  try {
    const { accountNumber, amount, pin } = req.body;

    const deposit = Number(amount);

    if (
      !accountNumber ||
      isNaN(deposit) ||
      deposit <= 0 ||
      !pin
    ) {
      return res
        .status(400)
        .send('Enter a valid amount and PIN');
    }

    const account = await Account.findOne({
      accountNumber
    });

    if (!account) {
      return res.status(404).send('Account not found');
    }

    // Verify PIN
    if (account.pin !== pin) {
      return res.status(401).send('Incorrect PIN');
    }

    if (account.balance < deposit) {
      return res
        .status(400)
        .send(
          'Insufficient balance to move to dream vault'
        );
    }

    const dream = await Dream.findOne({
      accountNumber,
      unlocked: false
    });

    if (!dream) {
      return res
        .status(404)
        .send('No active dream found');
    }

    // MOVE MONEY
    account.balance -= deposit;

    dream.savedAmount =
      Number(dream.savedAmount) + deposit;

    // DREAM COMPLETED
    if (
      Number(dream.savedAmount) >=
      Number(dream.targetAmount)
    ) {
      dream.unlocked = true;
      dream.completedAt = new Date();
    }

    await account.save();
    await dream.save();

    await Transaction.create({
      accountNumber,
      type: 'dream-deposit',
      amount: deposit
    });

    res.json({
      message: `₹${deposit} added to ${dream.title}`,
      summary: buildSummary(dream)
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};



// GET DREAM
exports.getDream = async (req, res) => {
  try {
    const { accountNumber } = req.params;

    const dream = await Dream.findOne({
      accountNumber
    }).sort({
      createdAt: -1
    });

    if (!dream) {
      return res
        .status(404)
        .send('No dream found');
    }

    res.json(buildSummary(dream));
  } catch (err) {
    res.status(500).send(err.message);
  }
};



// WITHDRAW DREAM MONEY
exports.withdrawDream = async (req, res) => {
  try {
    const {
      accountNumber,
      amount,
      pin,
      force
    } = req.body;

    const requested = Number(amount);

    if (
      !accountNumber ||
      isNaN(requested) ||
      requested <= 0 ||
      !pin
    ) {
      return res
        .status(400)
        .send('Enter valid amount and PIN');
    }

    const account = await Account.findOne({
      accountNumber
    });

    if (!account) {
      return res.status(404).send('Account not found');
    }

    // Verify PIN
    if (account.pin !== pin) {
      return res.status(401).send('Incorrect PIN');
    }

    // GET LATEST DREAM
    const dream = await Dream.findOne({
      accountNumber
    }).sort({
      createdAt: -1
    });

    if (!dream) {
      return res
        .status(404)
        .send('No dream found for this account');
    }

    const currentSavings = Number(
      dream.savedAmount
    );

    // CHECK SAVINGS
    if (requested > currentSavings) {
      return res
        .status(400)
        .send(
          'Not enough dream savings to withdraw'
        );
    }

    const now = new Date();

    const targetReached =
      currentSavings >=
      Number(dream.targetAmount);

    const deadlineReached =
      now >= new Date(dream.deadline);

    const remainingAmount = Math.max(
      0,
      Number(dream.targetAmount) -
        currentSavings
    );

    const remainingDays = daysBetween(
      now,
      dream.deadline
    );

    const dailyNeed =
      remainingDays > 0
        ? remainingAmount / remainingDays
        : remainingAmount || 1;

    const delayDays = Math.ceil(
      requested / dailyNeed
    );

    // WARNING BEFORE EARLY WITHDRAW
    if (
      !force &&
      !targetReached &&
      !deadlineReached
    ) {
      return res.status(400).json({
        warning: `This withdrawal may delay your dream by ${delayDays} days. Are you sure?`,
        delayDays,
        summary: buildSummary(dream)
      });
    }

    // WITHDRAW MONEY
    dream.savedAmount =
      currentSavings - requested;

    // RETURN TO MAIN ACCOUNT
    account.balance += requested;

    await account.save();

    // DELETE DREAM IF FULLY CLAIMED
    if (dream.savedAmount <= 0) {
      await Dream.deleteOne({
        _id: dream._id
      });

      await Transaction.create({
        accountNumber,
        type: 'dream-withdraw',
        amount: requested
      });

      return res.json({
        message:
          'Dream completed and vault closed successfully'
      });
    }

    // RESET DREAM IF TARGET NO LONGER MET
    if (
      dream.savedAmount <
        Number(dream.targetAmount) &&
      !deadlineReached
    ) {
      dream.unlocked = false;
      dream.completedAt = undefined;
    }

    await dream.save();

    await Transaction.create({
      accountNumber,
      type: 'dream-withdraw',
      amount: requested
    });

    res.json({
      message: `₹${requested} withdrawn from Dream Vault`,
      summary: buildSummary(dream)
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
};