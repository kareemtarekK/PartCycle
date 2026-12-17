import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { signToken, publicUser, requireAuth } from '../auth.js';
import { asyncHandler, HttpError, isEmail } from '../utils.js';

const router = Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      throw new HttpError(400, 'Please enter your name.');
    }
    if (!isEmail(email)) {
      throw new HttpError(400, 'Please enter a valid email address.');
    }
    if (!password || String(password).length < 6) {
      throw new HttpError(400, 'Password must be at least 6 characters.');
    }

    const exists = await query('SELECT id FROM users WHERE lower(email) = lower($1)', [
      String(email).trim(),
    ]);
    if (exists.rows[0]) {
      throw new HttpError(409, 'An account with this email already exists.');
    }

    const hash = await bcrypt.hash(String(password), 10);
    const { rows } = await query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role, created_at`,
      [String(name).trim(), String(email).trim(), hash]
    );

    const user = rows[0];
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      throw new HttpError(400, 'Email and password are required.');
    }

    const { rows } = await query('SELECT * FROM users WHERE lower(email) = lower($1)', [
      String(email).trim(),
    ]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
      throw new HttpError(401, 'Wrong email or password.');
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: publicUser(req.user) });
  })
);

export default router;
