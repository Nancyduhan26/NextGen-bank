const Account = require('../models/Account');

// Generate a unique 12-digit account number
const generateUniqueAccountNumber = async () => {
  let accountNumber;
  let exists = true;

  while (exists) {
    // Generate a random 12-digit number
    accountNumber = Math.floor(Math.random() * 900000000000) + 100000000000;
    accountNumber = accountNumber.toString();

    // Check if it already exists
    const existingAccount = await Account.findOne({ accountNumber });
    exists = !!existingAccount;
  }

  return accountNumber;
};

module.exports = { generateUniqueAccountNumber };
