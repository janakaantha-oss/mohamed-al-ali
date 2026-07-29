const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const MESSAGES_FILE = path.join(__dirname, '..', 'data', 'messages.json');

// POST /api/contact
router.post('/', (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required' });
  }

  let messages = [];
  try { messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8')); } catch {}

  messages.push({
    id: Date.now().toString(36),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: (subject || 'General enquiry').trim(),
    message: message.trim(),
    receivedAt: new Date().toISOString()
  });
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));

  // TODO: plug in Brevo transactional email here (same pattern as Legacy Equestrian)
  res.status(201).json({ ok: true, message: 'Thanks — we received your message and will reply within one business day.' });
});

module.exports = router;
