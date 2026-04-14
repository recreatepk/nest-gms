const { Expense, Maintenance, HRM } = require('../models/Operations');

/* ════════════════════════════
   EXPENSE CONTROLLER
════════════════════════════ */
exports.getExpenses = async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const expenses = await Expense.find(filter).sort({ date: -1 }).populate('addedBy', 'name');
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    res.json({ success: true, count: expenses.length, total, data: expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createExpense = async (req, res) => {
  try {
    const expense = await Expense.create({ ...req.body, addedBy: req.user._id });
    res.status(201).json({ success: true, data: expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found.' });
    res.json({ success: true, data: expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Expense deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getExpenseSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const start = new Date(year || new Date().getFullYear(), (month || new Date().getMonth() + 1) - 1, 1);
    const end   = new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59);

    const summary = await Expense.aggregate([
      { $match: { date: { $gte: start, $lte: end } } },
      { $group: { _id: { category: '$category', subcategory: '$subcategory' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);
    const grandTotal = summary.reduce((s, g) => s + g.total, 0);
    res.json({ success: true, data: summary, grandTotal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ════════════════════════════
   MAINTENANCE CONTROLLER
════════════════════════════ */
exports.getMaintenance = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const records = await Maintenance.find(filter).sort({ date: -1 }).populate('addedBy', 'name').populate('roomRef', 'roomNumber');
    const totalCost = records.reduce((s, m) => s + m.cost, 0);
    res.json({ success: true, count: records.length, totalCost, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createMaintenance = async (req, res) => {
  try {
    const record = await Maintenance.create({ ...req.body, addedBy: req.user._id });
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateMaintenance = async (req, res) => {
  try {
    const record = await Maintenance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found.' });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteMaintenance = async (req, res) => {
  try {
    await Maintenance.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Record deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ════════════════════════════
   HRM CONTROLLER
════════════════════════════ */
exports.getHRM = async (req, res) => {
  try {
    const { category, month } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (month) filter.month = { $regex: month, $options: 'i' };
    const records = await HRM.find(filter).sort({ date: -1 }).populate('addedBy', 'name');
    const total = records.reduce((s, h) => s + h.amount, 0);
    res.json({ success: true, count: records.length, total, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createHRM = async (req, res) => {
  try {
    const record = await HRM.create({ ...req.body, addedBy: req.user._id });
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateHRM = async (req, res) => {
  try {
    const record = await HRM.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found.' });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteHRM = async (req, res) => {
  try {
    await HRM.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Record deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getHRMSummary = async (req, res) => {
  try {
    const { month } = req.query;
    const filter = month ? { month: { $regex: month, $options: 'i' } } : {};
    const summary = await HRM.aggregate([
      { $match: filter.month ? { month: { $regex: month, $options: 'i' } } : {} },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);
    const grand = summary.reduce((s, h) => s + h.total, 0);
    res.json({ success: true, data: summary, grandTotal: grand });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
