const express = require('express');
const router = express.Router();
const { Message } = require('../models');

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email and message are required' });
    }

    await Message.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: (subject || 'General enquiry').trim(),
      message: message.trim()
    });

    // TODO: plug in Brevo transactional email here (same pattern as Legacy Equestrian)
    res.status(201).json({ ok: true, message: 'Thanks — we received your message and will reply within one business day.' });
  } catch (err) {
    res.status(500).json({ error: 'Could not send message' });
  }
});

module.exports = router;
