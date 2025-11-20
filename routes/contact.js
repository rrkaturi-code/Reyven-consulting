const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
require('dotenv').config();

// Check required environment variables
const requiredEnv = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS'];
requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    console.error(`Missing required environment variable: ${key}`);
  }
});

// Create the transporter using GoDaddy SMTP
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST, // e.g. smtpout.secureserver.net
  port: Number(process.env.EMAIL_PORT), // 465 for SSL
  secure: true, // true for port 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  requireTLS: true,
  tls: {
    rejectUnauthorized: false,
  },
});

// GET /contact — render the form
router.get('/', (req, res) => {
  res.render('contact');
});

// POST /contact — handle form submission
router.post('/', async (req, res) => {
  const { name, email, address, message } = req.body;
  // Basic input validation
  if (!name || !email || !message) {
    return res.render('contact', { error: 'Name, email, and message are required.' });
  }

  try {
    await transporter.sendMail({
      from: `"Reyven Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: 'New Contact Form Submission',
      text: `Name: ${name}\nEmail: ${email}\nAddress: ${address}\nMessage: ${message}`,
    });

    res.render('contact', { success: 'Message sent!' });
  } catch (err) {
    console.error('Email send error:', err);
    let errorMsg = 'Failed to send message.';
    if (err && err.code === 'ESOCKET') {
      errorMsg += ' Email server connection failed.';
    }
    res.render('contact', { error: errorMsg });
  }
});

module.exports = router;