const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');

router.post('/open', accountController.openAccount);
router.post('/deposit', accountController.deposit);
router.post('/withdraw', accountController.withdraw);
router.post('/transfer', accountController.transfer);
router.post('/update-pin', accountController.updatePin);
router.post('/delete', accountController.deleteAccount);
router.post('/balance', accountController.getBalance);

module.exports = router;
