# Portfolio Calculator

A private portfolio calculator built with Next.js, Firebase Authentication, and Cloud Firestore.

## Local development

Install dependencies with `npm ci`. Set the `NEXT_PUBLIC_FIREBASE_*` values in `.env` using the Firebase web app configuration. For a fresh checkout, start from `.env.example`. If you already have `VITE_FIREBASE_*` variables in a hosting environment, rename their prefix to `NEXT_PUBLIC_FIREBASE_` and keep their values.

Run `npm run dev` and open [localhost:5173](http://localhost:5173). Run `npm run lint` to check the source.

## Production build

Set the Firebase environment variables before running `npm run build`. Next.js embeds the Firebase web configuration in the browser bundle at build time.

The build exports the site to `dist/`, ready for a static host. Run `npm run preview` and open [localhost:4173](http://localhost:4173) to check the export locally.
