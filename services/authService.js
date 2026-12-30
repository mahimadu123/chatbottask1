const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const User = require('../models/User');

async function signupUser({ name, email, phone, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = phone.trim();

  const existing = await User.findOne({
    where: {
      [Op.or]: [{ email: normalizedEmail }, { phone: normalizedPhone }]
    }
  });

  if (existing) {
    const err = new Error('User with this email or phone number already exists.');
    err.statusCode = 409;
    throw err;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: normalizedPhone,
    password: hashedPassword
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone
  };
}

async function loginUser({ identifier, password }) {
  const cleanIdentifier = identifier.trim();
  const lookupValue = cleanIdentifier.includes('@')
    ? cleanIdentifier.toLowerCase()
    : cleanIdentifier;

  const user = await User.findOne({
    where: {
      [Op.or]: [{ email: lookupValue }, { phone: lookupValue }]
    }
  });

  if (!user) {
    const err = new Error('Invalid email/phone or password.');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const err = new Error('Invalid email/phone or password.');
    err.statusCode = 401;
    throw err;
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email, phone: user.phone },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone
    }
  };
}

module.exports = { signupUser, loginUser };
