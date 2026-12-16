const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');

router.get('/:accountNumber', predictionController.getPredictions);
router.get('/:accountNumber/daily', predictionController.getDailyPrediction);

module.exports = router;
