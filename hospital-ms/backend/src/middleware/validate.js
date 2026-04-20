const { validationResult } = require('express-validator');
const { sendError } = require('../utils/response');

/**
 * Middleware to check express-validator results.
 * Returns 422 with structured error list if any validations fail.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 'Validation failed', 422, errors.array());
  }
  next();
};

module.exports = validate;
