# 🚀 BARBERSHOP QUEUE SYSTEM - FREE DEPLOYMENT GUIDE

## ⚡ FREE STACK
- **Frontend**: Vercel (Free tier - unlimited deployments)
- **Backend**: Render.com (Free tier - auto-sleeps after 15min inactivity)
- **Database**: Supabase (Free - 500MB storage, PostgreSQL)
- **Auth**: Supabase Auth (Built-in)
- **Real-time**: Supabase Realtime WebSockets

---

## 📋 STEP 1: CREATE FREE ACCOUNTS (5 MIN)

### 1.1 Supabase (Database)
```
1. Go to: https://supabase.com
2. Click "Start your project"
3. Sign up with GitHub or Email
4. Create new project:
   - Name: barbershop-queue
   - Region: (closest to you)
   - Password: (save this!)
5. Wait for database to initialize (2-3 minutes)
6. Go to Project Settings → API Keys
   - Copy: SUPABASE_URL
   - Copy: SUPABASE_ANON_KEY
```

### 1.2 Render.com (Backend)
```
1. Go to: https://render.com
2. Sign up with GitHub
3. Connect your GitHub account
4. Skip for now (we'll create service after pushing code)
```

### 1.3 Vercel (Frontend)
```
1. Go to: https://vercel.com
2. Sign up with GitHub
3. Connect GitHub account
4. Skip for now (we'll deploy after code setup)
```

---

## 🗄️ STEP 2: SETUP DATABASE (10 MIN)

Go to Supabase Dashboard → SQL Editor → Create Tables:

```sql
-- USERS TABLE
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  password_hash TEXT,
  role TEXT CHECK (role IN ('admin', 'barber', 'client')) DEFAULT 'client',
  name TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- BARBERS TABLE
CREATE TABLE barbers (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT CHECK (status IN ('available', 'busy', 'break', 'offline')) DEFAULT 'offline',
  current_client_id BIGINT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- SERVICES TABLE
CREATE TABLE services (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  estimated_duration INT,
  price INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- QUEUE TABLE
CREATE TABLE queue_clients (
  id BIGSERIAL PRIMARY KEY,
  position INT,
  phone TEXT NOT NULL,
  name TEXT NOT NULL,
  service_id BIGINT REFERENCES services(id),
  barber_id BIGINT REFERENCES barbers(id),
  status TEXT CHECK (status IN ('waiting', 'called', 'confirmed', 'completed', 'declined')) DEFAULT 'waiting',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- QUEUE HISTORY
CREATE TABLE queue_history (
  id BIGSERIAL PRIMARY KEY,
  client_id BIGINT REFERENCES queue_clients(id),
  barber_id BIGINT REFERENCES barbers(id),
  service_id BIGINT REFERENCES services(id),
  wait_time INT,
  service_time INT,
  completed_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_clients ENABLE ROW LEVEL SECURITY;

-- Create basic RLS policies (allow all for now, restrict later)
CREATE POLICY "Enable read access for all" ON queue_clients
  FOR SELECT USING (true);
```

---

## 💻 STEP 3: DOWNLOAD & SETUP LOCAL CODE

```bash
# 1. Create project folder
mkdir barbershop-app
cd barbershop-app

# 2. Initialize Git
git init
git config user.email "you@example.com"
git config user.name "Your Name"

# 3. Download files (all files will be provided)
# Create the following structure:
# barbershop-app/
# ├── frontend/
# ├── backend/
# ├── .gitignore
# └── README.md
```

---

## 🔌 STEP 4: BACKEND DEPLOYMENT (Render.com)

### 4.1 Push Code to GitHub
```bash
git add .
git commit -m "Initial barbershop app commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/barbershop-app.git
git push -u origin main
```

### 4.2 Deploy to Render
```
1. Go to render.com Dashboard
2. Click "New +" → "Web Service"
3. Select your GitHub repo
4. Settings:
   - Name: barbershop-backend
   - Environment: Node
   - Build Command: cd backend && npm install
   - Start Command: cd backend && npm start
   - Plan: Free
5. Add Environment Variables:
   - DATABASE_URL: postgres://...@db.supabase.co/...
   - SUPABASE_URL: (from Supabase)
   - SUPABASE_KEY: (from Supabase)
   - JWT_SECRET: (generate random string)
6. Click "Create Web Service"
```

Backend will be live at: `https://barbershop-backend.onrender.com`

---

## 🎨 STEP 5: FRONTEND DEPLOYMENT (Vercel)

