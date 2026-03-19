require('dotenv').config();
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const QRCodeLib = require('qrcode');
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
  cookie: { maxAge: 1000 * 60 * 60 * 8 }
}));

// ─── Multer ───────────────────────────────────────────────────────────────────
const uploadFields = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      if (file.fieldname === 'photo') cb(null, 'public/uploads/photos/');
      else cb(null, 'public/uploads/audio/');
    },
    filename: (req, file, cb) => {
      cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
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
app.get('/', (req, res) => res.redirect('/admin'));

app.get('/profile/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'profile.html'));
});

// API: Get profile data (increments scan counter)
app.get('/api/profile/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Perfil no encontrado' });
  if (user.status === 'inactive') return res.status(403).json({ error: 'Perfil inactivo' });
  db.prepare('UPDATE users SET scan_count = scan_count + 1, last_scanned_at = CURRENT_TIMESTAMP WHERE id = ?').run(req.params.id);
  res.json(user);
});

// API: Generate QR code as PNG — server-side, no external CDN
app.get('/api/qr/:id', async (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).end();
  const profileUrl = `${req.protocol}://${req.get('host')}/profile/${user.id}`;
  try {
    const buffer = await QRCodeLib.toBuffer(profileUrl, {
      width: 260,
      margin: 2,
      color: { dark: '#00695C', light: '#FFFFFF' },
      errorCorrectionLevel: 'M'
    });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buffer);
  } catch {
    res.status(500).end();
  }
});

// ─── Admin Auth ───────────────────────────────────────────────────────────────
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

// Change admin password
app.post('/api/admin/change-password', requireAuth, (req, res) => {
  const { current, newPassword } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(req.session.adminId);
  if (!bcrypt.compareSync(current, admin.password)) {
    return res.status(400).json({ error: 'Contraseña actual incorrecta' });
  }
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres' });
  }
  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE admins SET password = ? WHERE id = ?').run(hash, req.session.adminId);
  res.json({ success: true });
});

// ─── Admin Pages ──────────────────────────────────────────────────────────────
app.get('/admin', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

app.get('/admin/new', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'form.html'));
});

app.get('/admin/edit/:id', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'form.html'));
});

// ─── Admin API — Groups ───────────────────────────────────────────────────────
app.get('/api/admin/groups', requireAuth, (req, res) => {
  const groups = db.prepare(`
    SELECT g.*, COUNT(u.id) as user_count
    FROM groups g LEFT JOIN users u ON u.group_id = g.id
    GROUP BY g.id ORDER BY g.created_at DESC
  `).all();
  res.json(groups);
});

app.post('/api/admin/groups', requireAuth, (req, res) => {
  const { name, description, color } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Nombre requerido' });
  const id = uuidv4();
  db.prepare('INSERT INTO groups (id, name, description, color) VALUES (?, ?, ?, ?)').run(
    id, name.trim(), description || null, color || '#00897B'
  );
  res.json({ success: true, id });
});

app.put('/api/admin/groups/:id', requireAuth, (req, res) => {
  const { name, description, color } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Nombre requerido' });
  const g = db.prepare('SELECT id FROM groups WHERE id = ?').get(req.params.id);
  if (!g) return res.status(404).json({ error: 'Grupo no encontrado' });
  db.prepare('UPDATE groups SET name=?, description=?, color=? WHERE id=?').run(
    name.trim(), description || null, color || '#00897B', req.params.id
  );
  res.json({ success: true });
});

