# 🔮 Future Expense Predictor - AI Prediction Feature

## Overview
The **Future Expense Predictor** is an advanced AI-powered financial forecasting system that analyzes your banking transactions and provides intelligent predictions about your financial future.

## Features

### 📊 Key Predictions
1. **Next Month Expenses**
   - Predicts total expenses for the upcoming month
   - Shows low and high estimates based on spending volatility
   - Includes confidence percentage based on transaction history

2. **Low Balance Alerts**
   - Identifies specific dates when balance might drop below ₹5,000
   - Shows severity levels: Critical (⚠️ negative), High (high risk), Warning (moderate risk)
   - Displays predicted balance on each risky date
   - Helps you plan ahead and prepare for potential cash flow issues

3. **Month-End Balance Projection**
   - Calculates expected balance at the end of current month
   - Determines if you'll have healthy, tight, or negative balance
   - Helps in budgeting decisions

4. **Days to Zero Balance**
   - Estimates how many days your current balance will last
   - Based on average daily spending rate
   - Quick indicator of financial runway

### 🔍 Risk Analysis
The system analyzes multiple risk factors:
- **Daily Balance vs Spending Ratio** - How many days of expenses your balance covers
- **Spending Volatility** - Consistency of your spending patterns
- **Low Balance Predictions** - Upcoming critical dates
- **Month-End Projection** - End-of-month financial status

**Risk Levels:**
- 🟢 **Safe** (Risk Score: 0-24%) - Excellent financial health
- 🟡 **Medium** (Risk Score: 25-49%) - Monitor spending
- 🟠 **High** (Risk Score: 50-74%) - Consider reducing expenses
- 🔴 **Critical** (Risk Score: 75-100%) - Urgent action needed

### 💡 Smart Recommendations
The system provides personalized advice based on your financial situation:
- Budget optimization tips
- Spending reduction strategies
- Income planning suggestions
- Emergency fund guidance

### 📈 Statistics Displayed
- **Avg Daily Expense** - Average amount spent per day
- **Daily Spending Range** - Min to max daily expenses
- **Days Until ₹0** - Current spending sustainability
- **Month-End Balance** - Projected balance at month end
- **Next Month Expense** - Predicted monthly spending

## How to Use

### Step 1: Navigate to AI Predictor
Click the **"🔮 AI Predictor"** button in the sidebar menu.

### Step 2: Enter Account Number
Input the account number you want to analyze in the text field.

### Step 3: Analyze & Predict
Click the **"Analyze & Predict"** button to generate predictions.

### Step 4: Review Results
The system will display:
- Financial health score with color-coded badge
- Key statistics in easy-to-read cards
- Detailed predictions with confidence levels
- Risk analysis and factors
- Personalized recommendations

### Step 5: Refresh (Optional)
Click **"🔄 Refresh Predictions"** to update predictions anytime.

## How It Works

### Data Analysis Algorithm
1. **Collects Last 90 Days of Data**
   - Analyzes all withdraw and transfer transactions
   - Calculates deposit history for income tracking

2. **Calculates Statistics**
   - Daily, weekly, and monthly spending averages
   - Spending variance and volatility
   - Maximum and minimum daily expenses

3. **Generates Predictions**
   - Projects future spending based on historical patterns
   - Identifies potential low balance dates
   - Calculates month-end balance
   - Estimates days to negative balance

4. **Risk Assessment**
   - Combines multiple risk factors
   - Weighs each factor based on severity
   - Generates overall risk score (0-100)

5. **Provides Recommendations**
   - Based on identified risk factors
   - Actionable and specific advice
   - Prioritized by urgency

## Example Scenarios

### Scenario 1: Healthy Financial Status
```
Account: 999887
Current Balance: ₹48,000
Avg Daily Expense: ₹22
Risk Level: SAFE (100% safety)
Month-End Balance: ₹47,600
Recommendation: Keep up the good spending habits!
```

### Scenario 2: Warning Signs
```
Current Balance: ₹15,000
Avg Daily Expense: ₹2,500
Risk Level: HIGH
Days Until Zero: 6 days
Low Balance Warning: June 20 (₹500 remaining)
Recommendation: Reduce discretionary spending immediately!
```

### Scenario 3: Critical Situation
```
Current Balance: ₹2,000
Avg Daily Expense: ₹1,500
Risk Level: CRITICAL
Days Until Zero: 1 day
Recommendation: Urgent deposit needed! Balance going negative!
```

## Key Benefits

✅ **Proactive Financial Planning** - Know future balance trends before they happen

✅ **Risk Prevention** - Identify potential cash flow problems early

✅ **Spending Insights** - Understand your spending patterns and averages

✅ **Budget Optimization** - Make informed decisions about expenses

✅ **Peace of Mind** - Monitor financial health automatically

✅ **No Manual Calculation** - AI handles complex analysis automatically

## Technical Details

### Architecture
- **Backend**: Node.js + Express + MongoDB
- **Frontend**: Vanilla JavaScript + HTML5 + CSS3
- **Algorithm**: Statistical analysis with machine learning concepts

### API Endpoint
```
GET /api/predictions/:accountNumber
```

### Response Format
```json
{
  "statistics": {
    "avgDaily": 1500,
    "avgWeekly": 10500,
    "avgMonthly": 45000,
    "transactionCount": 45
  },
  "predictions": {
    "nextMonthExpenses": {
      "predicted": 45000,
      "low": 40000,
      "high": 50000,
      "confidence": 85
    },
    "monthEndBalance": 25000,
    "lowBalanceDates": [...]
  },
  "riskAnalysis": {
    "riskScore": 35,
    "riskLevel": "Medium",
    "riskFactors": [...],
    "recommendations": [...]
  }
}
```

## Important Notes

⚠️ **Predictions Based on Historical Data**
- The AI uses past 90 days of transactions
- Predictions are estimates, not guaranteed
- Major life changes may affect accuracy
- One-time unusual expenses may skew predictions

⚠️ **Minimum Data Required**
- Requires transaction history (at least a few transactions)
- More transactions = More accurate predictions
- 90-day history provides optimal accuracy

✅ **Privacy & Security**
- Analysis is performed server-side
- No data is stored or shared
- Only current account's data is analyzed

## Troubleshooting

**Q: No predictions shown?**
- Ensure account number is correct
- Check if account has sufficient transaction history
- Make sure transactions are within last 90 days

**Q: Predictions seem inaccurate?**
- More transaction data improves accuracy
- Check if spending pattern has recently changed
- Unusual expenses may affect prediction

**Q: "Unable to fetch predictions" error?**
- Verify MongoDB connection is active
- Check account exists in database
- Ensure server is running on port 5000

## Future Enhancements

🚀 **Planned Features:**
- Category-wise expense predictions
- Seasonal spending pattern recognition
- Goal-based savings tracking
- Income prediction
- Bill reminder alerts
- Multi-currency support
- Machine learning model training
- Customizable risk thresholds

---

**Last Updated**: May 2026
**Version**: 1.0
**Status**: ✅ Fully Functional
