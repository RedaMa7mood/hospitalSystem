const { body } = require('express-validator');

const bookAppointmentRules = [
  body('patient_id').isInt({ min: 1 }).withMessage('Valid patient ID is required'),
  body('doctor_id').isInt({ min: 1 }).withMessage('Valid doctor ID is required'),
  body('appointment_date').isDate().withMessage('Valid date is required (YYYY-MM-DD)'),
  body('appointment_time')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Valid time is required (HH:MM)'),
  body('reason').optional().trim(),
  body('notes').optional().trim(),
];

module.exports = { bookAppointmentRules };
