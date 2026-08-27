const expenseService = require('../services/expenseService');
const { logger } = require('../logger');

exports.addExpense = async (req, res) => {
    try {
        const expense = await expenseService.createExpense(req.body);
        logger.info('expense_created', {
            requestId: req.requestId,
            expenseId: expense.id,
            payerId: expense.payerId,
            amount: expense.amount
        });
        res.status(201).json(expense);
    } catch (error) {
        logger.error('expense_creation_failed', {
            requestId: req.requestId,
            payerId: req.body && req.body.payerId,
            error
        });
        res.status(500).json({ error: 'Unable to create expense', requestId: req.requestId });
    }
};

exports.getExpenses = async (req, res) => {
    try {
        const expenses = await expenseService.getAllExpenses();
        logger.info('expenses_listed', {
            requestId: req.requestId,
            count: expenses.length
        });
        res.json(expenses);
    } catch (error) {
        logger.error('expenses_list_failed', {
            requestId: req.requestId,
            error
        });
        res.status(500).json({ error: 'Unable to fetch expenses', requestId: req.requestId });
    }
};

exports.getBalances = async (req, res) => {
    try {
        const balances = await expenseService.calculateBalances();
        logger.info('balances_calculated', {
            requestId: req.requestId,
            roommateCount: balances.roommates.length,
            total: balances.total
        });
        res.json(balances);
    } catch (error) {
        logger.error('balances_calculation_failed', {
            requestId: req.requestId,
            error
        });
        res.status(500).json({ error: 'Unable to calculate balances', requestId: req.requestId });
    }
};
