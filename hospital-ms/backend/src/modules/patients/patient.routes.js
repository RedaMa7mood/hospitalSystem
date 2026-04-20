const express = require('express');
const router = express.Router();
const ctrl = require('./patient.controller');
const { createPatientRules, updatePatientRules, searchRules } = require('./patient.validator');
const validate = require('../../middleware/validate');
const { authenticate, authorize } = require('../../middleware/auth');

// All routes require authentication
router.use(authenticate);

// GET /api/patients?q=search_term
router.get('/', searchRules, validate, ctrl.getAll);

// GET /api/patients/:id
router.get('/:id', ctrl.getOne);

// POST /api/patients  — admin or doctor
router.post('/', authorize('admin', 'doctor'), createPatientRules, validate, ctrl.create);

// PUT /api/patients/:id  — admin or doctor
router.put('/:id', authorize('admin', 'doctor'), updatePatientRules, validate, ctrl.update);

// DELETE /api/patients/:id  — admin only
router.delete('/:id', authorize('admin'), ctrl.remove);

module.exports = router;
