const express = require('express');
const { getPublicMetadata } = require('../controllers/categoryController');

const router = express.Router();

router.get('/', getPublicMetadata);

module.exports = router;
