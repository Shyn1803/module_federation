import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { hashSync, compareSync } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, schema } from '../../../db';

const JWT_SECRET = process.env.JWT_SECRET || 'pbc-ecommerce-secret-key-dev';
const router = Router();

router.post('/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      res.status(400).json({ error: 'email, password, and name are required' });
      return;
    }

    const existing = await db.query.users.findFirst({
      where: eq(schema.users.email, email),
    });
    if (existing) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    const id = uuidv4();
    await db.insert(schema.users).values({
      id,
      email,
      passwordHash: hashSync(password, 10),
      name,
      role: 'user',
      createdAt: new Date(),
    });

    const token = jwt.sign({ userId: id, email, role: 'user', name }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id, email, name, role: 'user' } });
  } catch (error) {
    console.error('[Auth] Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'email and password are required' });
      return;
    }

    const user = await db.query.users.findFirst({
      where: eq(schema.users.email, email),
    });
    if (!user || !compareSync(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' },
    );
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error) {
    console.error('[Auth] Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const decoded = jwt.verify(authHeader.slice(7), JWT_SECRET) as {
      userId: string; email: string; role: string; name: string;
    };

    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, decoded.userId),
    });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

router.get('/auth/users', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const decoded = jwt.verify(authHeader.slice(7), JWT_SECRET) as { role: string };
    if (decoded.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    const allUsers = await db.query.users.findMany({
      columns: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    res.json(allUsers);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
