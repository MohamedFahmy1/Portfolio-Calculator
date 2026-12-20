# Portfolio Calculator

A private portfolio calculator built with Next.js, PostgreSQL, and Better Auth.

## Local development

Install dependencies with `npm ci`. Set these server-side variables in `.env.local` using `.env.example` as a template.

- `DATABASE_URL` is the connection string for this app's PostgreSQL database.
- `BETTER_AUTH_URL` is the app origin, such as `http://localhost:5173`.
- `BETTER_AUTH_SECRET` is a random secret of at least 32 characters. Generate one with `openssl rand -base64 32`.
- `PORTFOLIO_OWNER_EMAIL` is the email address allowed to access the portfolio.

Run `npm run db:setup` to create the tables and owner account, then enter a new password when prompted. Run `npm run dev` and open [localhost:5173](http://localhost:5173).

## Import the existing portfolio

After creating the owner account and before saving a snapshot, set the original `NEXT_PUBLIC_FIREBASE_PROJECT_ID` and authorize the Google Cloud CLI with a Google account that can read the source Firestore project. Keep the access token in the migration process environment.

```powershell
gcloud auth application-default login --scopes=https://www.googleapis.com/auth/cloud-platform --disable-quota-project
$env:FIRESTORE_MIGRATION_ACCESS_TOKEN = gcloud auth application-default print-access-token
npm run db:import -- --firestore
```

To import an exported snapshot with `values` and `updatedAt` fields, run `npm run db:import -- path/to/portfolio.json`.

## Production build

The Vercel configuration runs the Next.js server in Frankfurt. Connect a PostgreSQL database in the same region and set the server-side variables with the production origin. Run database setup and any portfolio import against that database before switching the live deployment.

Run `npm run build` and `npm start` to run a production build locally. Run `npm run preview` to serve it at `http://localhost:4173`. Set `BETTER_AUTH_URL` to match the origin you open.
