const express = require('express');
const router = express.Router();
const ctrl = require('./billing.controller');
const { createBillRules } = require('./billing.validator');
const validate = require('../../middleware/validate');
const { authenticate, authorize } = require('../../middleware/auth');

router.use(authenticate);

// GET /api/bills?patient_id=
router.get('/', ctrl.getAll);

// GET /api/bills/:id
router.get('/:id', ctrl.getOne);

// POST /api/bills  — admin only
router.post('/', authorize('admin'), createBillRules, validate, ctrl.create);

// PATCH /api/bills/:id/pay  — admin only
router.patch('/:id/pay', authorize('admin'), ctrl.markPaid);

// PATCH /api/bills/:id/cancel  — admin only
router.patch('/:id/cancel', authorize('admin'), ctrl.cancel);

module.exports = router;
