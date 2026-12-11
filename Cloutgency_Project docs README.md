# Cloutgency — Official Website & Executive CMS

A full-stack **Node.js / Express** web platform with **Server-Side Rendering (EJS)**, an integrated **Executive CMS** (`/admin`), **MySQL + JSON dual persistence**, **Role-Based Access Control (RBAC)**, **Visual Page Studio**, **Universal Draft & Publish Live workflows**, and **SMTP form automation** — built for **Cloutgency** (Creative Agency, Chennai).

---

## Table of Contents

1. [Tech Stack & Key Capabilities](#1-tech-stack--key-capabilities)
2. [Project Architecture & Directory Structure](#2-project-architecture--directory-structure)
3. [Local Development Setup (Step-by-Step)](#3-local-development-setup-step-by-step)
4. [Environment Variables Reference](#4-environment-variables-reference)
5. [Database & Dual-Persistence Architecture](#5-database--dual-persistence-architecture)
6. [Public Website Routes & Frontend Modules](#6-public-website-routes--frontend-modules)
7. [Executive CMS & Admin Panel Guide](#7-executive-cms--admin-panel-guide)
8. [Universal Draft & Publish Live Workflow](#8-universal-draft--publish-live-workflow)
9. [Media Assets, Uploads & Repository Hygiene](#9-media-assets-uploads--repository-hygiene)
10. [API Reference](#10-api-reference)
11. [Testing & Verification Scripts](#11-testing--verification-scripts)
12. [Production Deployment Guide (Hostinger)](#12-production-deployment-guide-hostinger)
13. [Troubleshooting & Maintenance](#13-troubleshooting--maintenance)

---

## 1. Tech Stack & Key Capabilities

### Core Runtime & Backend
- **Runtime:** Node.js `>= 18.0.0`
- **Framework:** Express `^4.19.2` with EJS `^3.1.10` server-side rendering
- **Database:** MySQL (`mysql2` `^3.26.0`) with automatic schema creation + fast local JSON store (`data/cms_store.json`) fallback/cache
- **Authentication & Security:** `express-session` `^1.19.0`, `bcryptjs` `^3.0.3`, `helmet` `^7.1.0`, `compression` `^1.7.4`, `morgan` `^1.10.0`
- **File Uploads:** `multer` `^2.5.0` (images, videos, PDFs, blog covers, works, services, testimonials)
- **Email Delivery:** `nodemailer` `^10.6.1` (Hostinger Titan SMTP / custom SMTP with HTML notifications and auto-replies)

### Frontend & Interactive Visuals
- **Layout & Animations:** Preserved Webflow IX2 CSS/JS runtime (`public/css/webflow.css`, `public/css/cloutgency.css`, `public/js/webflow.js`)
- **Motion & 3D:** GSAP `3.15.0` suite (`ScrollTrigger`, `SplitText`, `ScrollSmoother`, `MorphSVGPlugin`, `Flip`, etc.), Three.js `r128` (`public/js/vendor/three-r128.min.js`), Flubber `0.4.2`
- **Custom Interactive Components:**
  - **Services Cube** (`public/js/components/services-cube.js`, `public/css/components/services-cube.css`)
  - **Works 3D Spiral & Curtain Transition** (`public/js/components/works-spiral.js`, `public/js/components/works-transition.js`)
  - **Portfolio Hover Videos** (`public/js/components/portfolio-hover-videos.js`)
  - **Liquid Glass Navbar + Morphing CTA** (`views/partials/navbar.ejs`)
- **Analytics & Pixels (`views/partials/head.ejs`):** Google Tag Manager (`GTM-NCT3KQLV`), Google Analytics (`G-9P586QVTT9`), Meta Pixel (`1243906680941266`), plus built-in server traffic tracking (`middleware/traffic.js`).

---

## 2. Project Architecture & Directory Structure

```text
Cloutgency/
├── server.js                         # Main Express entry point, middleware, static routing, error handlers
├── package.json                      # Dependencies, npm scripts (start, dev, build), Node >=18 engine
├── nodemon.json                      # Watches code changes while ignoring data/, public/, views/, *.html
├── .env                              # Active environment variables (ignored by Git)
├── .env.example                      # Environment variables template for local & Hostinger production
├── .gitignore                        # Excludes node_modules/, .env, logs, raw >100MB testimonial videos
│
├── constants/
│   ├── readyToWin.js                 # Default copy & images for shared "Ready to Win the Internet?" CTA
│   └── workCategories.js             # Portfolio filter categories (real-estate, fnb, restaurant, lifestyle, HPC)
│
├── data/
│   └── cms_store.json                # Primary local CMS JSON store (seeded on boot, synced with MySQL)
│
├── db/
│   ├── index.js                      # MySQL2 connection pool & auto-creation of form tables
│   ├── cmsStore.js                   # Unified CMS data layer (MySQL sync + JSON cache/fallback + traffic/users)
│   ├── seedData.js                   # Initial seed content (SEO, pages, services, works, blogs, team, careers)
│   └── blogExportMigration.js        # Migrates static HTML blog exports from public/blogs/ into CMS Markdown
│
├── middleware/
│   ├── auth.js                       # requireAuth & requirePrivilege(privilege) RBAC guards
│   ├── pageContent.js                # Visual Page Studio edit/draft/preview engine (data-cms attributes)
│   ├── traffic.js                    # Non-blocking GET page-view logger
│   └── upload.js                     # Multer storage rules & MIME/size validators for uploads
│
├── routes/
│   ├── pages.js                      # Public SSR routes, dynamic blogs/careers, case studies, 301 redirects
│   ├── forms.js                      # POST /api/contact & POST /api/apply (DB logging + SMTP emails)
│   ├── admin.js                      # /admin/* SSR views (Login, Dashboard, Studio, Collections, Users)
│   └── api_admin.js                  # /api/admin/* REST APIs (CRUD, drafts, status toggles, uploads, RBAC)
│
├── views/
│   ├── partials/
│   │   ├── head.ejs                  # SEO meta tags, OG/Twitter tags, fonts, core CSS, GTM/GA/Pixel
│   │   ├── navbar.ejs                # Liquid-glass pill navbar + full-screen yellow overlay menu
│   │   ├── footer.ejs                # Shared footer, jQuery/Webflow/GSAP scripts, page extraScripts
│   │   └── work-card.ejs             # Reusable portfolio card with hover video & title highlight
│   ├── admin/                        # Executive CMS EJS templates (layout, studio, collections, careers, etc.)
│   ├── careers/                      # 14 dedicated career role & application form EJS pages
│   ├── index.ejs                     # Home page (/)
│   ├── about-us.ejs                  # About Us page (/about-us)
│   ├── our-services.ejs              # Services page (/our-services)
│   ├── our-works.ejs                 # Works page (/our-works)
│   ├── blog.ejs                      # Blog listing (/blog)
│   ├── blog-detail.ejs               # Dynamic blog article view (/blogs/:slug)
│   ├── careers.ejs                   # Careers listing (/careers)
│   ├── career-detail.ejs             # Dynamic career opening view (/careers/:slug)
│   ├── contact-us.ejs                # Contact Us page (/contact-us)
│   ├── 404.ejs                       # 404 Not Found / 500 error fallback view
│   └── 401.ejs                       # 401 Unauthorized view
│
├── public/
│   ├── css/                          # normalize.css, webflow.css, cloutgency.css, components/, pages/
│   ├── js/                           # webflow.js, forms.js, vendor/three-r128.min.js, components/, pages/
│   ├── images/                       # Site images + admin uploads (uploads/, blogs/, works/, etc.)
│   ├── videos/                       # Web-optimized MP4/WebM assets + thumbnails + testimonials/optimized/
│   ├── fonts/                        # Local FamiljenGrotesk & Lufga font files
│   ├── blogs/                        # Legacy exported HTML blog articles (fallback & migration source)
│   └── case-study/                   # Static exported HTML case study pages (/case-study/:slug)
│
└── scripts/
    ├── test_server.js                # Verifies all 23 public/career/error routes return expected HTTP codes
    ├── test_api.js                   # Verifies /api/contact and /api/apply validation checks
    ├── test_cms.js                   # End-to-end CMS login, section update, and RBAC tests (port 3000)
    └── ...                           # Webflow extraction/inspection helper utilities
```

---

## 3. Local Development Setup (Step-by-Step)

Follow these exact steps to run the entire application locally on Windows, macOS, or Linux:

### Step 1: Verify Prerequisites
- **Node.js `18.x` or newer** (`node -v` must output `v18.0.0` or higher)
- **npm** (included with Node.js)
- **Git**
- *(Optional)* **MySQL 8.0 / MariaDB** — **Not required for local startup.** If MySQL is not running or credentials are left as placeholders, the application automatically runs on its local `data/cms_store.json` engine without crashing.

### Step 2: Clone the Repository
```bash
git clone https://github.com/digital793/Clout-website.git
cd Cloutgency
```
> **Branch Note:** The active main branch for this repository is **`master`** (not `main`).

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Configure `.env`
Copy `.env.example` to `.env`:
```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

For quick **local development without MySQL or SMTP**, set `.env` like this:
```env
PORT=3000
NODE_ENV=development
SESSION_SECRET=local_dev_secret_change_in_production
COOKIE_SECURE=false

# Leave blank or placeholder if testing with local JSON store only
DB_HOST=localhost
DB_PORT=3306
DB_USER=
DB_PASSWORD=
DB_NAME=

SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_PASS=
CONTACT_RECEIVER=hello@cloutgency.com

SITE_URL=http://localhost:3000
SITE_NAME=Cloutgency
```

### Step 5: Start the Development Server
```bash
# With auto-restart on server/route code changes (nodemon):
npm run dev

# Or standard production-style start:
npm start
```
You should see output similar to:
```text
  ✦ Cloutgency server running
  ✦ Local:   http://localhost:3000
  ✦ Network: http://192.168.x.x:3000
  ✦ ENV:     development
```

### Step 6: Verify Local Endpoints
- **Public Site:** `http://localhost:3000`
- **Admin CMS Login:** `http://localhost:3000/admin/login`

---

## 4. Environment Variables Reference

All configuration values read from `.env` (or Hostinger Environment Variables UI):

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `3000` | HTTP port bound by Express (`0.0.0.0`) |
| `NODE_ENV` | Recommended | `development` | Set to `production` in live environments (enables `combined` logs & 30d static caching) |
| `SESSION_SECRET` | **Yes (Prod)** | Fallback string | Secret key used to sign `express-session` cookies. Generate a strong random string in production. |
| `COOKIE_SECURE` | **Yes (Prod)** | `false` | Set to `true` **only** when `NODE_ENV=production` **and** site is served over HTTPS. If testing production over HTTP (`localhost`), keep `false` or admin login sessions will not persist. |
| `DB_HOST` | Optional | `localhost` | MySQL server hostname |
| `DB_PORT` | Optional | `3306` | MySQL server port |
| `DB_USER` | Optional | — | MySQL username (if omitted along with `DB_NAME`, MySQL pool stays idle and JSON store is used) |
| `DB_PASSWORD` | Optional | — | MySQL password |
| `DB_NAME` | Optional | — | MySQL database name |
| `SMTP_HOST` | Optional | `smtp.hostinger.com` | Outbound SMTP host |
| `SMTP_PORT` | Optional | `465` | Outbound SMTP port (`465` for SSL, `587` for TLS) |
| `SMTP_SECURE` | Optional | `true` | `true` for port `465`, `false` for STARTTLS (`587`) |
| `SMTP_USER` | Optional | — | Email username used for SMTP auth & `From` header (if empty or placeholder, SMTP sending is safely skipped and logged) |
| `SMTP_PASS` | Optional | — | Email account password |
| `CONTACT_RECEIVER` | Optional | `hello@cloutgency.com` | Destination email for contact inquiries & career applications |
| `SITE_URL` | Recommended | `https://cloutgency.com` | Canonical domain URL used for SEO canonicals & Open Graph image URLs |
| `SITE_NAME` | Optional | `Cloutgency` | Site name metadata |

---

## 5. Database & Dual-Persistence Architecture

Cloutgency uses a **hybrid dual-storage architecture** designed for zero-downtime resilience:

1. **In-Memory & JSON Store (`data/cms_store.json`)** via `db/cmsStore.js`:
   - Loaded on server boot (`cmsStore.init()`).
   - If `data/cms_store.json` is missing or invalid, it automatically bootstraps from `db/seedData.js` and runs `migrateBlogsFromWebflow()` (`db/blogExportMigration.js`).
   - Serves reads instantaneously from memory without database latency.
2. **MySQL Sync Layer (`db/index.js` & `db/cmsStore.js`)**:
   - When `DB_NAME` and `DB_USER` are configured, `initDb()` and `cmsStore.init()` automatically create all required tables if they do not exist.
   - CMS mutations write to `data/cms_store.json` **and** upsert/delete in MySQL asynchronously (`ON DUPLICATE KEY UPDATE`).
   - If MySQL is unreachable locally or misconfigured, the server logs a warning (`✦ CMS MySQL initialization warning`) and continues serving 100% of routes and CMS features from `data/cms_store.json`.

### Auto-Created MySQL Tables

| Table | Source | Purpose |
| :--- | :--- | :--- |
| `contact_submissions` | `db/index.js` | Stores contact form leads (`name`, `email`, `phone`, `company`, `service`, `message`) |
| `career_applications` | `db/index.js` | Stores job/internship applications (`name`, `email`, `phone`, `role`, `portfolio`, `resume`, `onsite`, `linkedin`, `message`) |
| `cms_users` | `db/cmsStore.js` | Admin/Editor accounts, bcrypt password hashes, roles, and JSON privileges |
| `cms_seo_settings` | `db/cmsStore.js` | Global SEO & per-path SEO overrides |
| `cms_page_content` | `db/cmsStore.js` | Visual Page Studio published fields & drafts (`studio-home`, `studio-about`, `studio-shared`, etc.) |
| `cms_services` | `db/cmsStore.js` | Services collection records |
| `cms_works` | `db/cmsStore.js` | Portfolio works collection records |
| `cms_case_studies` | `db/cmsStore.js` | Case studies collection records |
| `cms_blogs` | `db/cmsStore.js` | Blog articles collection records |
| `cms_team` | `db/cmsStore.js` | Team members collection records |
| `cms_testimonials` | `db/cmsStore.js` | Client video testimonials collection records |
| `cms_careers` | `db/cmsStore.js` | Career openings & internships records |
| `site_traffic` | `db/cmsStore.js` | Visitor analytics log (`path`, `ip_hash`, `user_agent`, `referrer`) |

---

## 6. Public Website Routes & Frontend Modules

### Core Public Pages (`routes/pages.js`)

| Route | View / Handler | Dynamic CMS Data Used |
| :--- | :--- | :--- |
| `GET /` | `views/index.ejs` via `renderWithEdits` | `works` (`showOnHome`), `testimonials` (`page === 'home'`), `serviceCube`, Page Studio `home` + `shared` edits |
| `GET /about-us` | `views/about-us.ejs` via `renderWithEdits` | `team`, `testimonials` (`page === 'about'`), Page Studio `about` + `shared` edits |
| `GET /our-services` | `views/our-services.ejs` | Dynamic SEO metadata |
| `GET /our-works` | `views/our-works.ejs` via `renderWithEdits` | `works` + `workCategories`, Page Studio `shared` (`Ready to Win`) edits |
| `GET /blog` | `views/blog.ejs` | Live `blogs` sorted by `sortOrder` / `id` |
| `GET /blogs/:slug.html`, `/blogs/:slug`, `/blog/:slug` | `views/blog-detail.ejs` (or `public/blogs/:slug.html` fallback) | Renders Markdown (`renderBlogMarkdown`) with draft protection for non-admins |
| `GET /case-study/:slug` | `public/case-study/:slug.html` | Serves static HTML case study pages directly |
| `GET /contact-us` | `views/contact-us.ejs` | Contact page + `/api/contact` integration (`public/js/forms.js`) |
| `GET /careers` | `views/careers.ejs` | Live `careers` sorted by `sortOrder` |
| `GET /careers/:slug` | `views/careers/:slug.ejs` or `views/career-detail.ejs` | Dedicated templates for legacy roles (`internship`, `apply-job`, `apply-web-internship`, etc.) + dynamic fallback via `career-detail.ejs` for any newly created CMS career |
| `GET /401`, `404` | `views/401.ejs`, `views/404.ejs` | Custom error pages |

### Legacy 301 Redirects
All legacy `.html` URLs (e.g., `/index.html`, `/about.html`, `/our-work.html`, `/careers-internship.html`, `/home`, `/our-work`) automatically `301` redirect to clean canonical paths in `routes/pages.js`.

### Static Asset Fallback Middleware (`server.js`)
If a nested subpage requests a relative path containing `/images/`, `/videos/`, `/fonts/`, `/css/`, or `/js/`, `server.js` resolves it cleanly to `public/...`, and adds `Accept-Ranges: bytes` + `Cache-Control` headers for smooth MP4/WebM video streaming and browser caching.

---

## 7. Executive CMS & Admin Panel Guide

Access the Executive CMS at **`/admin/login`**.

### Default Super Admin Credentials
On initial database/JSON boot (`db/cmsStore.js`), a default Super Admin account is seeded:
- **Email / Username:** `admin@cloutgency.com` (or `superadmin`)
- **Password:** `admin`

> **⚠️ IMPORTANT SECURITY STEP FOR PRODUCTION:** Log in immediately after deploying, go to **User Permissions** (`/admin/users`), create your personal Super Admin account with a strong password, and replace or remove/disable use of the default `admin` password.

### CMS Modules & Privileges

Every admin module is protected by `requireAuth` and `requirePrivilege(privilege)` (`middleware/auth.js`). Sessions expire after **2 hours of inactivity** (`rolling: true`).

| Admin Route | Sidebar Label | Required Privilege | Capabilities |
| :--- | :--- | :--- | :--- |
| `/admin/dashboard` | **Dashboard** | `dashboard` | 24h/7d/total page-view metrics, hourly chart, top URLs, recent form leads, collection counts |
| `/admin/forms` | **Form Inquiries** | `forms` | View Contact & Career form submissions with applicant details, resume/portfolio links |
| `/admin/collections/services` | **Services** | `services` | Manage homepage 3D Services Cube cards (`serviceCube`), `*star*` highlight syntax, bullet points, square image/video + poster upload |
| `/admin/collections/works` | **Our Works** | `works` | Manage portfolio cards (`works`), category (`real-estate`, `fnb`, `restaurant`, `lifestyle`, `HPC`), `showOnHome` flag, highlight text, tags, image & hover video, and card display reordering (`POST /api/admin/collections/works/order`) |
| `/admin/collections/case_studies` | **Case Studies** | `case_studies` | Manage case study collection records + Draft/Live controls |
| `/admin/collections/blogs` | **Blogs & Articles** | `blogs` | Fullscreen Markdown Blog Studio with live preview, cover upload, inline image upload, tags, slug uniqueness validation, Draft/Live controls |
| `/admin/collections/team` | **Team** | `team` | Manage team profiles, department, front image & hover alternate image (`altImage`), LinkedIn link, Draft/Live controls |
| `/admin/collections/testimonials` | **Testimonials** | `testimonials` | Separate **Home page** and **About Us page** video testimonials, video/poster upload, quote, sort order |
| `/admin/collections/careers` | **Careers & Hiring** | `careers` | Manage full-time & internship roles, auto-slugs, requirements/responsibilities/perks lists, filter tabs (`All`, `Live on Site`, `Drafts`, `Full Time`, `Internships`), search, 1-click Live/Draft toggle |
| `/admin/ready-to-win` | **Ready to Win** | `pages` | Edit shared `"Ready to Win the Internet?"` heading, CTA button/link, astronaut image, and 5 background cards synced across Home, About Us, and Our Works |
| `/admin/pages` & `/admin/pages/:slug` | **Pages Editor** | `pages` | Interactive visual **Page Studio** (`home`, `about`) with desktop/tablet/mobile viewports, double-click inline editing, `**bold**`/`*italic*`/`[link](url)` formatting, color/font/weight/scale & section background/visibility styling, image focus point & alt text, undo/redo, Draft saving, `?studio=draft` preview, and version history (up to 25 snapshots with 1-click restore) |
| `/admin/seo` | **SEO & Metadata** | `seo` | Global SEO defaults + per-route Title, Description, Canonical, OG Title/Description/Image with live Google & Social preview cards |
| `/admin/media` | **Media Manager** | `assets` | Drag-and-drop uploader (`public/images/uploads/`) with one-click URL copy |
| `/admin/users` | **User Permissions** | `users` | Super Admin user creation, role assignment (`superadmin` / `editor`), and granular checkbox RBAC privileges |

---

## 8. Universal Draft & Publish Live Workflow

Both **Collections** and **Visual Page Studio** support drafting changes safely before publishing them to visitors:

### A. Collections & Careers Draft System
- **Standardized Status Fields (`routes/api_admin.js`):** Every item saved through `POST /api/admin/collections/:key` or toggled via `PATCH /api/admin/collections/:key/:id/toggle` stores:
  - `status`: `'draft'` or `'published'`
  - `isActive`: `boolean` (`false` when draft)
  - `isPublished`: `boolean` (`false` when draft)
- **Public Filtering (`routes/pages.js`):**
  - `isItemLive(item)` hides any item with `status === 'draft'`, `isActive === false`, or `isPublished === false` from `/`, `/about-us`, `/our-works`, `/blog`, and `/careers`.
  - Direct slug URLs (`/blogs/:slug`, `/careers/:slug`) return `404` to public visitors if the item is a draft, while **logged-in admins** can still preview them via the **Preview** button.
- **1-Click Toggle:** Click the `Live ●` / `Draft ⏻` badge or action button on any card in Careers or Collections to toggle visibility immediately.

### B. Pages Studio Draft System (`middleware/pageContent.js`)
- Edits saved as draft are stored separately in `studio-draft-<page>` (and `studio-draft-shared` for Ready to Win).
- **Live site visitors** never see draft edits.
- **Admins** can preview unpublished Page Studio edits by visiting `/?studio=draft` or `/about-us?studio=draft` while logged in, or reset to template originals via `?studio=original`.
- Clicking **Publish Live** snapshots the previous live state into `studio-history-<page>` (up to 25 versions for 1-click restore), merges edits into `studio-<page>` / `studio-shared`, and clears the draft.

---

## 9. Media Assets, Uploads & Repository Hygiene

All site images and videos are **100% self-hosted on Hostinger** inside `public/` — no external CDN is required.

### Upload Endpoints & Limits (`middleware/upload.js`)
- **General Media & Studio Images (`/api/admin/media/upload`, `/api/admin/studio-upload`):**
  - Saved to `public/images/uploads/`
  - Max size: **50 MB** (`.jpg`, `.jpeg`, `.png`, `.webp`, `.svg`, `.gif`, `.mp4`, `.webm`, `.pdf`; Studio upload enforces `image/*` MIME)
- **Works Uploads (`/api/admin/works/upload/:type`):**
  - Images saved to `public/images/works/` (**20 MB** max)
  - Videos saved to `public/videos/works/` (**200 MB** max, `.mp4`/`.webm`)
- **Services & Testimonials Uploads (`/api/admin/services/upload/:type`, `/api/admin/testimonials/upload/:type`):**
  - Saved to `public/images/services/` or `public/videos/services/`, and `public/images/testimonials/` or `public/videos/testimonials/`
- **Blog Cover & Inline Images (`/api/admin/blogs/upload/image`, `/api/admin/blogs/upload/inline-image`):**
  - Saved to `public/images/blogs/` (**20 MB** max)

### Important Git & Media Rules (Hostinger Clone Timeout Prevention)
- Hostinger Managed Node.js deployments enforce a ~5–7 minute `git clone` timeout.
- Never commit unoptimized raw camera dumps or >100 MB video files to Git.
- `.gitignore` explicitly blocks `public/videos/testimonials/*.mp4` while allowing compressed web videos in `public/videos/testimonials/optimized/`.
- Keep `public/videos/` lean with web-compressed `.mp4` / `.webm` files (currently ~180 MB across 77 active files).

---

## 10. API Reference

### Public Form Endpoints (`routes/forms.js`)
- `POST /api/contact`
  - **Body (JSON):** `{ name, email, phone, company, service, message, budget }` (`name`, `email`, `message` required)
  - **Behavior:** Sanitizes inputs, logs to `data/cms_store.json` + MySQL `contact_submissions`, sends HTML notification to `CONTACT_RECEIVER`, and sends confirmation auto-reply to sender (when SMTP is configured).
- `POST /api/apply`
  - **Body (JSON):** `{ name, email, phone, role, resume, portfolio, onsite, linkedin, message }` (`name`, `email`, `role` required)
  - **Behavior:** Logs to `data/cms_store.json` + MySQL `career_applications` and sends email notification to `CONTACT_RECEIVER`.

### Admin Auth & APIs (`routes/admin.js`, `routes/api_admin.js`)
- `POST /admin/login` — Authenticates email or username + password against `cms_users` / `cmsStore`
- `GET /admin/logout` — Destroys admin session
- `POST /api/admin/pages/:slug/:section` — Updates a page section (`pages` privilege)
- `POST /api/admin/studio/:page` — Snapshots current version to history, publishes Page Studio `fields` (`home` or `about`), and clears draft
- `POST /api/admin/studio/:page/draft` — Saves Page Studio draft
- `DELETE /api/admin/studio/:page/draft` — Discards Page Studio draft
- `GET /api/admin/studio/:page/history` — Lists saved Page Studio snapshots (up to 25 versions)
- `POST /api/admin/studio/:page/history/:id/restore` — Restores a previous Page Studio snapshot (saving current live state first)
- `POST /api/admin/ready-to-win` — Saves shared `cta.*` fields (`pages` privilege)
- `POST /api/admin/seo/global` & `POST /api/admin/seo/page` — Updates SEO config (`seo` privilege)
- `POST /api/admin/collections/:key` — Creates/updates item in `services`, `works`, `caseStudies`, `blogs`, `team`, `testimonials`, `serviceCube`, or `careers`
- `POST /api/admin/collections/works/order` — Persists card display `sortOrder` across Our Works (`works` privilege)
- `PATCH /api/admin/collections/:key/:id/toggle` — Toggles or sets `draft` / `published` status
- `DELETE /api/admin/collections/:key/:id` — Deletes an item from a collection
- `POST /api/admin/users`, `PUT /api/admin/users/:id/privileges`, `DELETE /api/admin/users/:id` — User & RBAC management (`users` privilege)
- `POST /api/admin/media/upload`, `/studio-upload`, `/works/upload/:type`, `/services/upload/:type`, `/testimonials/upload/:type`, `/blogs/upload/image`, `/blogs/upload/inline-image` — Asset uploads

---

## 11. Testing & Verification Scripts

Run these checks before pushing or deploying:

### 1. Full Route Health Check (23 routes)
Starts an ephemeral Express instance and checks every core public route, career subpage, `/404`, and `/401`:
```bash
node scripts/test_server.js
```
Expected result: `🎉 ALL ROUTES PASSED SUCCESSFULLY!`
*(Note: running `test_server.js` appends test hits to `data/cms_store.json` traffic; discard with `git checkout -- data/cms_store.json` before committing if unneeded.)*

### 2. Form API Validation Check
Verifies 400 validation errors on invalid `/api/contact` and `/api/apply` payloads:
```bash
node scripts/test_api.js
```

### 3. End-to-End Admin CMS Integration Test
With the server running on port `3000` (`npm start` or `npm run dev`), run:
```bash
node scripts/test_cms.js
```
Tests login, session cookies, dashboard, page studio, SEO, users, hero update, and dynamic RBAC updates.

### 4. Security Dependency Audit
```bash
npm audit
```
Expected result: `found 0 vulnerabilities`.

---

## 12. Production Deployment Guide (Hostinger)

You can deploy Cloutgency on **Hostinger Managed Node.js Hosting (Git Deploy)** or a **Hostinger VPS (Ubuntu + Nginx + PM2)**.

### Pre-Deployment Checklist
1. **Verify `package.json` Build & Start Scripts:**
   - `"build": "echo 'Build complete'"` *(must **not** run `node server.js` or Hostinger builds will hang)*
   - `"start": "node server.js"`
2. **Run Local Verification Suite Before Pushing:**
   ```bash
   npm audit
   node scripts/test_server.js
   node scripts/test_api.js
   ```
3. **Keep Media Lean for Git:** Confirm no uncompressed raw videos exist in the commit (`.gitignore` excludes `public/videos/testimonials/*.mp4` while preserving `public/videos/testimonials/optimized/`).

---

### Option A: Hostinger Managed Node.js Web App (Recommended)

#### Step 1: Prepare Your GitHub Repository
Ensure all changes are committed and pushed to **`master`**:
```bash
git status
git add .
git commit -m "chore: prepare release"
git push origin master
```

#### Step 2: Create & Configure the MySQL Database in Hostinger hPanel
1. Log in to **Hostinger hPanel** → **Databases → Management**.
2. Create a new MySQL database (e.g., `u123456789_cloutgency`) and database user (e.g., `u123456789_clout`) with a strong password.
3. Keep `DB_HOST=localhost` and `DB_PORT=3306`.
4. Note these credentials for Step 4. *(Tables are created automatically when `server.js` boots.)*

#### Step 3: Create / Configure Email (Hostinger Titan Mail)
1. In **hPanel → Emails → Email Accounts**, create or verify your sender account (e.g., `hello@cloutgency.com`).
2. Save the mailbox password and SMTP settings:
   - Host: `smtp.hostinger.com`
   - Port: `465` (`SMTP_SECURE=true`)

#### Step 4: Configure the Node.js App & Git Deployment in Hostinger hPanel
1. Go to **Websites → Deployments** (or **Node.js** settings in hPanel).
2. Connect your GitHub repository:
   - **Repository:** `github.com/digital793/Clout-website`
   - **Branch:** `master`
   - **Framework:** `Express`
   - **Node version:** `18.x` (or `20.x` — matches `"engines": { "node": ">=18.0.0" }`)
   - **Root directory:** `./`
   - **Build command:** `npm run build` *(already defined in `package.json` as `echo 'Build complete'` — **never** set build command to `node server.js` or the build will hang)*
   - **Start command:** `npm start` (or entry file `server.js`)
3. Open **Environment Variables** in hPanel and add all production keys:
   ```env
   NODE_ENV=production
   PORT=3000
   SESSION_SECRET=<your-64-char-random-secret>
   COOKIE_SECURE=true
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=<your-hostinger-db-user>
   DB_PASSWORD=<your-hostinger-db-password>
   DB_NAME=<your-hostinger-db-name>
   SMTP_HOST=smtp.hostinger.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=hello@cloutgency.com
   SMTP_PASS=<your-email-password>
   CONTACT_RECEIVER=hello@cloutgency.com
   SITE_URL=https://cloutgency.com
   SITE_NAME=Cloutgency
   ```

#### Step 5: Deploy & Verify
1. Click **Deploy / Redeploy** in hPanel → **Deployments**.
2. Watch the **Build logs**:
   - `Cloning repository` should finish quickly (no timeout).
   - `npm install` installs dependencies and runs `npm run build` (`Build complete`).
   - Application starts via `server.js`.
3. Check **Runtime logs** for:
   - `✦ Database pool initialized`
   - `✦ Database tables verified`
   - `✦ CMS: MySQL tables verified & synchronized`
   - `✦ Cloutgency server running`

#### Step 6: Post-Deployment Verification Checklist
1. Visit `https://your-domain.com/` — verify hero, Services Cube, Works cards, and Customer Stories video playback.
2. Visit `https://your-domain.com/our-works` — verify 3D spiral, category filters, and hover videos.
3. Visit `https://your-domain.com/careers` & `/blog` — verify live listings load and draft items stay hidden.
4. Submit a test inquiry on `/contact-us` and confirm it appears in `/admin/forms` and triggers SMTP email.
5. Log in at `/admin/login` (`admin@cloutgency.com` / `admin` on fresh install), **immediately create/update a strong Super Admin password**, and test saving a Draft vs Publishing Live (confirm Draft items remain hidden from public visitors).

---

### Option B: Hostinger VPS (Ubuntu / Debian + Nginx + PM2)

1. **Install Node.js 20, Git, and PM2:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get update && sudo apt-get install -y nodejs git nginx
   sudo npm install -g pm2
   ```

2. **Clone & Configure Application:**
   ```bash
   sudo mkdir -p /var/www/cloutgency
   sudo chown -R $USER:$USER /var/www/cloutgency
   git clone -b master https://github.com/digital793/Clout-website.git /var/www/cloutgency
   cd /var/www/cloutgency
   npm ci --omit=dev
   cp .env.example .env
   nano .env
   ```
   *(Fill in `SESSION_SECRET`, `COOKIE_SECURE=true`, MySQL credentials, SMTP credentials, and `SITE_URL`.)*

3. **Start with PM2 (Cluster or Fork Mode):**
   > **Note on Sessions:** Because `express-session` uses in-memory `MemoryStore` by default and writes CMS edits to `data/cms_store.json`, run **1 PM2 instance** (fork mode) so sessions and file writes never split across worker processes:
   ```bash
   pm2 start server.js --name cloutgency
   pm2 save
   pm2 startup
   ```

4. **Configure Nginx Reverse Proxy + Large Upload Limit:**
   Create `/etc/nginx/sites-available/cloutgency`:
   ```nginx
   server {
       listen 80;
       server_name cloutgency.com www.cloutgency.com;

       # Allow video/image uploads up to 200MB (matches multer work video limit)
       client_max_body_size 210M;

       location / {
           proxy_pass http://127.0.0.1:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   Enable site and SSL via Certbot:
   ```bash
   sudo ln -s /etc/nginx/sites-available/cloutgency /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d cloutgency.com -d www.cloutgency.com
   ```

5. **Updating Later on VPS:**
   ```bash
   cd /var/www/cloutgency
   git pull origin master
   npm ci --omit=dev
   pm2 restart cloutgency
   ```

---

## 13. Troubleshooting & Maintenance

| Issue | Cause | Resolution |
| :--- | :--- | :--- |
| **Hostinger build hangs or times out during `Cloning repository`** | Repository bloated with large uncompressed videos (>500 MB–2 GB) | Keep uncompressed videos out of Git (`.gitignore` excludes `public/videos/testimonials/*.mp4`). Compress videos before committing to `public/videos/`. |
| **Hostinger build step hangs indefinitely** | Build script set to `node server.js` | Keep `"build": "echo 'Build complete'"` in `package.json`. Use `npm start` only for runtime. |
| **Admin login redirects back to `/admin/login` repeatedly** | `NODE_ENV=production` with `COOKIE_SECURE=true` accessed over plain `http://` | Either access the site over `https://` or set `COOKIE_SECURE=false` when testing locally over `http://`. |
| **Error `src refspec main does not match any` when pushing** | Repository uses `master`, not `main` | Always push/pull using `git push origin master` and `git pull origin master`. |
| **MySQL warning on startup (`Access denied` / `ECONNREFUSED`)** | Placeholder or unreachable DB credentials in `.env` | Normal during offline/local dev — CMS automatically falls back to `data/cms_store.json`. In production, verify `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in hPanel. |
| **Uploaded files missing after Hostinger container rebuild** | Ephemeral filesystem on Managed Node.js redeploy if files aren't in Git or persistent storage | Back up `public/images/uploads/`, `public/videos/`, and `data/cms_store.json` (or MySQL database) regularly, or commit permanent curated assets to `master`. |
