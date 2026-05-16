# Aurora Personal Growth Tracker — Backend

## 🔐 Default Credentials
- **Username:** `admin`
- **Password:** `Aurora@2024`

## 🚀 Setup & Run

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and set your MongoDB URI and JWT secret
```

### 3. Start MongoDB
Make sure MongoDB is running locally, or use MongoDB Atlas (cloud).

### 4. Start the server
```bash
npm run dev     # Development (with auto-reload)
npm start       # Production
```

Server runs on: `http://localhost:5000`

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login → returns JWT token |
| GET  | `/api/auth/me` | Get current profile |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/tasks?date=YYYY-MM-DD` | Get all tasks for a date |
| POST | `/api/tasks` | Create a new task |
| PATCH| `/api/tasks/:id/complete` | Toggle task completion |
| DELETE| `/api/tasks/:id` | Delete a task |

### Streaks & Badges
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/streaks` | Get streak, badges, tier info |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/heatmap?days=91` | Heatmap data |
| GET | `/api/analytics/points?days=14` | Points history |
| GET | `/api/analytics/summary` | Full summary stats |

---

## 🏅 Badge Milestones
| Days | Badge | Name |
|------|-------|------|
| 3    | 🌱 | Sprouting |
| 7    | 🔥 | On Fire |
| 14   | ⚡ | Electrified |
| 21   | 💎 | Diamond |
| 31   | 🏆 | Champion |
| 42   | 🚀 | Rocket |
| 63   | 🌟 | Stellar |
| 90   | 👑 | Legend |

## 🎖️ Profile Tiers
| Rounds | Tier |
|--------|------|
| 1 × 90 days | 🥈 Silver |
| 2 × 90 days | 🥇 Gold |
| 4 × 90 days | 💠 Platinum |

## ⚡ Streak Rules
- Complete at least 1 task per day to maintain streak
- **1-day grace period**: if you miss a day, your streak is preserved (grace used once, then resets)
- Streak resets if inactive for 2+ days (or 2 days with grace already used)
- Cron job runs at midnight daily to check streaks
