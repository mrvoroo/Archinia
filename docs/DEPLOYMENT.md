# Deployment Guide

## Environment variables

### Backend (.env)
- `NODE_ENV`, `PORT`, `API_PREFIX`
- `DATABASE_URL` (PostgreSQL)
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `FRONTEND_URL` (for CORS)
- Optional: `SMTP_*` (email), `CLOUDINARY_*` (uploads), `PLATFORM_DOMAIN`

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` (e.g. https://api.yourplatform.com)
- `NEXT_PUBLIC_APP_URL`

## Build

```bash
# Backend
cd backend && npm install && npm run build

# Frontend
cd frontend && npm install && npm run build
```

## Run production

- Backend: `node dist/main` (or use PM2 / your host's process manager).
- Frontend: `npm run start` (Next.js) or deploy to Vercel/Netlify.

## Database

Create PostgreSQL database and run migrations (or use `synchronize: true` in development only). Set `DATABASE_URL`.

## Subdomain / Custom domain

- Configure wildcard DNS (`*.yourplatform.com`) to point to your frontend.
- In Next.js, use middleware or host config to route `username.yourplatform.com` to `/p/username` or a dedicated portfolio view.
- Backend `GET /api/public/portfolio/:username` is used to fetch portfolio data.
