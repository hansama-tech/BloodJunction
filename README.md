# 🩸 BloodJunction

A full-stack blood donation platform connecting donors, recipients, and blood banks across India.

See the [BloodJunction Platform Reference](docs/PLATFORM.md) for end-to-end workflows, roles, marketing copy, and technical details.

## ✨ Features

- **Donor Registration** — Register as a blood donor with location & blood group
- **Blood Bank Directory** — Find nearby blood banks with real-time stock information
- **Blood Requests** — Submit and manage urgent blood requests with priority levels
- **Content Hub** — Community blogs, news, and donation events
- **Admin Panel** — Approve/reject blood banks, events, blogs, and news (HTTP Basic Auth protected)
- **Multi-Language** — Full support for English 🇬🇧, Gujarati 🇮🇳, and Hindi 🇮🇳
- **Donation Badges** — Gamified donor recognition system

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | MongoDB via Prisma ORM |
| UI | TailwindCSS + shadcn/ui + Radix UI |
| Auth | JWT (jsonwebtoken) + HTTP Basic Auth for admin |
| Email | Nodemailer + SendGrid |
| Font | Plus Jakarta Sans |

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone <repo-url>
cd BloodBank-main
yarn install
```

### 2. Configure Environment Variables

Copy the example and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `EMAIL_USER` | SMTP email address |
| `EMAIL_PASS` | SMTP email password / app password |
| `ADMIN_USERNAME` | Admin panel login username |
| `ADMIN_PASSWORD` | Admin panel login password |
| `DOMAIN_NAME` | Your domain (e.g. `localhost:3000`) |

### 3. Push Database Schema

```bash
npx prisma db push
```

### 4. Run Development Server

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔐 Admin Panel

The admin panel at `/admin` is protected by **HTTP Basic Authentication** — the browser will prompt for username and password.

Set credentials in `.env`:
```
ADMIN_USERNAME=your_username
ADMIN_PASSWORD=your_secure_password
```

## 📁 Project Structure

```
src/
├── app/                # Next.js App Router pages & API routes
│   ├── api/            # Backend API routes
│   ├── admin/          # Admin dashboard
│   └── ...             # Public pages
├── components/
│   ├── costom/         # Custom app components
│   └── ui/             # shadcn/ui base components
├── context/            # React contexts (Language)
├── lib/                # Utilities, types, hooks
├── locales/            # i18n JSON files (en, hi, gu)
└── middleware.ts       # Admin route protection
```

## 🌐 Deployment

Deploy on [Vercel](https://vercel.com) — set all environment variables in the Vercel dashboard.

---

Made with ❤️ by [Hansama Tech](https://hansamatech.com)
