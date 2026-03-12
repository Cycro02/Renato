require('dotenv').config();
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'nfc-medical-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8 } // 8 hours
}));

// ─── Multer Storage ───────────────────────────────────────────────────────────
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads/photos/'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const audioStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads/audio/'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const uploadPhoto = multer({
  storage: photoStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Solo se permiten imágenes'));
  }
});

const uploadAudio = multer({
  storage: audioStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) cb(null, true);
    else cb(new Error('Solo se permiten archivos de audio'));
  }
});

const uploadFields = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      if (file.fieldname === 'photo') cb(null, 'public/uploads/photos/');
      else cb(null, 'public/uploads/audio/');
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${uuidv4()}${ext}`);
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }
});

// ─── Auth Middleware ──────────────────────────────────────────────────────────
function requireAuth(req, res, next) {
  if (req.session && req.session.adminId) return next();
  res.redirect('/admin/login');
}

// ─── Public Routes ────────────────────────────────────────────────────────────

// Root → Admin dashboard
app.get('/', (req, res) => {
  res.redirect('/admin');
});

// Public medical profile (NFC scan destination)
app.get('/profile/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'profile.html'));
});

// API: Get profile data
app.get('/api/profile/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Perfil no encontrado' });
  res.json(user);
});

// ─── Admin Auth Routes ────────────────────────────────────────────────────────
app.get('/admin/login', (req, res) => {
  if (req.session.adminId) return res.redirect('/admin');
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.post('/admin/login', (req, res) => {
  const { username, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return res.status(401).json({ error: 'Credenciales incorrectas' });
  }
  req.session.adminId = admin.id;
  req.session.username = admin.username;
  res.json({ success: true });
});

app.post('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// ─── Admin Dashboard ──────────────────────────────────────────────────────────
app.get('/admin', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

// API: Get all users
app.get('/api/admin/users', requireAuth, (req, res) => {
  const users = db.prepare('SELECT id, name, blood_type, photo_url, contact1_name, contact1_phone, contact2_name, contact2_phone, created_at FROM users ORDER BY created_at DESC').all();
  res.json(users);
});

// ─── Admin CRUD ───────────────────────────────────────────────────────────────

// New user form
app.get('/admin/new', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'form.html'));
});

// Edit user form
app.get('/admin/edit/:id', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'form.html'));
});

// API: Get single user for edit
app.get('/api/admin/users/:id', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(user);
});

// Create user
app.post('/api/admin/users', requireAuth, uploadFields.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'audio', maxCount: 1 }
]), (req, res) => {
  const id = uuidv4();
  const {
    name, birth_date, blood_type, allergies, conditions,
    medications, notes, contact1_name, contact1_phone,
    contact2_name, contact2_phone
  } = req.body;

  const photo_url = req.files?.photo ? `/uploads/photos/${req.files.photo[0].filename}` : null;
  const audio_url = req.files?.audio ? `/uploads/audio/${req.files.audio[0].filename}` : null;

  db.prepare(`
    INSERT INTO users (id, name, birth_date, blood_type, allergies, conditions, medications, notes, photo_url, audio_url, contact1_name, contact1_phone, contact2_name, contact2_phone)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, birth_date, blood_type, allergies, conditions, medications, notes, photo_url, audio_url, contact1_name, contact1_phone, contact2_name, contact2_phone);

  res.json({ success: true, id });
});

// Update user
app.put('/api/admin/users/:id', requireAuth, uploadFields.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'audio', maxCount: 1 }
]), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Usuario no encontrado' });

  const {
    name, birth_date, blood_type, allergies, conditions,
    medications, notes, contact1_name, contact1_phone,
    contact2_name, contact2_phone
  } = req.body;

  const photo_url = req.files?.photo ? `/uploads/photos/${req.files.photo[0].filename}` : existing.photo_url;
  const audio_url = req.files?.audio ? `/uploads/audio/${req.files.audio[0].filename}` : existing.audio_url;

  db.prepare(`
    UPDATE users SET name=?, birth_date=?, blood_type=?, allergies=?, conditions=?, medications=?, notes=?, photo_url=?, audio_url=?, contact1_name=?, contact1_phone=?, contact2_name=?, contact2_phone=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?
  `).run(name, birth_date, blood_type, allergies, conditions, medications, notes, photo_url, audio_url, contact1_name, contact1_phone, contact2_name, contact2_phone, id);

  res.json({ success: true });
});

// Delete user
app.delete('/api/admin/users/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏥 NFC Medical Bracelet App running on http://localhost:${PORT}`);
  console.log(`📋 Admin panel: http://localhost:${PORT}/admin`);
  console.log(`🔑 Default credentials: admin / admin123\n`);
});
