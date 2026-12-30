const { signupUser, loginUser } = require('../services/authService');

async function signup(req, res) {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone, and password are required.' });
    }

    const user = await signupUser({ name, email, phone, password });
    return res.status(201).json({ message: 'Signup successful.', user });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ message: err.message || 'Internal server error.' });
  }
}

async function login(req, res) {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginId = identifier || email || phone;

    if (!loginId || !password) {
      return res.status(400).json({ message: 'Email/phone and password are required.' });
    }

    const result = await loginUser({ identifier: loginId, password });
    return res.status(200).json({
      message: 'Login successful.',
      token: result.token,
      user: result.user
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ message: err.message || 'Internal server error.' });
  }
}

module.exports = { signup, login };
