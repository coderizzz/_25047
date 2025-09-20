const Url = require('../models/urlModel');
const crypto = require('crypto');

const generateShortcode = () => {
  return crypto.randomBytes(3).toString('hex');
};

exports.createShortUrl = async (req, res) => {
  const { url, validity, shortcode } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  let finalShortcode = shortcode || generateShortcode();

  if (shortcode) {
    const exists = await Url.findOne({ shortcode });
    if (exists) {
      return res.status(409).json({ error: 'Shortcode already taken' });
    }
  }

  const expiryMinutes = Number.isInteger(validity) ? validity : 30;
  const expiryDate = new Date(Date.now() + expiryMinutes * 60 * 1000);

  try {
    const newUrl = new Url({
      originalUrl: url,
      shortcode: finalShortcode,
      expiry: expiryDate,
    });
    await newUrl.save();

    res.status(201).json({
      shortLink: `http://${req.headers.host}/shorturls/${finalShortcode}`,
      expiry: expiryDate.toISOString(),
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getShortUrlStats = async (req, res) => {
  const shortcode = req.params.shortcode;
  try {
    const urlDoc = await Url.findOne({ shortcode });
    if (!urlDoc) {
      return res.status(404).json({ error: 'Shortcode not found' });
    }

    res.json({
      shortcode,
      originalUrl: urlDoc.originalUrl,
      createdAt: urlDoc.createdAt,
      expiry: urlDoc.expiry,
      clicks: urlDoc.clicks,
      clickData: urlDoc.clickData,
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.redirectShortUrl = async (req, res) => {
  const shortcode = req.params.shortcode;
  try {
    const urlDoc = await Url.findOne({ shortcode });
    if (!urlDoc) {
      return res.status(404).json({ error: 'Shortcode not found' });
    }
    if (urlDoc.expiry < new Date()) {
      return res.status(410).json({ error: 'Short URL has expired' });
    }
    urlDoc.clicks += 1;
    urlDoc.clickData.push({
      timestamp: new Date(),
      referrer: req.headers.referer || 'direct',
    });
    await urlDoc.save();
    return res.redirect(urlDoc.originalUrl);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};
