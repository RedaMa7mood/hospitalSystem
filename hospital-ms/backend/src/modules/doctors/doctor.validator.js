const { body } = require('express-validator');

const createDoctorRules = [
  body('first_name').trim().notEmpty().withMessage('First name is required'),
  body('last_name').trim().notEmpty().withMessage('Last name is required'),
  body('specialization').trim().notEmpty().withMessage('Specialization is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').optional().trim(),
  body('schedule_days').optional().trim(),
  body('consultation_fee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Fee must be a positive number'),
];

const updateDoctorRules = [
  body('first_name').optional().trim().notEmpty(),
  body('last_name').optional().trim().notEmpty(),
  body('specialization').optional().trim().notEmpty(),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim(),
  body('schedule_days').optional().trim(),
  body('consultation_fee').optional().isFloat({ min: 0 }),
  body('is_available').optional().isBoolean(),
];

module.exports = { createDoctorRules, updateDoctorRules };
