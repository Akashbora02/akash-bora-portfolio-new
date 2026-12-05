# Vercel & Neon PostgreSQL Deployment Manual

This guide walks you through deploying the portfolio on **Vercel** with a **Neon PostgreSQL** database backend and hardened admin portal.

---

## 1. Quick Deploy to Vercel

1. Push your repository to GitHub (`Akashbora02/akash-bora-portfolio-new`).
2. Go to [vercel.com/dashboard](https://vercel.com/dashboard).
3. Click **"Add New..."** &rarr; **Project** &rarr; Import `akash-bora-portfolio-new`.
4. Click **Deploy**.

---

## 2. Configure Security & PostgreSQL Environment Variables

In your **Vercel Dashboard &rarr; Project Settings &rarr; Environment Variables**, set the following across **Production**, **Preview**, and **Development**:

1. **`POSTGRES_URL`** (or `DATABASE_URL`): Your Neon PostgreSQL connection string (`postgresql://[user]:[password]@[endpoint].neon.tech/[db]?sslmode=require`).
2. **`ADMIN_PASSCODE`**: Your private master passcode for the dashboard (overrides default fallback hash cleanly without storing plaintext in code).
3. **`SESSION_SECRET`**: A random 32+ character cryptographic secret used to sign `HttpOnly` HMAC-SHA256 admin session cookies.
4. *(Optional)* **`RESEND_API_KEY`** & **`NOTIFICATION_EMAIL`**: Enables instant email alerts on new contact form submissions.

After saving environment variables, trigger a **Redeploy** from the **Deployments** tab.

---

## 3. Access the Admin Portal

1. Visit **`https://akash-bora-portfolio.vercel.app/ab/mydashboard`**.
2. Authenticate using your configured **`ADMIN_PASSCODE`** (`POST /api/auth` issues a 15-minute `HttpOnly; SameSite=Strict; Secure` signed session cookie).
3. Legacy `/admin` and `/admin.html` paths are decommissioned (`404`).
4. Verify header status shows:
   `● PostgreSQL: <database> (Connected)`.
