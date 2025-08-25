
const express = require('express');
const router = express.Router();
const Transaction = require('../models/transaction');
const { google } = require('googleapis');
const auth = require('../middleware/auth');


router.get("/", auth, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id }).sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.post("/", auth, async (req, res) => {
  try {
    const transaction = new Transaction({ ...req.body, user: req.user.id });
    await transaction.save();
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});


router.put("/:id", auth, async (req, res) => {
  try {
    const tx = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!tx) return res.status(404).json({ message: "Transaction not found" });
    res.json(tx);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});


router.delete("/:id", auth, async (req, res) => {
  try {
    const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!tx) return res.status(404).json({ message: "Transaction not found" });
    res.json({ message: "Transaction deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.post("/import/gmail", auth, async (req, res) => {
  try {

    const gmailAuthHeader = req.headers['gmail-authorization'];
    if (!gmailAuthHeader || !gmailAuthHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "No Gmail access token provided" });
    }

    const gmailToken = gmailAuthHeader.split('Bearer ')[1];
    const oAuth2 = new google.auth.OAuth2();
    oAuth2.setCredentials({ access_token: gmailToken });
    const gmail = google.gmail({ version: 'v1', auth: oAuth2 });


    const { data } = await gmail.users.messages.list({
      userId: 'me',
      q: 'subject:debited OR subject:spent OR subject:transaction newer_than:30d',
      maxResults: 50,
    });

    if (!data.messages?.length) {
      return res.json({ imported: 0, message: "No transaction emails found" });
    }

    let imported = 0;

    for (const message of data.messages) {
      const fullMessage = await gmail.users.messages.get({
        userId: 'me',
        id: message.id,
        format: 'full',
      });

      let body = '';
      if (fullMessage.data.payload.body.data) {
        body = Buffer.from(fullMessage.data.payload.body.data, 'base64').toString('utf-8');
      } else if (fullMessage.data.payload.parts) {
        const textPart = fullMessage.data.payload.parts.find(
          part => part.mimeType === 'text/plain'
        );
        if (textPart && textPart.body.data) {
          body = Buffer.from(textPart.body.data, 'base64').toString('utf-8');
        }
      }

  
      const amountMatch = body.match(/(?:INR|₹|Rs\.?)\s*([0-9,]+\.?\d*)/i);
      if (!amountMatch) continue;

      const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
      if (!amount || amount <= 0) continue;

      let category = 'Other';
      const lowerBody = body.toLowerCase();
      if (lowerBody.includes('fuel') || lowerBody.includes('petrol'))
        category = 'Transportation';
      else if (lowerBody.includes('grocery') || lowerBody.includes('supermarket'))
        category = 'Groceries';
      else if (lowerBody.includes('restaurant') || lowerBody.includes('food'))
        category = 'Entertainment';
      else if (lowerBody.includes('electricity') || lowerBody.includes('utility'))
        category = 'Utilities';

      const exists = await Transaction.findOne({
        note: `Gmail-${message.id}`,
        amount: amount,
        user: req.user.id,
      });
      if (exists) continue;

      await Transaction.create({
        amount: amount,
        category: category,
        note: `Gmail-${message.id}`,
        source: 'gmail',
        date: new Date(parseInt(fullMessage.data.internalDate)),
        user: req.user.id,
      });

      imported++;
    }

    res.json({ imported, message: `Successfully imported ${imported} transactions` });
  } catch (error) {
    console.error('Gmail import error:', error);
    res.status(500).json({ message: 'Gmail import failed', error: error.message });
  }
});

module.exports = router;
