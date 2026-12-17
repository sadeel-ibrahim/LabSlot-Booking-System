require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error('JWT_SECRET is missing in .env');

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'labslot',
  dateStrings: true,
});

const app = express();
app.use((req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  });
  return req.method === 'OPTIONS' ? res.sendStatus(204) : next();
});
app.use(express.json());

const fail = (status, message) => Object.assign(new Error(message), { status });
const h = (fn) => (req, res, next) => fn(req, res).catch(next);
const ROLES = ['user', 'supervisor', 'admin'];
const TYPES = ['Computer Lab', 'Smart Classroom'];
const isStaff = (u) => u.role === 'supervisor' || u.role === 'admin';

// ---------- Authentication & Authorization (FR-1, NFR-3) ----------
const auth = (req, res, next) => (async () => {
  let payload;
  try {
    payload = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET);
  } catch {
    throw fail(401, 'لازم تسجل دخول');
  }
  const [[user]] = await db.query('SELECT user_id, role FROM users WHERE user_id = ?', [payload.id]);
  if (!user) throw fail(401, 'المستخدم غير موجود');
  req.user = user;
})().then(() => next(), next);

const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(fail(403, 'ما عندك صلاحية'));

app.post('/auth/register', h(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || typeof password !== 'string' || password.length < 6)
    throw fail(400, 'الاسم والإيميل وكلمة سر (6 أحرف على الأقل) مطلوبين');
  const [r] = await db.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [String(name), String(email), await bcrypt.hash(password, 10)]);
  res.status(201).json({ user_id: r.insertId });
}));

app.post('/auth/login', h(async (req, res) => {
  const { email, password } = req.body || {};
  const [[u]] = await db.query('SELECT * FROM users WHERE email = ?', [String(email || '')]);
  if (!u || !(await bcrypt.compare(String(password || ''), u.password_hash)))
    throw fail(401, 'الإيميل أو كلمة السر غلط');
  res.json({
    token: jwt.sign({ id: u.user_id }, SECRET, { expiresIn: '1d' }),
    user: { user_id: u.user_id, name: u.name, role: u.role },
  });
}));

// ---------- Users (admin) ----------
app.get('/users', auth, allow('admin'), h(async (req, res) => {
  const [rows] = await db.query('SELECT user_id, name, email, role FROM users');
  res.json(rows);
}));

app.put('/users/:id', auth, allow('admin'), h(async (req, res) => {
  const { role } = req.body || {};
  if (!ROLES.includes(role)) throw fail(400, 'role: user أو supervisor أو admin');
  const [r] = await db.query('UPDATE users SET role = ? WHERE user_id = ?', [role, req.params.id]);
  if (!r.affectedRows) throw fail(404, 'المستخدم غير موجود');
  res.json({ ok: true });
}));

app.delete('/users/:id', auth, allow('admin'), h(async (req, res) => {
  const [r] = await db.query('DELETE FROM users WHERE user_id = ?', [req.params.id]);
  if (!r.affectedRows) throw fail(404, 'المستخدم غير موجود');
  res.json({ ok: true });
}));

// ---------- Validation (NFR-4) ----------
function parseSlot(src = {}) {
  const date = String(src.booking_date || '');
  const d = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(d) || d.toISOString().slice(0, 10) !== date)
    throw fail(400, 'booking_date بصيغة 2026-12-24');
  const time = (v) => {
    const m = /^([01]\d|2[0-3]):([0-5]\d)(:00)?$/.exec(String(v || ''));
    if (!m) throw fail(400, 'الوقت بصيغة 10:30');
    return `${m[1]}:${m[2]}:00`;
  };
  const start = time(src.start_time), end = time(src.end_time);
  if (start >= end) throw fail(400, 'وقت النهاية لازم يكون بعد البداية');
  return { date, start, end };
}

