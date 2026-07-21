import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import db from '../database';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = Router();

// --- Schemas ---
const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(50),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['user', 'admin']).optional().default('user'),
});

const updateUserSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  username: z.string().min(3).max(50).optional(),
  password: z.string().min(6).max(128).optional(),
  role: z.enum(['user', 'admin']).optional(),
  is_active: z.boolean().optional(),
});

// All routes require authentication + admin
router.use(authenticate, requireAdmin);

// --- GET /api/users ---
router.get('/', (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search as string;

    let query = 'SELECT id, email, username, role, is_active, created_at, updated_at FROM users';
    let countQuery = 'SELECT COUNT(*) as total FROM users';
    const params: any[] = [];

    if (search) {
      const searchClause = ' WHERE (email LIKE ? OR username LIKE ?)';
      query += searchClause;
      countQuery += searchClause;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';

    const total = (db.prepare(countQuery).get(...params) as any).total;
    const users = db.prepare(query).all(...params, limit, offset);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('List users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// --- POST /api/users ---
router.post('/', validate(createUserSchema), (req: Request, res: Response) => {
  try {
    const { email, username, password, role } = req.body;

    const existing = db.prepare(
      'SELECT id FROM users WHERE email = ? OR username = ?'
    ).get(email, username);

    if (existing) {
      res.status(409).json({ error: 'User with this email or username already exists' });
      return;
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const result = db.prepare(
      'INSERT INTO users (email, username, password_hash, role) VALUES (?, ?, ?, ?)'
    ).run(email, username, passwordHash, role);

    const newUser = db.prepare(
      'SELECT id, email, username, role, is_active, created_at FROM users WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json({ user: newUser });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// --- PUT /api/users/:id ---
router.put('/:id', validate(updateUserSchema), (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (updates.email || updates.username) {
      const conflict = db.prepare(
        'SELECT id FROM users WHERE (email = ? OR username = ?) AND id != ?'
      ).get(updates.email || '', updates.username || '', id);
      if (conflict) {
        res.status(409).json({ error: 'Email or username already in use' });
        return;
      }
    }

    const fields: string[] = [];
    const values: any[] = [];

    if (updates.email) { fields.push('email = ?'); values.push(updates.email); }
    if (updates.username) { fields.push('username = ?'); values.push(updates.username); }
    if (updates.role) { fields.push('role = ?'); values.push(updates.role); }
    if (updates.is_active !== undefined) { fields.push('is_active = ?'); values.push(updates.is_active ? 1 : 0); }
    if (updates.password) {
      fields.push('password_hash = ?');
      values.push(bcrypt.hashSync(updates.password, 10));
    }

    if (fields.length === 0) {
      res.status(400).json({ error: 'No fields to update' });
      return;
    }

    fields.push('updated_at = datetime(\'now\')');
    values.push(id);

    db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);

    const updated = db.prepare(
      'SELECT id, email, username, role, is_active, created_at, updated_at FROM users WHERE id = ?'
    ).get(id);

    res.json({ user: updated });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// --- DELETE /api/users/:id ---
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Prevent self-deletion
    if (parseInt(id) === req.user!.userId) {
      res.status(400).json({ error: 'Cannot delete your own account' });
      return;
    }

    const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

export default router;
