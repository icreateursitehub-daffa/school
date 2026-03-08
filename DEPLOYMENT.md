# Deploying to Vercel

The Tanzanian School Management System is optimized for deployment on Vercel. Because it uses Next.js App Router and Prisma ORM, follow these specific steps to get everything running smoothly in production.

## 1. Prepare Your Database
Vercel is a serverless platform, so you will need a hosted PostgreSQL database.
Recommended options:
- **Vercel Postgres** (Add from the Vercel dashboard Storage tab)
- **Supabase** (Free Tier is excellent)
- **Neon Serverless Postgres**

Ensure your database connection string has a connection pooler if using Prisma (often looks like `postgres://...` but might need `?pgbouncer=true` depending on your provider).

## 2. Connect Your Repository
1. Push your code to a GitHub, GitLab, or Bitbucket repository.
2. Log in to [Vercel](https://vercel.com).
3. Click **Add New** -> **Project**.
4. Import your newly created repository.

## 3. Configure Environment Variables
Before clicking "Deploy", open the **Environment Variables** section and add the following:

- `DATABASE_URL`: Your hosted PostgreSQL connection string.
- `AUTH_SECRET`: A long random string for NextAuth.js encryption. You can generate one by running `openssl rand -base64 32` in your terminal or visiting [generate-secret.vercel.app](https://generate-secret.vercel.app/32).

## 4. Build Configuration
Vercel automatically detects Next.js. We have already added the `"postinstall": "prisma generate"` script to `package.json`, which tells Vercel to build the Prisma Client right before building the Next.js app. No other manual build commands are needed.

## 5. Deploy
Click **Deploy**! Wait for Vercel to assign a domain and compile the application.

## 6. Seed the Production Database (First Time Only)
Once deployed, your database will be empty. To push your Prisma schema to your hosted DB and add the initial user roles, you must run this locally against your *production* database:

1. Temporarily change the `.env` file on your **local machine** so `DATABASE_URL` points to your *production hosted database*.
2. Open your terminal locally and run:
   ```bash
   npx prisma db push
   npm run seed
   ```
3. Your Vercel app is now ready to use! You can log in with:
   - **Email:** `superadmin@school.com`
   - **Password:** `password123`

*(Remember to change your local `.env` back to your local test database afterward!)*
