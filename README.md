# Anmol Chemicals: React + Express migration

The original project remains in the parent directory. This directory contains a standalone React/Vite/React Router client, an Express/MySQL backend, and the original public images, fonts, styles and documents. No PHP runtime, MongoDB, schema generator or database migration is used.

## Requirements

- Node.js 22.12 or later and npm.
- Access to the existing **anmolchemicals_admin** MySQL database. No SQL export was supplied. The application does not create tables or insert sample content.
- The existing reCAPTCHA v2 checkbox keys and SMTP configuration for submissions.
- A private writable resume directory. The original accepts PDF, DOC and DOCX files up to 5 MB.

## Install and develop

From this directory:

```powershell
npm install
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

If an ignored `backend/.env` already exists, edit it instead of overwriting it. It contains the authorized **local** MySQL connection and the original website's reCAPTCHA configuration; it is deliberately excluded from version control. The existing reCAPTCHA key rejects localhost: its owner must allow `localhost` and `127.0.0.1` in the provider console before local submissions can work. SMTP still requires configuration. Never copy server secrets into a `VITE_` variable.

Edit `backend/.env` with the existing database credentials. `DB_HOST` is the host only; `DB_PORT` is separate. Keep `DB_NAME=anmolchemicals_admin` unless the supplied database is installed under a different name. Replace `SESSION_SECRET` and `VISITOR_SECRET` with separate long random values. Retain the existing visitor secret if daily counting must remain continuous during cutover.

```powershell
npm run check:db
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies API calls to Express on port 3001. The Express development server also provides SSR at [http://localhost:3001](http://localhost:3001). Development uses live Vite SSR; production uses the built server entry. Run both processes through the root command rather than opening `index.html` directly.

## Build and run production

```powershell
npm run build
npm test
npm start
```

`npm run build` creates the browser bundle and the Node SSR bundle. `npm start` serves the production build through Express and forces production mode. It binds to port `PORT` (3001 by default). Keep `frontend/dist/server`, `backend/src`, the assets, and production dependencies available to the running process. Do not deploy only `frontend/dist` to a static host: direct page requests require Node for content, metadata, API access and HTTP status codes.

Set `SITE_URL` to the public URL, including any subdirectory, for canonical URLs and origin validation. Use HTTPS at your reverse proxy. Proxy the complete application path to Node and preserve the original host. Do not add an Apache/PHP handler. Express serves API routes and assets before the React fallback. Missing public routes return HTTP 404; unavailable database services return HTTP 503 rather than sample content.

For deployment at `https://example.org/chemicals/`:

```dotenv
# frontend/.env (requires rebuilding)
VITE_BASE_PATH=/chemicals/
# backend/.env
BASE_PATH=/chemicals
SITE_URL=https://example.org/chemicals
```

Build again after changing the client base. Both values must refer to the same path. The Vite development proxy also respects this base.

Example Nginx location (domain-root deployment):

```nginx
location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

IP-based submission limits and visitor counting use the direct connection address, matching the original PHP code's refusal to trust arbitrary forwarded IP headers. If deploying behind a proxy, configure Express `trust proxy` for the exact known proxy network before expecting end-user IP counting. Never enable unconditional proxy trust. When TLS terminates at a proxy, that same trusted configuration makes `req.secure` accurate for cookies.

## Configuration and behavior

- `MAIL_SECURE=tls` uses STARTTLS; `ssl` uses implicit TLS. The Node implementation retains certificate verification. Set `MAIL_FROM`, `MAIL_USER`, `MAIL_PASSWORD` and the remaining SMTP values from your approved configuration. Contact recipients come from `contact_page.notification_email`; career recipients come from `career_page.email` with the configured HR fallback; product recipients use `product_enquiry_settings` when available and otherwise the contact recipients.
- Contact and career inserts remain successful if email delivery fails. Product notifications set the existing `email_sent` field only after delivery. Notification failures are logged without exposing credentials or database errors to visitors.
- reCAPTCHA is always verified server-side. Unconfigured verification fails closed; there is no test bypass in the application. `RECAPTCHA_HOSTNAME` can restrict accepted tokens to your domain. Register both deployment and local test domains with the provider as appropriate.
- `RESUME_DIR` is resolved relative to `backend/` unless absolute. Set it outside the public web root, including on shared hosting. No endpoint serves resumes. Generated filenames retain compatibility with the original 32-hex-character storage convention. Inserts that fail remove their uploaded file.
- Form counts and duplicate checks use the existing tables. Contact: 10/hour/IP and a 10-minute duplicate window. Career: 15/hour/IP and one application per email/job per 30 days, excluding deleted records. Product: 15/hour/IP, matching the executable source rather than its outdated comment. MySQL advisory locks serialize saves from a single IP without schema changes. Additional short-lived request limits protect upload and search processing.
- Search uses a signed browser-session cookie for its 60 searches/minute limit. Limits are held in process memory; a multi-worker deployment requires a shared rate-limit store for a global limit. Existing table-backed form limits remain shared across workers.
- Visitor counting is once per Indian calendar day, using a daily cookie and the original daily HMAC representation in `visitor_seen`, with transactional updates to `visitor_daily` and `visitor_total`. IP addresses are not stored by this counter. Optional `VISITOR_GEO_DB` points to an existing country `.mmdb`; missing geolocation uses `ZZ`. No visitor tables are created if absent.
- Rich content is sanitized. Chemical subscripts/superscripts, tables, links, images and supported editor classes are retained; executable HTML is removed. Ordinary fields are React text. Navigation updates metadata, and initial HTML is server-rendered for crawlers and social previews. `schema` JSON is parsed and safely serialized.
- `/sitemap.xml` generates current active category/product URLs rather than reproducing the supplied stale sitemap's references to absent files. The original included links to pages such as `pharmacuticals.php` for which no source was supplied; those unavailable files are not invented.
- The original stylesheet files are reused. Malformed Google Fonts import URLs were repaired in the copied `base.css`; the parent original is untouched. React implements the interactive behavior without loading the original jQuery or captured Cloudflare challenge/iframe scripts.

## Source and verification

See [project structure and PHP page map](docs/project-structure.md), [route mapping](docs/routes.md), [API reference](docs/api.md), [verification report](docs/verification.md), and [source inventory](docs/source-inventory.json). `backend/src/config/queries.json` records 42 SQL statements extracted from the supplied helpers; service code implements the original composite queries, pagination, table assembly and submission logic.

The local MySQL connection has now been configured with user authorization, and the main content APIs have been verified against the supplied database. See [layout restoration and visual checks](docs/visual-parity.md) for the later corrections and browser comparison results. Real email delivery and completed reCAPTCHA submissions remain unverified. Automated rendering tests use isolated test fixtures; the running application never serves those fixtures.


