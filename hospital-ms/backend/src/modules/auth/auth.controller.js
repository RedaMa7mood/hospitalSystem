const { register, login, getMe } = require('./auth.service');
const { sendSuccess, sendError } = require('../../utils/response');

const registerHandler = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const result = await register({ name, email, password, role });
    return sendSuccess(res, result, 'User registered successfully.', 201);
  } catch (err) {
    next(err);
  }
};

const loginHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await login({ email, password });
    return sendSuccess(res, result, 'Login successful.');
  } catch (err) {
    next(err);
  }
};

const getMeHandler = async (req, res, next) => {
  try {
    const user = await getMe(req.user.id);
    return sendSuccess(res, user, 'Profile fetched.');
  } catch (err) {
    next(err);
  }
};

module.exports = { registerHandler, loginHandler, getMeHandler };
