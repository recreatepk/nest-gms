# 🏨 Nest Guest House — Management System
### Branch 1 · House B-144, Block 5, Gulshan-e-Iqbal, Karachi
**Phone:** 0331 3999777 · **Email:** info@nestguesthouses.com

> **Production-ready, full-stack Guesthouse Management System**  
> Node.js · Express.js · MongoDB · Vanilla JS · REST API

---

## ⚡ Quick Start (3 commands)

```bash
# 1. Install backend dependencies
cd backend && npm install

# 2. Seed the database with all rooms + sample data
npm run seed

# 3. Start the server
npm start
# → Open http://localhost:5000
```

**OR from project root:**
```bash
npm run setup   # installs + seeds
npm start       # starts server
```

---

## 🔐 Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@nestguesthouses.com | admin123 |
| **Receptionist (Day)** | taiyab@nestguesthouses.com | staff123 |
| **Receptionist (Night)** | anas@nestguesthouses.com | staff123 |

---

## 🏗️ Tech Stack

| | Technology |
|-|-----------|
| **Backend** | Node.js 18+, Express.js 4 |
| **Database** | MongoDB + Mongoose ODM |
| **Auth** | JWT (JSON Web Tokens) + bcrypt |
| **Frontend** | HTML5, CSS3, Vanilla JS |
| **Icons** | Font Awesome 6 |
| **Fonts** | Fraunces + Plus Jakarta Sans |

---

## 📁 Project Structure

```
nest-gms/
├── package.json              ← root scripts
├── start.sh                  ← interactive setup script
├── .gitignore
├── README.md
│
├── backend/
│   ├── server.js             ← Express app + static serving
│   ├── .env                  ← environment config
│   ├── .env.example          ← template for production
│   │
│   ├── config/
│   │   └── database.js       ← MongoDB connection
│   │
│   ├── models/               ← Mongoose schemas
│   │   ├── User.js           ← staff with roles + bcrypt
│   │   ├── Room.js           ← rooms with status
│   │   ├── Guest.js          ← guest profiles
│   │   ├── Booking.js        ← bookings + auto-calc totals
│   │   └── Operations.js     ← Expense, Maintenance, HRM
│   │
│   ├── controllers/          ← business logic
│   │   ├── authController.js
│   │   ├── roomController.js
│   │   ├── guestController.js
│   │   ├── bookingController.js
│   │   ├── operationsController.js
│   │   └── reportsController.js
│   │
│   ├── middleware/
│   │   └── auth.js           ← JWT protect + role guard
│   │
│   ├── routes/
│   │   └── index.js          ← 42 REST endpoints
│   │
│   └── utils/
│       └── seed.js           ← seeds all rooms + staff + data
│
└── frontend/
    ├── index.html            ← Single-page application (10 modules)
    ├── css/
    │   └── style.css         ← Complete design system
    └── js/
        ├── api.js            ← API client (all fetch calls)
        ├── utils.js          ← helpers, auth, charts, modals
        ├── app.js            ← Dashboard, Rooms, Bookings, Guests
        └── app2.js           ← Billing, Expenses, Maintenance, HRM, Reports, Staff
```

---

## 🧩 Modules

| # | Module | Features |
|---|--------|----------|
| 1 | 🔐 **Authentication** | Login/logout, JWT, role-based access (Admin / Receptionist) |
| 2 | 🛏️ **Room Management** | 18 rooms, 3 floors, CRUD, status badges, suite tagging |
| 3 | 📅 **Booking Management** | Create/edit/delete, check-in/out, extras, auto-invoice |
| 4 | 👤 **Guest Management** | Profiles, CNIC, visit history, VIP tagging, search |
| 5 | 💰 **Billing** | Full invoice, extra charges, 6 payment methods, print |
| 6 | 💸 **Expense Management** | Guest + General categories, monthly summary |
| 7 | 🛠️ **Maintenance** | Type/vendor/cost tracking, pending/completed status |
| 8 | 👨‍💼 **HRM** | Salary, rent, utilities, grocery — monthly tracking |
| 9 | 📊 **Reports & Analytics** | Revenue vs Expenses chart, KPIs, expense breakdown |
| 10 | 👥 **Staff Management** | User CRUD, role + shift assignment (admin only) |

---

## 🏠 Room Configuration

| Floor | Rooms | Notes |
|-------|-------|-------|
| **Floor 1** | 101, 102, 103, 104 | Standard + Business |
| **Floor 2** | 202, 203, 204, 205, **206★**, **207★** | ★ = 3-Bedroom Suite |
| **Floor 3** | 301, 302, **303★**, **304★**, 305, 306, **307★**, **308★** | ★ = 3-Bedroom Suite |

