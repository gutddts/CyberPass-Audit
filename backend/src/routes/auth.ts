import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import db from '../database';
import { config } from '../config';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

// --- Schemas ---
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(50),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// --- POST /api/auth/seed-admin ---
router.post('/seed-admin', (_req: Request, res: Response) => {
  try {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@cyberpass.local');
    if (existing) {
      res.json({ message: 'Admin user already exists' });
      return;
    }

    const passwordHash = bcrypt.hashSync('Admin123!', 12);
    db.prepare(
      'INSERT INTO users (email, username, password_hash, role) VALUES (?, ?, ?, ?)'
    ).run('admin@cyberpass.local', 'admin', passwordHash, 'admin');

    res.status(201).json({
      message: 'Admin user created',
      credentials: {
        email: 'admin@cyberpass.local',
        password: 'Admin123!',
      },
    });
  } catch (error) {
    console.error('Seed admin error:', error);
    res.status(500).json({ error: 'Failed to seed admin user' });
  }
});

// --- POST /api/auth/register ---
router.post('/register', validate(registerSchema), (req: Request, res: Response) => {
  try {
    const { email, username, password } = req.body;

    // Check for existing user
    const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(email, username);
    if (existing) {
      res.status(409).json({ error: 'User with this email or username already exists' });
      return;
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const result = db.prepare(
      'INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)'
    ).run(email, username, passwordHash);

    const token = jwt.sign(
      { userId: result.lastInsertRowid, email, role: 'user' },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: result.lastInsertRowid,
        email,
        username,
        role: 'user',
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// --- POST /api/auth/login ---
router.post('/login', validate(loginSchema), (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = db.prepare(
      'SELECT id, email, username, password_hash, role, is_active FROM users WHERE email = ?'
    ).get(email) as any;

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (!user.is_active) {
      res.status(403).json({ error: 'Account is deactivated' });
      return;
    }

    const isValid = bcrypt.compareSync(password, user.password_hash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRES_IN }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// --- GET /api/auth/me ---
router.get('/me', authenticate, (req: Request, res: Response) => {
  try {
    const user = db.prepare(
      'SELECT id, email, username, role, is_active, created_at, updated_at FROM users WHERE id = ?'
    ).get(req.user!.userId) as any;

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

export default router;
