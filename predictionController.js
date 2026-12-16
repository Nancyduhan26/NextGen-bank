const Transaction = require('../models/Transaction');
const Account = require('../models/Account');

// Calculate expense statistics and predictions
exports.getPredictions = async (req, res) => {
  try {
    const { accountNumber } = req.params;
    const account = await Account.findOne({ accountNumber });
    
    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    // Get transactions from last 90 days
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const transactions = await Transaction.find({
      accountNumber,
      date: { $gte: ninetyDaysAgo },
      type: { $in: ['withdraw', 'transfer'] }
    }).sort({ date: -1 });

    // Get deposits for income calculation
    const deposits = await Transaction.find({
      accountNumber,
      date: { $gte: ninetyDaysAgo },
      type: 'deposit'
    });

    // Calculate statistics
    const stats = calculateStatistics(transactions, deposits);
    
    // Generate predictions
    const predictions = generatePredictions(stats, account);
    
    // Analyze financial risk
    const riskAnalysis = analyzeFinancialRisk(stats, account, predictions);

    res.json({
      statistics: stats,
      predictions,
      riskAnalysis,
      currentBalance: account.balance
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

function calculateStatistics(withdrawals, deposits) {
  // Calculate daily, weekly, monthly spending patterns
  const dailyAmounts = {};
  const weeklyAmounts = {};
  const monthlyAmounts = {};
  let totalExpenses = 0;
  let totalIncome = 0;

  // Process withdrawals/transfers (expenses)
  withdrawals.forEach(t => {
    totalExpenses += t.amount;
    const date = new Date(t.date);
    const dayKey = date.toISOString().split('T')[0];
    const weekKey = `Week-${Math.floor(date.getDate() / 7)}`;
    const monthKey = date.toISOString().slice(0, 7);

    dailyAmounts[dayKey] = (dailyAmounts[dayKey] || 0) + t.amount;
    weeklyAmounts[weekKey] = (weeklyAmounts[weekKey] || 0) + t.amount;
    monthlyAmounts[monthKey] = (monthlyAmounts[monthKey] || 0) + t.amount;
  });

  // Process deposits (income)
  deposits.forEach(t => {
    totalIncome += t.amount;
  });

  const avgDaily = totalExpenses / 90;
  const avgWeekly = avgDaily * 7;
  const avgMonthly = avgDaily * 30;

  const maxDailyExpense = Math.max(...Object.values(dailyAmounts), 0);
  const minDailyExpense = Math.min(...Object.values(dailyAmounts).filter(v => v > 0), avgDaily);

  return {
    totalExpenses,
    totalIncome,
    avgDaily: Math.round(avgDaily * 100) / 100,
    avgWeekly: Math.round(avgWeekly * 100) / 100,
    avgMonthly: Math.round(avgMonthly * 100) / 100,
    maxDailyExpense: Math.round(maxDailyExpense * 100) / 100,
    minDailyExpense: Math.round(minDailyExpense * 100) / 100,
    transactionCount: withdrawals.length,
    dailyVariance: calculateVariance(Object.values(dailyAmounts))
  };
}

function calculateVariance(values) {
  if (values.length === 0) return 0;
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
  return Math.sqrt(variance);
}

function generatePredictions(stats, account) {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysLeftInMonth = daysInMonth - today.getDate();

  // Prediction 1: Next Month Expenses
  const nextMonthExpensesPredicted = stats.avgMonthly;
  const nextMonthExpensesRange = {
    low: Math.round((stats.avgMonthly - stats.dailyVariance) * 100) / 100,
    high: Math.round((stats.avgMonthly + stats.dailyVariance) * 100) / 100
  };

  // Prediction 2: Low balance dates
  const lowBalanceDates = predictLowBalanceDates(account.balance, stats, daysLeftInMonth);

  // Prediction 3: End of month balance
  const remainingExpensesThisMonth = stats.avgDaily * daysLeftInMonth;
  const projectedMonthEndBalance = Math.round((account.balance - remainingExpensesThisMonth) * 100) / 100;

  // Days to negative balance
  let daysToNegative = null;
  if (stats.avgDaily > 0) {
    daysToNegative = Math.floor(account.balance / stats.avgDaily);
  }

  return {
    nextMonthExpenses: {
      predicted: Math.round(nextMonthExpensesPredicted * 100) / 100,
      low: nextMonthExpensesRange.low,
      high: nextMonthExpensesRange.high,
      confidence: Math.round(Math.min(100, (stats.transactionCount / 30) * 100))
    },
    monthEndBalance: projectedMonthEndBalance,
    daysToNegativeBalance: daysToNegative,
    remainingExpensesThisMonth: Math.round(remainingExpensesThisMonth * 100) / 100,
    lowBalanceDates
  };
}

function predictLowBalanceDates(currentBalance, stats, daysLeft) {
  const lowBalanceThreshold = 5000; // Define low balance as ₹5000
  const predictions = [];

  // Simulate daily balance decline
  let simulatedBalance = currentBalance;
  const today = new Date();

  for (let i = 1; i <= Math.min(daysLeft, 30); i++) {
    simulatedBalance -= stats.avgDaily;
    
    if (simulatedBalance < lowBalanceThreshold) {
      const futureDate = new Date(today);
      futureDate.setDate(futureDate.getDate() + i);
      
      predictions.push({
        date: futureDate.toISOString().split('T')[0],
        predictedBalance: Math.round(simulatedBalance * 100) / 100,
        daysFromNow: i,
        severity: simulatedBalance < 0 ? 'critical' : (simulatedBalance < 2500 ? 'high' : 'warning')
      });

      if (predictions.length >= 5) break; // Show max 5 low balance dates
    }
  }

  return predictions;
}

function analyzeFinancialRisk(stats, account, predictions) {
  let riskScore = 0;
  let riskFactors = [];
  let recommendations = [];

  // Factor 1: Daily spending vs balance
  if (stats.avgDaily > 0) {
    const daysOfBalance = account.balance / stats.avgDaily;
    if (daysOfBalance < 5) {
      riskScore += 40;
      riskFactors.push(`Critical: Only ${Math.floor(daysOfBalance)} days of balance remaining`);
      recommendations.push('Reduce spending or add funds urgently');
    } else if (daysOfBalance < 10) {
      riskScore += 25;
      riskFactors.push(`High: Only ${Math.floor(daysOfBalance)} days of balance`);
      recommendations.push('Consider reducing discretionary spending');
    } else if (daysOfBalance < 20) {
      riskScore += 10;
      riskFactors.push(`Moderate: ${Math.floor(daysOfBalance)} days of balance`);
    }
  }

  // Factor 2: Spending volatility
  if (stats.dailyVariance > stats.avgDaily * 0.8) {
    riskScore += 15;
    riskFactors.push('High spending variability detected');
    recommendations.push('Irregular spending pattern - set a budget');
  }

  // Factor 3: Low balance dates predicted
  if (predictions.lowBalanceDates && predictions.lowBalanceDates.length > 0) {
    const criticalDates = predictions.lowBalanceDates.filter(d => d.severity === 'critical').length;
    riskScore += criticalDates * 20;
    
    if (criticalDates > 0) {
      riskFactors.push(`${criticalDates} potential zero-balance dates in next 30 days`);
      recommendations.push('Plan your income deposits strategically');
    }
  }

  // Factor 4: Month-end projection
  if (predictions.monthEndBalance < 0) {
    riskScore += 30;
    riskFactors.push('Projected negative balance by month end');
    recommendations.push('Urgent: Review and cut expenses immediately');
  } else if (predictions.monthEndBalance < 5000) {
    riskScore += 15;
    riskFactors.push('Low balance expected by month end');
    recommendations.push('Start budgeting to improve month-end balance');
  }

  // Cap risk score at 100
  riskScore = Math.min(riskScore, 100);

  // Determine risk level
  let riskLevel = 'Safe';
  if (riskScore >= 75) riskLevel = 'Critical';
  else if (riskScore >= 50) riskLevel = 'High';
  else if (riskScore >= 25) riskLevel = 'Medium';

  return {
    riskScore,
    riskLevel,
    riskFactors: riskFactors.length > 0 ? riskFactors : ['No major risks detected'],
    recommendations: recommendations.length > 0 ? recommendations : ['You\'re on a good financial track!'],
    safetyRating: Math.round((100 - riskScore))
  };
}

// Get daily prediction
exports.getDailyPrediction = async (req, res) => {
  try {
    const { accountNumber } = req.params;
    const { days = 30 } = req.query;
    
    const account = await Account.findOne({ accountNumber });
    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const transactions = await Transaction.find({
      accountNumber,
      date: { $gte: ninetyDaysAgo },
      type: { $in: ['withdraw', 'transfer'] }
    });

    const deposits = await Transaction.find({
      accountNumber,
      date: { $gte: ninetyDaysAgo },
      type: 'deposit'
    });

    const stats = calculateStatistics(transactions, deposits);

    // Generate day-by-day balance prediction
    const dailyPredictions = [];
    let balance = account.balance;
    const today = new Date();

    for (let i = 0; i < parseInt(days); i++) {
      const futureDate = new Date(today);
      futureDate.setDate(futureDate.getDate() + i);

      const predictedSpending = stats.avgDaily + (Math.random() - 0.5) * (stats.dailyVariance * 0.5);
      balance -= Math.max(0, predictedSpending);

      dailyPredictions.push({
        date: futureDate.toISOString().split('T')[0],
        predictedBalance: Math.round(balance * 100) / 100,
        predictedExpense: Math.round(predictedSpending * 100) / 100,
        riskLevel: balance < 5000 ? 'warning' : 'safe'
      });
    }

    res.json({
      accountNumber,
      startBalance: account.balance,
      dailyPredictions,
      averageDailyExpense: stats.avgDaily
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
