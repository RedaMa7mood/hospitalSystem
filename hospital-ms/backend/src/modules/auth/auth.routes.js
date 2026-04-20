const express = require('express');
const router = express.Router();
const { registerHandler, loginHandler, getMeHandler } = require('./auth.controller');
const { registerRules, loginRules } = require('./auth.validator');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');

// POST /api/auth/register
router.post('/register', registerRules, validate, registerHandler);

// POST /api/auth/login
router.post('/login', loginRules, validate, loginHandler);

// GET /api/auth/me  — protected
router.get('/me', authenticate, getMeHandler);

module.exports = router;
