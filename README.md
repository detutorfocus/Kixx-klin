# Kixx Kleen Company Limited — Full Stack Website

## Stack
- **Frontend**: React + Vite (runs on port 5173)
- **Backend**: Python 3.10+ FastAPI + SQLite (runs on port 8000)
- **Real-time**: WebSockets for live chat
- **Email**: Gmail SMTP with App Password

---

## One-Time Setup

### 1. Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env — set SMTP_PASSWORD (Gmail App Password)
```

### 2. Frontend
```bash
# From project root
npm install
```

---

## Running the App

### Terminal 1 — Backend
```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Terminal 2 — Frontend
```bash
npm run dev
```

Open → http://localhost:5173  
Admin → http://localhost:5173/admin  
API Docs → http://localhost:8000/api/docs

---

## Admin Login
Default credentials (change in `.env`):
- **Username**: `admin`
- **Password**: `KixxKleen@2025!`

---

## Gmail SMTP Setup (Required for emails)
1. Go to your Google Account → Security
2. Enable **2-Step Verification**
3. Go to **App Passwords** → Create one for "Mail"
4. Copy the 16-character password into `.env` as `SMTP_PASSWORD`

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/admin/login` | ✗ | Admin login → JWT token |
| GET | `/api/admin/stats` | ✓ | Dashboard statistics |
| GET | `/api/admin/emails` | ✓ | Email inbox/sent log |
| POST | `/api/admin/emails/send` | ✓ | Send email (or broadcast) |
| GET | `/api/admin/templates` | ✓ | Email templates |
| PATCH | `/api/admin/templates/{id}/toggle` | ✓ | Enable/disable template |
| POST | `/api/bookings` | ✗ | Create booking (public) |
| GET | `/api/bookings` | ✓ | List all bookings |
| PATCH | `/api/bookings/{id}/status` | ✓ | Update booking status |
| DELETE | `/api/bookings/{id}` | ✓ | Delete booking |
| GET | `/api/bookings/schedule/all` | ✓ | Full schedule |
| WS | `/api/chat/ws/{session_id}` | ✗ | Client chat WebSocket |
| WS | `/api/chat/ws/admin/live` | ✗ | Admin live chat WebSocket |
| GET | `/api/chat/sessions` | ✓ | Chat session list |
| GET | `/api/chat/sessions/{id}/messages` | ✓ | Chat history |

---

## Broadcast Email
In the Email tab, set **To** field to:
```
all-clients@broadcast
```
This sends the email to every client who has ever made a booking.

---

## Auto-Email Triggers
| Event | Template |
|-------|----------|
| Booking created | Booking Confirmation |
| Status → confirmed | 24-Hour Reminder |
| Status → completed | Service Completion |

Toggle any template on/off from the **Templates** tab in admin.

---

## Contact
- **WhatsApp**: +234 816 734 0954  
- **Email**: kixxgideon@gmail.com  
- **Address**: Road 32, Federal Housing Estate, Woji, Port Harcourt
