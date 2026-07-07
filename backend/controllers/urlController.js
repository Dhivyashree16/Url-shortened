const { nanoid } = require('nanoid');
const QRCode = require('qrcode');
const Url = require('../models/Url');

const isValidUrl = (string) => {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
};

exports.createShortUrl = async (req, res) => {
  try {
    const { originalUrl, customAlias, expiryDate, password, isABTest, abTestVariants } = req.body;

    if (!originalUrl && !isABTest) {
      return res.status(400).json({ message: 'Original URL is required' });
    }

    if (isABTest && (!abTestVariants || abTestVariants.length < 2)) {
      return res.status(400).json({ message: 'At least 2 variants required for A/B test' });
    }

    if (originalUrl && !isValidUrl(originalUrl)) {
      return res.status(400).json({ message: 'Invalid URL format' });
    }

    if (isABTest) {
      for (const variant of abTestVariants) {
        if (!isValidUrl(variant.url)) {
          return res.status(400).json({ message: 'Invalid URL format in variants' });
        }
      }
    }

    let shortCode;
    
    if (customAlias) {
      const existingAlias = await Url.findOne({ customAlias });
      if (existingAlias) {
        return res.status(400).json({ message: 'Custom alias already taken' });
      }
      shortCode = customAlias;
    } else {
      shortCode = nanoid(8);
    }

    const existingShortCode = await Url.findOne({ shortCode });
    if (existingShortCode) {
      return res.status(400).json({ message: 'Short code already exists, please try again' });
    }

    const qrCode = await QRCode.toDataURL(`http://localhost:5000/${shortCode}`);

    const url = await Url.create({
      originalUrl: isABTest ? abTestVariants[0].url : originalUrl,
      shortCode,
      customAlias: customAlias || null,
      userId: req.user._id,
      qrCode,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      password: password || null,
      isABTest: isABTest || false,
      abTestVariants: isABTest ? abTestVariants : undefined
    });

    res.status(201).json({
      message: 'Short URL created successfully',
      url: {
        id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: `http://localhost:5000/${url.shortCode}`,
        customAlias: url.customAlias,
        clicks: url.clicks,
        createdAt: url.createdAt,
        expiryDate: url.expiryDate,
        qrCode: url.qrCode,
        hasPassword: !!url.password,
        isABTest: url.isABTest,
        abTestVariants: url.abTestVariants
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUserUrls = async (req, res) => {
  try {
    const urls = await Url.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      urls: urls.map(url => ({
        id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: `http://localhost:5000/${url.shortCode}`,
        customAlias: url.customAlias,
        clicks: url.clicks,
        lastVisited: url.lastVisited,
        createdAt: url.createdAt,
        expiryDate: url.expiryDate,
        qrCode: url.qrCode,
        hasPassword: !!url.password,
        isABTest: url.isABTest,
        abTestVariants: url.abTestVariants
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUrlAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const url = await Url.findOne({ _id: id, userId: req.user._id });

    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    const deviceStats = {};
    const browserStats = {};
    
    url.visits.forEach(visit => {
      if (visit.device) deviceStats[visit.device] = (deviceStats[visit.device] || 0) + 1;
      if (visit.browser) browserStats[visit.browser] = (browserStats[visit.browser] || 0) + 1;
    });

    res.json({
      url: {
        id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: `http://localhost:5000/${url.shortCode}`,
        clicks: url.clicks,
        createdAt: url.createdAt,
        lastVisited: url.lastVisited
      },
      analytics: {
        totalClicks: url.clicks,
        lastVisited: url.lastVisited,
        recentVisits: url.visits.slice(-10).reverse(),
        deviceStats,
        browserStats
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const url = await Url.findOneAndDelete({ _id: id, userId: req.user._id });

    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    res.json({ message: 'URL deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const { password } = req.query;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({ message: 'Short URL not found' });
    }

    if (url.expiryDate && new Date() > url.expiryDate) {
      return res.status(410).json({ message: 'This link has expired' });
    }

    if (url.password && !password) {
      return res.status(403).json({ 
        message: 'Password required',
        requiresPassword: true,
        shortCode: url.shortCode
      });
    }

    if (url.password && password !== url.password) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    let redirectUrl = url.originalUrl;

    if (url.isABTest && url.abTestVariants && url.abTestVariants.length > 0) {
      const totalWeight = url.abTestVariants.reduce((sum, v) => sum + v.weight, 0);
      let random = Math.random() * totalWeight;
      let selectedVariant = url.abTestVariants[0];

      for (const variant of url.abTestVariants) {
        random -= variant.weight;
        if (random <= 0) {
          selectedVariant = variant;
          break;
        }
      }

      redirectUrl = selectedVariant.url;
      selectedVariant.clicks += 1;
    }

    url.clicks += 1;
    url.lastVisited = new Date();

    const userAgent = req.headers['user-agent'] || '';
    let device = 'Desktop';
    let browser = 'Unknown';

    if (userAgent) {
      if (/mobile/i.test(userAgent)) device = 'Mobile';
      else if (/tablet/i.test(userAgent)) device = 'Tablet';
      
      if (/chrome/i.test(userAgent)) browser = 'Chrome';
      else if (/firefox/i.test(userAgent)) browser = 'Firefox';
      else if (/safari/i.test(userAgent)) browser = 'Safari';
      else if (/edge/i.test(userAgent)) browser = 'Edge';
    }

    url.visits.push({
      timestamp: new Date(),
      userAgent,
      device,
      browser,
      ip: req.ip
    });

    await url.save();

    res.redirect(redirectUrl);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPublicStats = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({ message: 'Short URL not found' });
    }

    const deviceStats = {};
    const browserStats = {};
    
    url.visits.forEach(visit => {
      if (visit.device) deviceStats[visit.device] = (deviceStats[visit.device] || 0) + 1;
      if (visit.browser) browserStats[visit.browser] = (browserStats[visit.browser] || 0) + 1;
    });

    res.json({
      shortCode: url.shortCode,
      shortUrl: `http://localhost:5000/${url.shortCode}`,
      originalUrl: url.originalUrl,
      clicks: url.clicks,
      createdAt: url.createdAt,
      lastVisited: url.lastVisited,
      analytics: {
        totalClicks: url.clicks,
        lastVisited: url.lastVisited,
        recentVisits: url.visits.slice(-10).reverse(),
        deviceStats,
        browserStats
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
