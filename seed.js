// بحط كلمة سر 123456 لحسابات التجربة اللي بملف أروى (TEMP_HASH). للتجربة المحلية فقط.
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
(async () => {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME || 'labslot',
  });
  const [r] = await db.query("UPDATE users SET password_hash = ? WHERE password_hash = 'TEMP_HASH'",
    [await bcrypt.hash('123456', 10)]);
  console.log(`Updated ${r.affectedRows} test users. Password: 123456`);
  await db.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
