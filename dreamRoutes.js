const express = require('express');
const router = express.Router();
const dreamController = require('../controllers/dreamController');

router.post('/create', dreamController.createDream);
router.post('/add', dreamController.addSavings);
router.get('/:accountNumber', dreamController.getDream);
router.post('/withdraw', dreamController.withdrawDream);

module.exports = router;
