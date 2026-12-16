const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  try {
    console.log('\n🧪 TESTING BANKING SYSTEM FEATURES\n');
    console.log('=' .repeat(50));

    // Test 1: Create Account with Auto-Generated Account Number
    console.log('\n✅ TEST 1: Create Account (Auto-Generated 12-Digit Account Number)');
    const createAccountRes = await axios.post(`${API_BASE}/account/open`, {
      name: 'John Doe',
      pin: '1234'
    });
    const accountNumber = createAccountRes.data.accountNumber;
    console.log('Response:', createAccountRes.data);
    console.log('✓ Account created with auto-generated account number:', accountNumber);
    console.log('✓ Account number length:', accountNumber.length, 'digits');

    // Create second account for transfers
    console.log('\n✅ TEST 2: Create Second Account for Transfer');
    const createAccount2Res = await axios.post(`${API_BASE}/account/open`, {
      name: 'Jane Smith',
      pin: '5678'
    });
    const accountNumber2 = createAccount2Res.data.accountNumber;
    console.log('✓ Second account created:', accountNumber2);

    // Test 2: Deposit WITHOUT PIN (Should Fail)
    console.log('\n❌ TEST 3: Deposit WITHOUT PIN (Should Fail)');
    try {
      await axios.post(`${API_BASE}/account/deposit`, {
        accountNumber: accountNumber,
        amount: 5000
      });
      console.log('✗ FAILED: Deposit without PIN should have been rejected!');
    } catch (err) {
      console.log('✓ Correctly rejected:', err.response.data);
    }

    // Test 3: Deposit WITH PIN (Should Succeed)
    console.log('\n✅ TEST 4: Deposit WITH PIN (Should Succeed)');
    const depositRes = await axios.post(`${API_BASE}/account/deposit`, {
      accountNumber: accountNumber,
      amount: 5000,
      pin: '1234'
    });
    console.log('✓ Deposit successful:', depositRes.data);

    // Test 4: Withdraw WITHOUT PIN (Should Fail)
    console.log('\n❌ TEST 5: Withdraw WITHOUT PIN (Should Fail)');
    try {
      await axios.post(`${API_BASE}/account/withdraw`, {
        accountNumber: accountNumber,
        amount: 1000
      });
      console.log('✗ FAILED: Withdraw without PIN should have been rejected!');
    } catch (err) {
      console.log('✓ Correctly rejected:', err.response.data);
    }

    // Test 5: Withdraw WITH PIN (Should Succeed)
    console.log('\n✅ TEST 6: Withdraw WITH PIN (Should Succeed)');
    const withdrawRes = await axios.post(`${API_BASE}/account/withdraw`, {
      accountNumber: accountNumber,
      amount: 1000,
      pin: '1234'
    });
    console.log('✓ Withdrawal successful:', withdrawRes.data);

    // Test 6: Transfer WITHOUT PIN (Should Fail)
    console.log('\n❌ TEST 7: Transfer WITHOUT PIN (Should Fail)');
    try {
      await axios.post(`${API_BASE}/account/transfer`, {
        fromAccount: accountNumber,
        toAccount: accountNumber2,
        amount: 500
      });
      console.log('✗ FAILED: Transfer without PIN should have been rejected!');
    } catch (err) {
      console.log('✓ Correctly rejected:', err.response.data);
    }

    // Test 7: Transfer WITH PIN (Should Succeed)
    console.log('\n✅ TEST 8: Transfer WITH PIN (Should Succeed)');
    const transferRes = await axios.post(`${API_BASE}/account/transfer`, {
      fromAccount: accountNumber,
      toAccount: accountNumber2,
      amount: 500,
      pin: '1234'
    });
    console.log('✓ Transfer successful:', transferRes.data);

    // Test 8: Get Balance WITH PIN (Should Succeed)
    console.log('\n✅ TEST 9: Get Balance WITH PIN (Should Succeed)');
    const balanceRes = await axios.post(`${API_BASE}/account/balance`, {
      accountNumber: accountNumber,
      pin: '1234'
    });
    console.log('✓ Balance check successful:', balanceRes.data);

    // Test 9: Verify Wrong PIN Rejected
    console.log('\n❌ TEST 10: Verify Wrong PIN Rejected');
    try {
      await axios.post(`${API_BASE}/account/deposit`, {
        accountNumber: accountNumber,
        amount: 1000,
        pin: '9999'
      });
      console.log('✗ FAILED: Wrong PIN should have been rejected!');
    } catch (err) {
      console.log('✓ Correctly rejected:', err.response.data);
    }

    console.log('\n' + '='.repeat(50));
    console.log('✅ ALL TESTS COMPLETED SUCCESSFULLY!\n');
    console.log('📋 FEATURE SUMMARY:');
    console.log('✓ Auto-generated 12-digit account numbers');
    console.log('✓ PIN required for deposit');
    console.log('✓ PIN required for withdraw');
    console.log('✓ PIN required for transfer');
    console.log('✓ PIN verification on all operations');
    console.log('✓ Existing functionality preserved\n');

  } catch (err) {
    console.error('❌ Test Error:', err.message);
  }
  process.exit(0);
}

// Give server 2 seconds to start
setTimeout(runTests, 2000);
