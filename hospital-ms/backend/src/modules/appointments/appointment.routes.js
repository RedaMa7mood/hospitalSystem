const express = require('express');
const router = express.Router();
const ctrl = require('./appointment.controller');
const { bookAppointmentRules } = require('./appointment.validator');
const validate = require('../../middleware/validate');
const { authenticate, authorize } = require('../../middleware/auth');

router.use(authenticate);

// GET /api/appointments?patient_id=&doctor_id=&status=
router.get('/', ctrl.getAll);

// GET /api/appointments/:id
router.get('/:id', ctrl.getOne);

// POST /api/appointments  — admin, doctor, patient
router.post('/', bookAppointmentRules, validate, ctrl.book);

// PATCH /api/appointments/:id/cancel
router.patch('/:id/cancel', ctrl.cancel);

// PATCH /api/appointments/:id/complete  — admin or doctor
router.patch('/:id/complete', authorize('admin', 'doctor'), ctrl.complete);

module.exports = router;
