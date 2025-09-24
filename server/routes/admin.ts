import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import supabaseAdmin from '../supabase';

const router = Router();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;
const ADMIN_PLAIN_PASSWORD = process.env.ADMIN_PLAIN_PASSWORD!;
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'change-this-secret';

// Create initial admin if not exists (call once)
router.post('/create-initial', async (req, res) => {
  try {
    if (!ADMIN_EMAIL || !ADMIN_PLAIN_PASSWORD) return res.status(400).json({ error: 'Admin credentials not configured' });

    const { data: existing } = await supabaseAdmin.from('admins').select('id').eq('email', ADMIN_EMAIL).limit(1).maybeSingle();
    if (existing) return res.json({ ok: true, message: 'Admin already exists' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(ADMIN_PLAIN_PASSWORD, salt);

    const { error } = await supabaseAdmin.from('admins').insert([{ email: ADMIN_EMAIL, password_hash: hash }]);
    if (error) return res.status(500).json({ error: error.message });

    return res.json({ ok: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });

    const { data, error } = await supabaseAdmin.from('admins').select('*').eq('email', email).limit(1).maybeSingle();
    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, data.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: data.id, email: data.email }, ADMIN_JWT_SECRET, { expiresIn: '12h' });
    return res.json({ token });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Middleware to protect routes
export function requireAdmin(req: any, res: any, next: any) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing authorization header' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Invalid authorization header' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, ADMIN_JWT_SECRET) as any;
    req.admin = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export default router;
