# 🎬 CineBook — Movie Reservation System

A full-featured **movie ticket booking platform** built with **Node.js + MongoDB** on the backend and **React + Vite + Tailwind CSS** on the frontend. CineBook lets users browse movies, select showtimes and seats, book tickets with QR codes, pay via **Khalti**, and receive real-time booking updates via **Socket.IO**.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Modules](#api-modules)
- [Scripts](#scripts)

---

## 🌐 Overview

CineBook is a cinema-grade ticket reservation system with real-time seat locking, QR-coded ticket generation, food ordering, coupon discounts, and a comprehensive admin panel for managing movies, theaters, showtimes, and analytics.

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure login/register with bcrypt password hashing
- 🎥 **Movie Listings** — Browse now-showing and upcoming movies with trailers
- 🏟️ **Theater & Seat Management** — Multi-theater support with interactive seat selection
- 🕐 **Showtime Scheduling** — Create and manage showtimes per theater and movie
- 🪑 **Real-Time Seat Locking** — Live seat availability via **Socket.IO** (no double booking)
- 🎟️ **Ticket Booking** — Full booking flow with seat selection and confirmation
- 📱 **QR Code Tickets** — Auto-generated QR codes for each booking (`qrcode` + `qrcode.react`)
- 💳 **Khalti Payment** — Integrated Khalti payment gateway for Nepal
- 🍿 **Food Ordering** — Add food/drinks to bookings
- 🎫 **Coupon System** — Apply discount coupons at checkout
- 📧 **Email Notifications** — Booking confirmations via Nodemailer
- ⭐ **Feedback & Ratings** — Users can rate and review movies
- 👤 **User Logs** — Track user activity across the platform
- 🛡️ **Admin Panel** — Manage movies, theaters, showtimes, bookings, coupons, and food items
- ⏰ **Cron Jobs** — Automated scheduled tasks (e.g., expire old bookings) via `node-cron`
- 🔒 **Helmet Security** — HTTP security headers via Helmet.js
- 📊 **Redux State** — Centralized frontend state management with Redux Toolkit

---

## 🧰 Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.0 | UI framework |
| Vite | 7.2.4 | Build tool & dev server |
| React Router DOM | 7.9.6 | Client-side routing |
| Redux Toolkit | 2.10.1 | Global state management |
| React Redux | 9.2.0 | Redux bindings |
| TanStack React Query | 5.90.10 | Server state & data fetching |
| Tailwind CSS | 3.4.17 | Utility-first styling |
| Socket.IO Client | 4.8.1 | Real-time seat locking |
| Axios | 1.13.2 | HTTP client |
| Khalti Checkout Web | 2.2.0 | Khalti payment gateway |
| qrcode.react / react-qr-code | 4.2.0 / 2.0.18 | QR code display |
| Lucide React | 0.554.0 | Icon library |
| React Hot Toast | 2.6.0 | Toast notifications |
| date-fns | 4.1.0 | Date formatting |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | — | Runtime |
| Express | 4.18.2 | Web framework |
| MongoDB + Mongoose | 8.0.0 | Database & ODM |
| Socket.IO | 4.6.0 | Real-time WebSocket communication |
| JWT | 9.0.2 | Authentication |
| bcryptjs | 2.4.3 | Password hashing |
| Multer | 1.4.5-lts.1 | File uploads (movie posters) |
| Nodemailer | 7.0.10 | Email notifications |
| QRCode | 1.5.3 | Server-side QR generation |
| node-cron | 3.0.3 | Scheduled background tasks |
| express-validator | 7.0.1 | Input validation |
| Helmet | 7.1.0 | HTTP security headers |
| Axios | 1.13.2 | Server-side HTTP (Khalti verification) |
| dotenv | 16.3.1 | Environment configuration |

---

## 📁 Project Structure

```
movie_reservation_system/
├── backend/
│   ├── config/              # DB connection & app configuration
│   ├── middleware/          # Auth, validation middleware
│   ├── models/              # Mongoose data models
│   │   ├── Movie.js         # Movie details & metadata
│   │   ├── Theater.js       # Theater & screen definitions
│   │   ├── Showtime.js      # Showtime schedules
│   │   ├── Seat.js          # Seat map & availability
│   │   ├── Booking.js       # Booking records
│   │   ├── User.js          # User accounts
│   │   ├── UserLog.js       # User activity logs
│   │   ├── Coupon.js        # Discount coupons
│   │   ├── FoodItem.js      # Food & beverage items
│   │   └── Feedback.js      # User reviews & ratings
│   ├── routes/              # API route handlers
│   │   ├── auth.js          # Login & register
│   │   ├── movies.js        # Movie CRUD
│   │   ├── theaters.js      # Theater management
│   │   ├── showtimes.js     # Showtime scheduling
│   │   ├── seats.js         # Seat management
│   │   ├── bookings.js      # Booking flow
│   │   ├── payments.js      # Khalti payment processing
│   │   ├── coupons.js       # Coupon management
│   │   ├── food.js          # Food & drinks
│   │   ├── feedback.js      # Ratings & reviews
│   │   ├── admin.js         # Admin-only operations
│   │   └── logs.js          # User activity logs
│   ├── services/            # Business logic services
│   ├── utils/               # Helper utilities
│   ├── server.js            # Express + Socket.IO entry point
│   ├── seed.js              # Basic database seeder
│   ├── seed-enhanced.js     # Full enhanced seeder with sample data
│   ├── add-trailers.js      # Script to add movie trailers
│   ├── fix-seats.js         # Seat repair/migration script
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   └── ...
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas or local MongoDB
- npm
- Khalti merchant account (for payment testing)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd movie_reservation_system
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env
# Fill in MongoDB URI, JWT secret, Khalti keys, email config
npm install
npm run dev
```

Backend runs at `http://localhost:5000` (WebSocket also on the same port)

### 3. Seed the Database

```bash
node seed.js           # Basic seed
node seed-enhanced.js  # Full sample data (movies, theaters, showtimes, users)
```

### 4. Setup Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## 🔑 Environment Variables

**`backend/.env`**

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/cinebook
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# Khalti Payment
KHALTI_SECRET_KEY=your_khalti_secret_key
KHALTI_VERIFY_URL=https://khalti.com/api/v2/payment/verify/

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password

# Frontend URL (for CORS & email links)
FRONTEND_URL=http://localhost:5173
```

**`frontend/.env`**

```env
VITE_API_URL=http://localhost:5000
```

---

## 📡 API Modules

| Module | Route Prefix | Description |
|---|---|---|
| Auth | `/api/auth` | Register, login, token refresh |
| Movies | `/api/movies` | Movie CRUD, trailers, search |
| Theaters | `/api/theaters` | Theater & screen management |
| Showtimes | `/api/showtimes` | Schedule showtimes per movie/theater |
| Seats | `/api/seats` | Seat map, availability, locking |
| Bookings | `/api/bookings` | Booking creation, history, cancellation |
| Payments | `/api/payments` | Khalti initiation & verification |
| Coupons | `/api/coupons` | Coupon creation & application |
| Food | `/api/food` | Food & drinks menu |
| Feedback | `/api/feedback` | Movie ratings & reviews |
| Admin | `/api/admin` | Admin dashboard, analytics |
| Logs | `/api/logs` | User activity logs |

---

## 🔌 Real-Time Events (Socket.IO)

| Event | Direction | Description |
|---|---|---|
| `seat:lock` | Client → Server | Lock a seat during selection |
| `seat:unlock` | Client → Server | Release a seat lock |
| `seat:status` | Server → Client | Broadcast updated seat availability |
| `booking:confirmed` | Server → Client | Notify booking confirmation |

---

## 📜 Scripts

### Backend
```bash
npm start           # Start production server
npm run dev         # Start with nodemon (hot reload)
node seed.js        # Seed basic data
node seed-enhanced.js  # Seed full sample data
node add-trailers.js   # Add trailer URLs to movies
node fix-seats.js      # Fix/repair seat documents
```

### Frontend
```bash
npm run dev     # Start Vite dev server
npm run build   # Build for production
npm run preview # Preview production build
npm run lint    # Run ESLint
```

---

## 📝 License

ISC License
