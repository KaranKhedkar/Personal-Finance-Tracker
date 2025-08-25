const express = require('express');
const router = express.Router();
const Budget = require('../models/budget');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');


router.get('/', auth, async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user.id });
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const budget = new Budget({ ...req.body, user: req.user.id });
    await budget.save();
    res.status(201).json(budget);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json(budget);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json({ message: 'Budget deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/update-spending', auth, async (req, res) => {
  try {
    const { category, spent } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { category, user: req.user.id }, 
      { spent },
      { new: true }
    );
    if (!budget) {
      return res.status(404).json({ message: 'Budget category not found' });
    }
    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/calculate-spending/:category', auth, async (req, res) => {
  try {
    const { category } = req.params;
    const Transaction = require('../models/transaction');


    const result = await Transaction.aggregate([
     { $match: { category, user: new mongoose.Types.ObjectId(req.user.id), type: 'expense' } },
      { $group: { _id: null, totalSpent: { $sum: '$amount' } } }
    ]);

    
    const totalSpent = result.length > 0 ? result[0].totalSpent : 0;
    const budget = await Budget.findOneAndUpdate(
      { category, user: req.user.id },
      { spent: totalSpent },
      { new: true }
    );


    res.json({ category, totalSpent, budget });
  } catch (error) {
    console.error("[ERROR] in calculate-spending:", error.message);
    res.status(500).json({ message: error.message });
  }
});



module.exports = router;
