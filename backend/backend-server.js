import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import { createClient } from '@supabase/supabase-js';
import QRCode from 'qrcode';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());

// CORS - Allow production domains + all Vercel preview/deployment URLs
const allowedOrigins = [
  'https://barberms.com',
  'https://www.barberms.com',
  'http://localhost:3000',
  process.env.CORS_ORIGIN
].filter(Boolean);

// Matches any *.vercel.app subdomain (covers every preview/deployment URL automatically)
const vercelPreviewRegex = /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/;

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman, server-to-server)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin) || vercelPreviewRegex.test(origin)) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());

// Supabase Client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// ============================
// AUTHENTICATION MIDDLEWARE
// ============================

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ============================
// AUTH ENDPOINTS
// ============================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, phone, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const { data, error } = await supabase
      .from('users')
      .insert([{
        email,
        password_hash: hashedPassword,
        name,
        phone,
        role: role || 'client'
      }])
      .select()
      .single();

    if (error) throw error;

    const token = jwt.sign(
      { id: data.id, email: data.email, role: data.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      user: { id: data.id, email: data.email, role: data.role },
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============================
// ADMIN ENDPOINTS
// ============================

app.post('/api/admin/barbers', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { email, password, name, phone } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert([{
        email,
        password_hash: hashedPassword,
        name,
        phone,
        role: 'barber'
      }])
      .select()
      .single();

    if (userError) throw userError;

    const { data: barber, error: barberError } = await supabase
      .from('barbers')
      .insert([{
        user_id: user.id,
        name,
        status: 'offline'
      }])
      .select()
      .single();

    if (barberError) throw barberError;

    res.status(201).json({
      success: true,
      barber: { id: barber.id, name: barber.name, status: barber.status }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/barbers', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { data, error } = await supabase
      .from('barbers')
      .select('*, users(name, email, phone)');

    if (error) throw error;

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/admin/barbers/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { status } = req.body;
    const { id } = req.params;

    const { data, error } = await supabase
      .from('barbers')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, barber: data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/barbers/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { id } = req.params;

    const { data: barber } = await supabase
      .from('barbers')
      .select('user_id')
      .eq('id', id)
      .single();

    await supabase.from('barbers').delete().eq('id', id);

    if (barber) {
      await supabase.from('users').delete().eq('id', barber.user_id);
    }

    res.json({ success: true, message: 'Barber deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/qr-code', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const qrId = uuidv4();
    const qrUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/queue/join?code=${qrId}`;

    const qrCode = await QRCode.toDataURL(qrUrl);

    res.json({
      success: true,
      qrId,
      qrUrl,
      qrCode,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================
// QUEUE ENDPOINTS
// ============================

app.post('/api/queue/enroll', async (req, res) => {
  try {
    const { name, phone, serviceId } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone required' });
    }

    const { data: queue } = await supabase
      .from('queue_clients')
      .select('position', { count: 'exact' })
      .eq('status', 'waiting')
      .order('position', { ascending: false })
      .limit(1);

    const nextPosition = (queue?.[0]?.position || 0) + 1;

    const { data, error } = await supabase
      .from('queue_clients')
      .insert([{
        name,
        phone,
        service_id: serviceId,
        position: nextPosition,
        status: 'waiting'
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      client: data,
      message: `You are #${nextPosition} in line. People ahead: ${nextPosition - 1}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/queue', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('queue_clients')
      .select('*')
      .eq('status', 'waiting')
      .order('position', { ascending: true });

    if (error) throw error;

    res.json({
      totalWaiting: data.length,
      queue: data,
      avgWaitTime: Math.ceil((data.length * 20) / 60)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/queue/:clientId', async (req, res) => {
  try {
    const { clientId } = req.params;

    const { data, error } = await supabase
      .from('queue_clients')
      .select('*')
      .eq('id', clientId)
      .single();

    if (error) throw error;

    const { data: ahead } = await supabase
      .from('queue_clients')
      .select('id', { count: 'exact' })
      .eq('status', 'waiting')
      .lt('position', data.position);

    res.json({
      client: data,
      peopleAhead: ahead?.length || 0,
      estimatedWait: Math.ceil((ahead?.length || 0) * 20) + ' min'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/queue/:clientId/status', async (req, res) => {
  try {
    const { clientId } = req.params;
    const { status } = req.body;

    if (!['confirmed', 'declined', 'called'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const { data, error } = await supabase
      .from('queue_clients')
      .update({ status, updated_at: new Date() })
      .eq('id', clientId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      client: data,
      message: `Appointment ${status}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================
// BARBER ENDPOINTS
// ============================

app.get('/api/barber/next-client/:barberId', verifyToken, async (req, res) => {
  try {
    const { barberId } = req.params;

    const { data, error } = await supabase
      .from('queue_clients')
      .select('*')
      .eq('status', 'confirmed')
      .eq('barber_id', barberId)
      .order('position', { ascending: true })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    res.json({ client: data || null });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/barber/complete/:clientId', verifyToken, async (req, res) => {
  try {
    const { clientId } = req.params;

    const { data, error } = await supabase
      .from('queue_clients')
      .update({ status: 'completed' })
      .eq('id', clientId)
      .select()
      .single();

    if (error) throw error;

    await supabase.from('queue_history').insert([{
      client_id: clientId,
      barber_id: req.user.id,
      completed_at: new Date()
    }]);

    res.json({ success: true, message: 'Client completed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================
// HEALTH CHECK
// ============================

app.get('/health', (req, res) => {
  res.json({ status: 'Backend is running', timestamp: new Date() });
});

// ============================
// START SERVER
// ============================

app.listen(PORT, () => {
  console.log(`Barbershop Backend running on port ${PORT}`);
  console.log(`URL: http://localhost:${PORT}`);
});