### 5.1 Push Updated Code
```bash
# Update frontend/.env.local with backend URL
echo "VITE_API_URL=https://barbershop-backend.onrender.com" > frontend/.env.local
git add .
git commit -m "Add production API URL"
git push
```

### 5.2 Deploy to Vercel
```
1. Go to vercel.com Dashboard
2. Click "Import Project"
3. Select your GitHub repo
4. Configure:
   - Framework: Vite
   - Root Directory: ./frontend
   - Build Command: npm run build
   - Environment Variables:
     - VITE_API_URL: https://barbershop-backend.onrender.com
     - VITE_SUPABASE_URL: (from Supabase)
     - VITE_SUPABASE_KEY: (from Supabase)
5. Click "Deploy"
```

Frontend will be live at: `https://barbershop-app.vercel.app`

---

## 🌐 STEP 6: CONNECT EVERYTHING

### 6.1 Update Environment Variables

**Frontend (.env.local):**
```
VITE_API_URL=https://barbershop-backend.onrender.com
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_KEY=your_anon_key
```

**Backend (.env):**
```
DATABASE_URL=postgresql://user:password@db.supabase.co:5432/postgres
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_anon_key
JWT_SECRET=your-secret-key-123
NODE_ENV=production
CORS_ORIGIN=https://barbershop-app.vercel.app
```

---

## 🎯 STEP 7: TEST YOUR APP

### URLs After Deployment:
```
🎨 Frontend:  https://barbershop-app.vercel.app
🔌 Backend:   https://barbershop-backend.onrender.com
🗄️  Database:  Supabase Console
```

### Test Accounts (Create in Supabase):
```
Admin:
  Email: admin@barbershop.com
  Password: admin123
  Role: admin

Barber 1:
  Email: barber1@barbershop.com
  Password: barber123
  Role: barber

Client (Test QR):
  Phone: +1234567890
```

---

## ⚙️ STEP 8: QR CODE SETUP

### Generate QR Codes for Your Barbershop:
```
1. Log in as Admin
2. Go to Admin Console → QR Codes
3. Click "Generate QR Code"
4. Download and print
5. Place at barbershop entrance
```

QR Code URL format:
```
https://barbershop-app.vercel.app/queue/join?shop=haircut
```

---

## 🔧 TROUBLESHOOTING

### Backend Takes Long to Start (Cold Start)
**Problem**: First request takes 30+ seconds
**Solution**: Free Render plan sleeps after inactivity
- Upgrade to Hobby plan ($7/month) OR
- Use UptimeRobot.com (free) to ping backend every 5 minutes

### Database Connection Error
**Solution**: Check DATABASE_URL format
```
postgresql://user:password@db.supabase.co:5432/postgres
```

### CORS Errors
**Solution**: Verify CORS_ORIGIN in backend matches your Vercel URL
```
CORS_ORIGIN=https://barbershop-app.vercel.app
```

### Vercel Won't Deploy
**Solution**: Make sure build command is correct
```
cd frontend && npm run build
```

---

## 📊 MONITORING (FREE TOOLS)

### Uptime Monitoring
- **Uptime Robot**: https://uptimerobot.com (free)
- Ping backend every 5 min to prevent cold starts

### Error Tracking
- **Sentry**: https://sentry.io (free tier)
- Add to frontend & backend for error monitoring

### Analytics
- **Vercel Analytics**: Built-in, free
- **Google Analytics**: Add to frontend

---

## 💾 BACKUP & UPDATES

### Database Backups
```
Supabase → Database → Backups (auto daily)
```

### Update Code
```bash
git add .
git commit -m "Update description"
git push
# Automatically redeploys on Vercel & Render
```

---

## 🚀 NEXT STEPS

1. ✅ Create all 3 free accounts
2. ✅ Setup Supabase database with SQL
3. ✅ Download all code files
4. ✅ Push to GitHub
5. ✅ Deploy backend to Render
6. ✅ Deploy frontend to Vercel
7. ✅ Generate QR codes
8. ✅ Test everything

**Total Setup Time**: ~30 minutes
**Cost**: FREE (until you scale)

---

## 📈 UPGRADE PATH (When You Need It)

```
Current (FREE):
- Vercel: 100GB bandwidth/month
- Render: Auto-sleeps backend
- Supabase: 500MB storage, 2M query/month

Upgrade to PAID ($20-30/month):
- Vercel Pro: Priority support
- Render Hobby: Always-on backend ($7/month)
- Supabase Pro: 8GB storage ($25/month)
```

---

**Questions?** Check the code documentation in each folder.
