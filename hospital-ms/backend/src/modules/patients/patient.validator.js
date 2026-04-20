const { body, query } = require('express-validator');

const createPatientRules = [
  body('first_name').trim().notEmpty().withMessage('First name is required'),
  body('last_name').trim().notEmpty().withMessage('Last name is required'),
  body('date_of_birth').optional().isDate().withMessage('Invalid date of birth'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('phone').optional().trim(),
  body('address').optional().trim(),
  body('blood_type').optional().trim(),
  body('emergency_contact').optional().trim(),
];

const updatePatientRules = [
  body('first_name').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('last_name').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('date_of_birth').optional().isDate().withMessage('Invalid date of birth'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('phone').optional().trim(),
  body('address').optional().trim(),
  body('blood_type').optional().trim(),
  body('emergency_contact').optional().trim(),
];

const searchRules = [
  query('q').optional().trim(),
];

module.exports = { createPatientRules, updatePatientRules, searchRules };
