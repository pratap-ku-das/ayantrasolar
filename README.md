# AYANTRA Renewable Energy Solutions

The project contains 44 public App Router pages, a staff workspace with first-time setup, the enquiry and tracking APIs, and the staff export API. It uses Next.js, React, Tailwind, shadcn-style primitives, Framer Motion, React Three Fiber, React Hook Form, Zod and Prisma with PostgreSQL.

## Local development

1. Run `npm ci`.
2. Copy `.env.example` to `.env`. Set `DATABASE_URL` and generate a long random `APP_SECRET`. For a localhost production preview, set `LOCAL_PREVIEW=true` and leave `PUBLIC_ORIGIN` unset or set it to the exact local URL.
3. Run `npm run db:setup` for an isolated development database.
4. Run `npm run dev` and open the printed URL.
5. Run `npm run db:setup-code`, then open `/admin/setup`. Enter the one-time code and choose the first administrator’s email and password. Sign in at `/admin/login`.
6. An administrator can create additional sign-in accounts under **Settings → Staff accounts**. Use **Operator** for enquiries and support or **Editor** for website content. Administrators can also manage settings and staff, view the audit log and export enquiries.

The setup code expires after 20 minutes. Running the command again replaces the previous code. The setup form closes as soon as the first administrator is created. On a deployed site, issue the code from the project environment connected to the production database and open the site's `/admin/setup` over HTTPS.

The Windows preview uses a separate loopback-only PostgreSQL instance on port 55437. Its local data and generated credentials are ignored by Git. The existing PostgreSQL service was not used for preview records.

## Deploy to ayantrasolar.in

### Cloudflare Workers

- Connect the `main` branch of the GitHub repository to the `ayantrasolar` Worker. Use root directory `/`, leave **Build command** blank, and set **Deploy command** to `npm run cf:deploy`. That command builds the OpenNext output before uploading it. Running only `npx wrangler deploy` on a clean checkout can reach OpenNext before its compiled configuration exists. The project declares Node 24 in `.node-version`.
- Create a production PostgreSQL database reachable from Workers. Add its TLS-enabled URL as the Worker runtime secret `DATABASE_URL`. Alternatively, configure Hyperdrive and declare its ID as the `HYPERDRIVE` binding in `wrangler.jsonc`. Apply the checked-in migrations once from a trusted environment connected to that database with `npx prisma migrate deploy`. The local preview database is loopback-only and is not the production database.
- Set Worker runtime secrets `APP_SECRET` and `RESEND_API_KEY`. Set runtime variables `RESEND_FROM=AYANTRA <requests@ayantrasolar.in>` and `PUBLIC_ORIGIN` to the exact HTTPS origin in use. For initial Worker testing, use its assigned `workers.dev` origin. After connecting `ayantrasolar.in`, change the origin to `https://ayantrasolar.in`. Leave `LOCAL_PREVIEW` unset. The build does not need production database or email secrets.
- Verify the Worker URL before connecting the custom domain. Workers Custom Domains require the domain’s DNS zone on Cloudflare. If the zone is moving from GoDaddy, copy and verify the existing email DNS records, including Resend DKIM and CNAMEs and any mailbox MX records, before switching nameservers. Leave Resend CNAMEs DNS-only.
- Run `npm run cf:build` to produce the Worker bundle locally, or `npm run cf:preview` to build and start the local Workers runtime. Use a checkout without any Next.js `.env` files because OpenNext includes those files' values in its bundle. Set local Worker secrets in an ignored `.dev.vars` file.

### Node.js hosting

- Deploy the Next.js app to a Node.js platform. Set the primary origin to `https://ayantrasolar.in` and configure TLS. Keep `LOCAL_PREVIEW` disabled.
- Provision production PostgreSQL and configure `DATABASE_URL` and `APP_SECRET` through server secrets. Apply the checked-in migration with `npx prisma migrate deploy`. Build with `npm run build` and start with `npm start`.
- Set `TRUST_PROXY=true` only if the platform strips inbound client forwarding headers and supplies a trusted client IP. With no trusted forwarding header, rate limits use a shared bucket per endpoint as well as the appropriate request identifier.
- To send mail with Resend, [verify a sending domain](https://resend.com/docs/dashboard/domains/introduction) and set `RESEND_API_KEY` to a sending key and `RESEND_FROM` to an address on that domain, such as `AYANTRA <requests@mail.ayantrasolar.in>`. Set `PUBLIC_ORIGIN` to the live site URL so tracking and inbox links work for recipients. You can use the existing SMTP environment variables when neither Resend variable is set.
- Staff can search every website submission in `/admin/enquiries` and use its conversation to reply. The Admin Settings mailbox override routes all staff alerts to one address. Otherwise alerts use the company mailbox for the request type. Customers who supply email get a receipt and reply notifications when mail is configured. Website messages are saved to PostgreSQL before attempting delivery. Email replies go to the corresponding company mailbox and website messages appear in the dashboard. Test actual delivery after adding credentials.
- Configure database backups and retention, and periodically clean up expired sessions and rate buckets.
- Obtain company and legal sign-off on the policy pages and confirm the final retention schedule, approved suppliers, project images, product models and any finance referral arrangements. Publish real project or testimonial materials only with permission. Illustrations are labelled throughout the preview.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. With the local app running, use `npx playwright test` for the route, layout and interaction checks. Set `AYANTRA_QA_EMAIL` and `AYANTRA_QA_PASSWORD` for a disposable admin in an isolated test database to enable the end-to-end request test. `CHROME_PATH` can select an installed browser. Do not point these tests at the production database.
