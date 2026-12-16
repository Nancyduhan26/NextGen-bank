const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

router.get('/:accountNumber', transactionController.getTransactions);
router.post('/undo-payment', transactionController.undoPayment);
router.post('/finalize-payment', transactionController.finalizePayment);

module.exports = router;
