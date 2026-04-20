const { body } = require('express-validator');

const createBillRules = [
  body('patient_id').isInt({ min: 1 }).withMessage('Valid patient ID is required'),
  body('appointment_id').optional().isInt({ min: 1 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a non-negative number'),
];

module.exports = { createBillRules };