function bookingFields(body = {}) {
  const slot = parseSlot(body);
  const now = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const local = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())} ${p(now.getHours())}:${p(now.getMinutes())}:00`;
  if (`${slot.date} ${slot.start}` <= local) throw fail(400, 'ما بصير تحجز بوقت مضى');
  if (!Number.isInteger(body.room_id)) throw fail(400, 'room_id مطلوب');
  const purpose = String(body.purpose || '').trim();
  if (!purpose || purpose.length > 255) throw fail(400, 'purpose مطلوب (255 حرف كحد أقصى)');
  return { ...slot, room: body.room_id, purpose };
}

// ---------- Rooms: Search & Filtering (FR-2) + Management (FR-5) ----------
function roomFields(body = {}) {
  const { name, capacity, type, equipment = null } = body;
  if (!name || !Number.isInteger(capacity) || capacity < 1 || !TYPES.includes(type))
    throw fail(400, `name و capacity (رقم موجب) و type (${TYPES.join(' أو ')}) مطلوبين`);
  return [String(name), capacity, type, equipment];
}

app.get('/rooms', auth, h(async (req, res) => {
  const q = req.query, where = [], args = [];
  if (q.q) {
    where.push('(name LIKE ? OR equipment LIKE ?)');
    args.push(`%${q.q}%`, `%${q.q}%`);
  }
  if (q.type) { where.push('type = ?'); args.push(String(q.type)); }
  if (q.min_capacity) {
    const n = Number(q.min_capacity);
    if (!Number.isInteger(n)) throw fail(400, 'min_capacity لازم رقم');
    where.push('capacity >= ?'); args.push(n);
  }
  if (q.booking_date || q.start_time || q.end_time) {
    const s = parseSlot(q);
    where.push(`room_id NOT IN (SELECT room_id FROM bookings
      WHERE status = 'approved' AND booking_date = ? AND start_time < ? AND end_time > ?)`);
    args.push(s.date, s.end, s.start);
  }
  const [rows] = await db.query(
    `SELECT * FROM rooms ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY name`, args);
  res.json(rows);
}));

app.post('/rooms', auth, allow('admin'), h(async (req, res) => {
  const [r] = await db.query(
    'INSERT INTO rooms (name, capacity, type, equipment) VALUES (?,?,?,?)', roomFields(req.body));
  res.status(201).json({ room_id: r.insertId });
}));

app.put('/rooms/:id', auth, allow('admin'), h(async (req, res) => {
  const [r] = await db.query(
    'UPDATE rooms SET name=?, capacity=?, type=?, equipment=? WHERE room_id=?',
    [...roomFields(req.body), req.params.id]);
  if (!r.affectedRows) throw fail(404, 'القاعة غير موجودة');
  res.json({ ok: true });
}));

app.delete('/rooms/:id', auth, allow('admin'), h(async (req, res) => {
  const [r] = await db.query('DELETE FROM rooms WHERE room_id = ?', [req.params.id]);
  if (!r.affectedRows) throw fail(404, 'القاعة غير موجودة');
  res.json({ ok: true });
}));

// ---------- Booking Management + Conflict Checking (FR-3, FR-4) ----------
async function inTransaction(work) {
  const c = await db.getConnection();
  try {
    await c.beginTransaction();
    const out = await work(c);
    await c.commit();
    return out;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}

async function lockRoom(c, roomId) {
  const [[room]] = await c.query('SELECT room_id FROM rooms WHERE room_id = ? FOR UPDATE', [roomId]);
  if (!room) throw fail(404, 'القاعة غير موجودة');
}

// حسب تصميم أروى: الحجز الموافق عليه فقط هو اللي بسكر الوقت
async function assertFree(c, roomId, date, start, end, exceptId = 0) {
  const [clash] = await c.query(
    `SELECT booking_id FROM bookings
     WHERE room_id = ? AND booking_date = ? AND status = 'approved' AND booking_id <> ?
       AND start_time < ? AND end_time > ? LIMIT 1 FOR UPDATE`,
    [roomId, date, exceptId, end, start]);
  if (clash.length) throw fail(409, 'القاعة محجوزة بهذا الوقت');
}

app.get('/bookings', auth, h(async (req, res) => {
  const staff = isStaff(req.user), where = [], args = [];
  if (!staff) { where.push('user_id = ?'); args.push(req.user.user_id); }
  if (req.query.status) { where.push('status = ?'); args.push(String(req.query.status)); }
  const [rows] = await db.query(
    `SELECT * FROM bookings ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY booking_date, start_time`, args);
  res.json(rows);
}));

app.post('/bookings', auth, h(async (req, res) => {
  const b = bookingFields(req.body);
  const id = await inTransaction(async (c) => {
    await lockRoom(c, b.room);
    await assertFree(c, b.room, b.date, b.start, b.end);
    const [r] = await c.query(
      `INSERT INTO bookings (user_id, room_id, booking_date, start_time, end_time, purpose)
       VALUES (?,?,?,?,?,?)`,
      [req.user.user_id, b.room, b.date, b.start, b.end, b.purpose]);
    return r.insertId;
  });
  res.status(201).json({ booking_id: id, status: 'pending' });
}));

app.put('/bookings/:id', auth, h(async (req, res) => {
  const b = bookingFields(req.body);
  await inTransaction(async (c) => {
    await lockRoom(c, b.room);
    const [[old]] = await c.query('SELECT * FROM bookings WHERE booking_id = ? FOR UPDATE', [req.params.id]);
    if (!old) throw fail(404, 'الحجز غير موجود');
    if (old.user_id !== req.user.user_id) throw fail(403, 'هذا مش حجزك');
    if (old.status !== 'pending') throw fail(409, 'التعديل مسموح للحجز pending فقط');
    await assertFree(c, b.room, b.date, b.start, b.end, old.booking_id);
    await c.query(
      `UPDATE bookings SET room_id=?, booking_date=?, start_time=?, end_time=?, purpose=? WHERE booking_id=?`,
      [b.room, b.date, b.start, b.end, b.purpose, old.booking_id]);
  });
  res.json({ ok: true });
}));

// الإلغاء ما بحذف الصف، بس بغير الحالة لـ cancelled
app.delete('/bookings/:id', auth, h(async (req, res) => {
  const admin = req.user.role === 'admin';
  const [r] = await db.query(
    `UPDATE bookings SET status = 'cancelled'
     WHERE booking_id = ? AND status IN ('pending','approved') ${admin ? '' : 'AND user_id = ?'}`,
    admin ? [req.params.id] : [req.params.id, req.user.user_id]);
  if (!r.affectedRows) throw fail(404, 'ما في حجز تقدر تلغيه بهذا الرقم');
  res.json({ ok: true, status: 'cancelled' });
}));

// ---------- Approval Management (FR-4) ----------
app.get('/approvals', auth, allow('supervisor', 'admin'), h(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM approvals ORDER BY approval_id DESC');
  res.json(rows);
}));

app.post('/bookings/:id/approval', auth, allow('supervisor', 'admin'), h(async (req, res) => {
  const { decision, reason = null } = req.body || {};
  if (!['approved', 'rejected'].includes(decision)) throw fail(400, 'decision: approved أو rejected');
  const [[found]] = await db.query('SELECT room_id FROM bookings WHERE booking_id = ?', [req.params.id]);
  if (!found) throw fail(404, 'الحجز غير موجود');
  await inTransaction(async (c) => {
    await lockRoom(c, found.room_id);
    const [[b]] = await c.query('SELECT * FROM bookings WHERE booking_id = ? FOR UPDATE', [req.params.id]);
    if (!b || b.status !== 'pending') throw fail(409, 'الحجز مش pending');
    if (b.room_id !== found.room_id) throw fail(409, 'الحجز تعدل، جرب مرة ثانية');
    if (decision === 'approved')
      await assertFree(c, b.room_id, b.booking_date, b.start_time, b.end_time, b.booking_id);
    await c.query('UPDATE bookings SET status = ? WHERE booking_id = ?', [decision, b.booking_id]);
    await c.query(
      'INSERT INTO approvals (booking_id, supervisor_id, decision, reason) VALUES (?,?,?,?)',
      [b.booking_id, req.user.user_id, decision, reason]);
  });
  res.json({ ok: true, status: decision });
}));

// ---------- Notifications (UC-8): محسوبة من الجداول، بدون جدول جديد ----------
app.get('/notifications', auth, h(async (req, res) => {
  const [mine] = await db.query(
    `SELECT b.booking_id, a.decision, a.reason, a.decision_date, r.name AS room,
            b.booking_date, b.start_time, b.end_time
     FROM approvals a JOIN bookings b ON b.booking_id = a.booking_id JOIN rooms r ON r.room_id = b.room_id
     WHERE b.user_id = ? ORDER BY a.decision_date DESC`, [req.user.user_id]);
  let pending = [];
  if (isStaff(req.user)) {
    [pending] = await db.query(
      `SELECT b.booking_id, r.name AS room, b.booking_date, b.start_time, b.end_time, b.purpose
       FROM bookings b JOIN rooms r ON r.room_id = b.room_id
       WHERE b.status = 'pending' ORDER BY b.booking_date, b.start_time`);
  }
  res.json({ decisions: mine, waiting_for_approval: pending });
}));

app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'موجود من قبل' });
  if (err.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ error: 'ما بنحذف، في حجوزات أو موافقات مربوطة فيه' });
  if (err.code === 'ER_LOCK_DEADLOCK') return res.status(409).json({ error: 'صار طلب بنفس اللحظة، جرب مرة ثانية' });
  if (err.sqlState === '45000') return res.status(409).json({ error: 'القاعة محجوزة بهذا الوقت' });
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'خطأ بالسيرفر' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`LabSlot API: http://localhost:${port}`));
