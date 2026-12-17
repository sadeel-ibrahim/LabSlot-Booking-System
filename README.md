# LabSlot Backend

## التشغيل
1. نزّلي Node.js (LTS) و XAMPP، وشغّلي MySQL.
2. phpMyAdmin > Import > اختاري `schema.sql`.
   **انتبهي: أوله `DROP DATABASE`، يعني بمسح أي قاعدة بيانات اسمها labslot عندك.**
3. انسخي `.env.example` وسمي النسخة `.env`، وغيري `JWT_SECRET`.
4. بالـ Terminal: `npm install`، بعدين `npm run seed`، بعدين `npm start`

حسابات التجربة (كلمة السر `123456` بعد الـ seed، للتجربة فقط):
- `student@example.com` (user)
- `supervisor@example.com` (supervisor)
- `admin@example.com` (admin)

## الـ API (لمنار)
العنوان: `http://localhost:3000`
كل الطلبات ما عدا register و login بدها هيدر: `Authorization: Bearer <token>`

| الطلب | الوظيفة | مين | Body / Query |
|---|---|---|---|
| POST /auth/register | حساب جديد | الكل | name, email, password |
| POST /auth/login | دخول، بيرجع token و role | الكل | email, password |
| GET /users | المستخدمين | admin | |
| PUT /users/:id | تغيير الدور | admin | role |
| DELETE /users/:id | حذف مستخدم (إذا مش مربوط بحجوزات) | admin | |
| GET /rooms | عرض، بحث، فلترة، المتاح | مسجل | اختياري: q, type, min_capacity, و (booking_date + start_time + end_time) |
| POST /rooms | إضافة قاعة | admin | name, capacity, type, equipment |
| PUT /rooms/:id | تعديل قاعة | admin | نفس الإضافة |
| DELETE /rooms/:id | حذف قاعة (إذا ما إلها حجوزات) | admin | |
| GET /bookings | حجوزاتي (supervisor و admin بشوفوا الكل) | مسجل | اختياري: status |
| POST /bookings | طلب حجز (pending) | مسجل | room_id, booking_date, start_time, end_time, purpose |
| PUT /bookings/:id | تعديل حجز pending | صاحبه | نفس الحجز |
| DELETE /bookings/:id | إلغاء (cancelled) | صاحبه أو admin | |
| POST /bookings/:id/approval | قبول أو رفض | supervisor, admin | decision, reason |
| GET /approvals | سجل الموافقات | supervisor, admin | |
| GET /notifications | قرارات حجوزاتي + الطلبات المنتظرة للمشرف | مسجل | |

- التاريخ `2026-12-24`، الوقت `10:30`
- `type`: `Computer Lab` أو `Smart Classroom`
- `room_id` و `capacity` أرقام (مش نص)
- الأخطاء: 400 بيانات غلط، 401 مش مسجل، 403 ممنوع، 404 غير موجود، 409 تعارض