app.delete('/api/admin/groups/:id', requireAuth, (req, res) => {
  db.prepare('UPDATE users SET group_id = NULL WHERE group_id = ?').run(req.params.id);
  db.prepare('DELETE FROM groups WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ─── Admin API — Users ────────────────────────────────────────────────────────
app.get('/api/admin/users', requireAuth, (req, res) => {
  const users = db.prepare(`
    SELECT u.id, u.name, u.blood_type, u.photo_url, u.contact1_name, u.contact1_phone,
           u.contact2_name, u.contact2_phone, u.status, u.scan_count, u.last_scanned_at,
           u.created_at, u.group_id, g.name as group_name, g.color as group_color
    FROM users u LEFT JOIN groups g ON u.group_id = g.id
    ORDER BY u.created_at DESC
  `).all();
  res.json(users);
});

app.get('/api/admin/users/:id', requireAuth, (req, res) => {
  const user = db.prepare(`
    SELECT u.*, g.name as group_name, g.color as group_color
    FROM users u LEFT JOIN groups g ON u.group_id = g.id
    WHERE u.id = ?
  `).get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(user);
});

// Print-friendly profile page (public, no auth)
app.get('/print/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'print.html'));
});

app.post('/api/admin/users', requireAuth, uploadFields.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'audio', maxCount: 1 }
]), (req, res) => {
  const id = uuidv4();
  const { name, birth_date, blood_type, allergies, conditions, medications, notes,
          contact1_name, contact1_phone, contact2_name, contact2_phone,
          organ_donor, emergency_action, doctor_name, doctor_phone,
          insurance_name, insurance_number, group_id } = req.body;
  const photo_url = req.files?.photo ? `/uploads/photos/${req.files.photo[0].filename}` : null;
  const audio_url = req.files?.audio ? `/uploads/audio/${req.files.audio[0].filename}` : null;

  db.prepare(`
    INSERT INTO users (id, name, birth_date, blood_type, allergies, conditions, medications, notes,
                       photo_url, audio_url, contact1_name, contact1_phone, contact2_name, contact2_phone,
                       organ_donor, emergency_action, doctor_name, doctor_phone, insurance_name, insurance_number,
                       group_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, birth_date, blood_type, allergies, conditions, medications, notes,
         photo_url, audio_url, contact1_name, contact1_phone, contact2_name, contact2_phone,
         organ_donor ? 1 : 0, emergency_action, doctor_name, doctor_phone, insurance_name, insurance_number,
         group_id || null);

  res.json({ success: true, id });
});

app.put('/api/admin/users/:id', requireAuth, uploadFields.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'audio', maxCount: 1 }
]), (req, res) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Usuario no encontrado' });

  const { name, birth_date, blood_type, allergies, conditions, medications, notes,
          contact1_name, contact1_phone, contact2_name, contact2_phone,
          organ_donor, emergency_action, doctor_name, doctor_phone,
          insurance_name, insurance_number, group_id } = req.body;
  const photo_url = req.files?.photo ? `/uploads/photos/${req.files.photo[0].filename}` : existing.photo_url;
  const audio_url = req.files?.audio ? `/uploads/audio/${req.files.audio[0].filename}` : existing.audio_url;

  db.prepare(`
    UPDATE users SET name=?, birth_date=?, blood_type=?, allergies=?, conditions=?, medications=?,
                     notes=?, photo_url=?, audio_url=?, contact1_name=?, contact1_phone=?,
                     contact2_name=?, contact2_phone=?, organ_donor=?, emergency_action=?,
                     doctor_name=?, doctor_phone=?, insurance_name=?, insurance_number=?,
                     group_id=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?
  `).run(name, birth_date, blood_type, allergies, conditions, medications, notes,
         photo_url, audio_url, contact1_name, contact1_phone, contact2_name, contact2_phone,
         organ_donor ? 1 : 0, emergency_action, doctor_name, doctor_phone,
         insurance_name, insurance_number, group_id || null, req.params.id);

  res.json({ success: true });
});

// Toggle active/inactive
app.patch('/api/admin/users/:id/status', requireAuth, (req, res) => {
  const user = db.prepare('SELECT status FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'No encontrado' });
  const newStatus = user.status === 'active' ? 'inactive' : 'active';
  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(newStatus, req.params.id);
  res.json({ success: true, status: newStatus });
});

app.delete('/api/admin/users/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏥 NFC Medical Bracelet App → http://localhost:${PORT}`);
  console.log(`📋 Admin: http://localhost:${PORT}/admin`);
  console.log(`🔑 admin / admin123\n`);
});
