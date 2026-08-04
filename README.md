# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Production deployment

This project supports a production-ready build for the React frontend and an Express backend.

1. Install dependencies:
   - `npm install`
2. Build the frontend:
   - `npm run build`
3. Start the backend in production mode:
   - `npm run start:prod`

Required environment variables for production:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`
- `CLIENT_ORIGIN` (set this to your deployed storefront origin, not localhost)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Optional when frontend and API are hosted separately:

- `VITE_API_BASE_URL` (set this to your backend host root; the app will append `/api` automatically)

If your app is deployed under a subpath and the backend is on the same hostname, leave `VITE_API_BASE_URL` empty and the app will resolve the API under the same base path.

If you prefer an env file for production, copy `.env.production.example` to `.env.production` and set your values. Do not include `NODE_ENV` in `.env.production`; the production start script sets it automatically.

For deployment hosts, use this template as your starting point and replace placeholders with your production URLs and credentials.

### Docker deployment

Build the production image:

```bash
docker build -t aboveweb .
```

Run the container:

```bash
docker run --rm -p 3001:3001 \
  --env-file .env.production \
  aboveweb
```

The app will listen on port `3001` inside the container and serve both the `/api` backend and the built frontend assets.

When `NODE_ENV=production` and the `dist/` directory exists, the Express server will serve the built frontend assets and proxy API requests under `/api`.
# aboveweb
