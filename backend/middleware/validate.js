const { validationResult } = require('express-validator');

/**
 * Express middleware that checks express-validator results and returns 400 on failure.
 */
function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: errors[0].message,
    errors,
  });
}

module.exports = { validateRequest };
