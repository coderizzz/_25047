const express = require('express');
const router = express.Router();
const { createShortUrl, getShortUrlStats, redirectShortUrl } = require('../controllers/urlController');

router.post('/shorturls', createShortUrl);
router.get('/shorturls/:shortcode', getShortUrlStats);
router.get('/s/:shortcode', redirectShortUrl);

module.exports = router;