**Pricing:**
- Classic Single — Rs. 2,500/night
- Classic Double/Twin — Rs. 3,500/night
- Business Single — Rs. 3,500/night
- Business Double/Twin — Rs. 4,500/night
- 3-Bedroom Suite — Rs. 9,000/night

---

## 📡 API Reference (42 Endpoints)

```
AUTH
  POST   /api/auth/login
  GET    /api/auth/me           🔒
  GET    /api/auth/users        🔒 admin
  POST   /api/auth/register     🔒 admin
  PUT    /api/auth/users/:id    🔒 admin

ROOMS
  GET    /api/rooms/stats       🔒
  GET    /api/rooms             🔒
  GET    /api/rooms/:id         🔒
  POST   /api/rooms             🔒 admin
  PUT    /api/rooms/:id         🔒 admin
  PATCH  /api/rooms/:id/status  🔒
  DELETE /api/rooms/:id         🔒 admin

GUESTS
  GET    /api/guests            🔒
  GET    /api/guests/:id        🔒
  POST   /api/guests            🔒
  PUT    /api/guests/:id        🔒
  DELETE /api/guests/:id        🔒 admin

BOOKINGS
  GET    /api/bookings/today    🔒
  GET    /api/bookings          🔒
  GET    /api/bookings/:id      🔒
  POST   /api/bookings          🔒
  PUT    /api/bookings/:id      🔒
  PATCH  /api/bookings/:id/checkout  🔒
  POST   /api/bookings/:id/extras    🔒
  DELETE /api/bookings/:id      🔒 admin

EXPENSES
  GET    /api/expenses/summary  🔒
  GET    /api/expenses          🔒
  POST   /api/expenses          🔒
  PUT    /api/expenses/:id      🔒
  DELETE /api/expenses/:id      🔒 admin

MAINTENANCE
  GET    /api/maintenance       🔒
  POST   /api/maintenance       🔒
  PUT    /api/maintenance/:id   🔒
  DELETE /api/maintenance/:id   🔒 admin

HRM
  GET    /api/hrm/summary       🔒
  GET    /api/hrm               🔒
  POST   /api/hrm               🔒
  PUT    /api/hrm/:id           🔒
  DELETE /api/hrm/:id           🔒 admin

REPORTS
  GET    /api/reports/dashboard 🔒
  GET    /api/reports/monthly   🔒

🔒 = requires JWT   admin = Admin role only
```

---

## 🔒 Role Permissions

| Feature | Admin | Receptionist |
|---------|:-----:|:------------:|
| Dashboard | ✅ | ✅ |
| View Rooms | ✅ | ✅ |
| Add/Edit/Delete Rooms | ✅ | ❌ |
| Change Room Status | ✅ | ✅ |
| Create/Edit Bookings | ✅ | ✅ |
| Delete Bookings | ✅ | ❌ |
| Guest Management | ✅ | ✅ |
| Delete Guests | ✅ | ❌ |
| Add Expenses | ✅ | ✅ |
| Delete Expenses | ✅ | ❌ |
| Maintenance | ✅ | ✅ |
| HRM & Salaries | ✅ | ❌ |
| Reports | ✅ | ✅ |
| Staff Management | ✅ | ❌ |

---

## ⚙️ Environment Configuration

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nest-gms
JWT_SECRET=your_super_secret_key_minimum_32_chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

**For MongoDB Atlas (cloud, production):**
```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/nest-gms
NODE_ENV=production
```

---

## 🚀 Deployment Checklist

- [ ] Change `JWT_SECRET` to a 64-char random string
- [ ] Set `MONGODB_URI` to Atlas connection string
- [ ] Set `NODE_ENV=production`
- [ ] Run `npm run seed` once to create rooms + admin
- [ ] Change admin password after first login
- [ ] Set up reverse proxy (nginx) for HTTPS

---

## 🔮 Roadmap / Future Features

- [ ] **Multi-branch support** (Branch 2, 3...)
- [ ] **Online booking portal** (public-facing)
- [ ] **WhatsApp notifications** via Twilio
- [ ] **PDF invoice generation** (PDFKit)
- [ ] **Excel/CSV export** for reports
- [ ] **Room photo uploads** (multer/S3)
- [ ] **Housekeeping mobile app**
- [ ] **Daily/weekly email summaries**

---

*Nest Guest House Management System · Branch 1 · Gulshan-e-Iqbal, Karachi · 2025*  
*Built by Re Create Technologies · recreatepk.com*
