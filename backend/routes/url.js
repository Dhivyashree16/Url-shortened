const express = require('express');
const router = express.Router();
const { createShortUrl, getUserUrls, getUrlAnalytics, deleteUrl, redirectUrl, getPublicStats } = require('../controllers/urlController');
const auth = require('../middleware/auth');

router.post('/shorten', auth, createShortUrl);
router.get('/myurls', auth, getUserUrls);
router.get('/analytics/:id', auth, getUrlAnalytics);
router.delete('/:id', auth, deleteUrl);
router.get('/status/:shortCode', getPublicStats);
router.get('/:shortCode', redirectUrl);

module.exports = router;
