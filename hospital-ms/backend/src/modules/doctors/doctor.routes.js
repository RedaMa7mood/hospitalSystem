const express = require('express');
const router = express.Router();
const ctrl = require('./doctor.controller');
const { createDoctorRules, updateDoctorRules } = require('./doctor.validator');
const validate = require('../../middleware/validate');
const { authenticate, authorize } = require('../../middleware/auth');

router.use(authenticate);

// GET /api/doctors
router.get('/', ctrl.getAll);

// GET /api/doctors/:id
router.get('/:id', ctrl.getOne);

// POST /api/doctors  — admin only
router.post('/', authorize('admin'), createDoctorRules, validate, ctrl.create);

// PUT /api/doctors/:id  — admin only
router.put('/:id', authorize('admin'), updateDoctorRules, validate, ctrl.update);

module.exports = router;
