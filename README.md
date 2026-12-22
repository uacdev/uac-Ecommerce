# UAC E-Commerce

## Deployment environments

| Environment | Git branch | Frontend | Backend |
| --- | --- | --- | --- |
| Production | `main` | Vercel production deployment | Existing Railway production service |
| Staging | `staging` | Vercel preview deployment | Separate Railway staging service |

Staging must use its own database and provider credentials. Never point it at the production MongoDB database or use live payment credentials.

## Configure staging

1. In Vercel, keep `main` as the production branch and allow preview deployments for `staging`. Set the Preview environment variable `VITE_API_URL` to the public URL of the staging API. The frontend appends `/api` if the URL does not already end with it.
2. In Railway, create a separate service for this repository and set its deploy branch to `staging`. Keep the repository root as the service root so it uses the root `railway.json`. Generate a staging domain and set the service's health check path to `/health`.
3. Configure the staging Railway service with:
   - `MONGODB_URI`: a staging-only MongoDB database and database user.
   - `JWT_SECRET`: a newly generated secret used only by staging; `JWT_TTL` can be `7d`.
   - `FRONTEND_URL`: the staging Vercel URL.
   - `PUBLIC_BASE_URL`: the public staging API URL.
   - `SAP_ENABLED=false`; do not configure production SAP credentials.
   - `OPAY_BASE_URL=https://sandboxapi.opaycheckout.com/api/v1/international` and sandbox-only OPay credentials. Point any payment callback/webhook configuration at the staging API.
   - `ADMIN_EMAIL` and email provider settings that deliver only to a test mailbox.
   - Staging-only Cloudinary credentials, or at minimum a separate `CLOUDINARY_FOLDER` such as `uac-foods-staging`.
4. Set `VITE_API_URL` in the Vercel Preview environment to the same staging API URL. Keep the existing Production environment values unchanged.
5. After deployment, verify `https://<staging-api-domain>/health`, then test the storefront and admin with test data and sandbox payments.

Use synthetic or sanitized data in staging. Promote changes to production by reviewing and merging a pull request from `staging` into `main`; production must continue deploying only from `main`.

## Local development

Install dependencies with `npm install`, then run `npm run dev`. Configure local secrets in ignored `.env` files; do not commit them.
