# Loksewa First Paper Quiz Portal (AHW 4th Level — Gandaki Province)

Online First Paper MCQ exam portal built from the **Province Public Service Commission, Gandaki Province — Nepal Health Service, Health Inspection Group, 4th Level (AHW)** syllabus PDF.

## Key Features

- **Strict Daily Exam Window (`6:00 PM – 9:00 PM NPT`):** Server-enforced `Asia/Kathmandu` (UTC+5:45) window. Outside 6:00 PM – 9:00 PM NPT, the portal stays closed with a live countdown.
- **20 Shared + 30 Unique Randomized Questions (50 Total):**
  - Integrated with **Google Gemini** (`@google/genai`) across all 10 syllabus units (`5` questions per unit).
  - The first candidate in a day's window triggers generation of **20 daily common questions** stored in PostgreSQL (shared across everyone taking the exam that day).
  - Each candidate also receives **30 uniquely generated syllabus questions** shuffled together into a 50-question paper (with a built-in fallback question bank for resilience).
- **Loksewa Marking & Auto-Submit:**
  - **50 questions × 2 marks = 100 full marks** (Pass mark: **40**).
  - **No negative marking** (`0` deducted for wrong or skipped answers).
  - **45-minute timer** per attempt; auto-submits after 45 minutes or at **9:00 PM NPT sharp**, whichever comes first.
- **Google Login & Email-Only Results:**
  - Sign in via **Google OAuth** (`next-auth`).
  - Scores are **never shown on screen** after submission; the scorecard, unit-wise summary, and 50-question explanation key are emailed to the candidate's Google email address via **Nodemailer**.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start PostgreSQL (or point `DATABASE_URL` to Neon / Supabase / Railway):**
   ```bash
   docker compose up -d
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` (and `.env` for Prisma CLI if needed):
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: From Google Cloud Console (Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`).
   - `NEXTAUTH_SECRET`: Any random 32+ character string.
   - `GEMINI_API_KEY`: From Google AI Studio.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`: e.g. Gmail SMTP with a 16-character Google App Password.

4. **Push Prisma schema to PostgreSQL:**
   ```bash
   npx prisma db push
   ```

5. **Run the app:**
   ```bash
   npm run dev
   ```

6. **Optional — Auto-finalize abandoned attempts at 9:01 PM NPT:**
   Schedule a daily cron job at `21:01 NPT` (`15:16 UTC`) calling:
   `POST /api/cron/finalize-expired` with header `Authorization: Bearer <CRON_SECRET>`.
