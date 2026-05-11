# CO WORK.CA — Montreal Coworking Site

Production-ready landing page for **CO WORK.CA**, a Montreal coworking brand.
Built with React 19 + TypeScript + Tailwind v4 on TanStack Start (Vite 7).

---

## 1. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:8080 (or whichever port Vite reports).

---

## 2. Build for production

```bash
npm run build
```

> ⚠️ **Important note about hosting**
>
> This project uses **TanStack Start**, which is an SSR framework that targets
> a JavaScript runtime (Cloudflare Workers / Node). The default `npm run build`
> output is **not** a pure static `dist/` folder ready for shared cPanel
> hosting like MochaHost.
>
> The easiest production deployment is the **Publish** button inside Lovable
> (one click, custom domain supported).
>
> If you want to host on **MochaHost / cPanel**, see the section below.

---

## 3. MochaHost / cPanel deployment

MochaHost shared hosting runs Apache and serves static files from
`public_html/`. Two options:

### Option A — Publish via Lovable, point your domain (recommended)

1. Click **Publish** in the Lovable editor → your site goes live at a
   `.lovable.app` URL.
2. In Lovable: **Project Settings → Domains** → add your custom domain.
3. In MochaHost cPanel → **Zone Editor** (or DNS), point your domain's
   `A` / `CNAME` records to the values Lovable shows you.
4. Done — no file upload required.

### Option B — Upload a static build to `public_html`

If you want the files physically on MochaHost, convert the project to a
plain SPA build first (remove TanStack Start SSR; use Vite's static build),
then:

1. Run `npm run build`.
2. Open the generated `dist/` folder.
3. **Select all files _inside_ `dist/`** (not the folder itself) and zip them.
4. Log in to MochaHost → **cPanel**.
5. Open **File Manager**.
6. Navigate to `public_html/`.
7. Click **Upload**, upload your `.zip`.
8. Back in File Manager, right-click the `.zip` → **Extract** into `public_html/`.
9. Confirm `index.html` is **directly inside** `public_html/`
   (not nested in `public_html/dist/`).
10. Visit your domain in a browser to verify.

#### SPA routing on Apache

Client-side routes (like `/about`) will 404 on refresh unless Apache falls
back to `index.html`. The included `public/.htaccess` handles this — it gets
copied into `dist/` automatically by Vite, so it ends up in `public_html/`
when you upload.

---

## 4. Connect a custom domain

Inside cPanel:
- **Domains** → **Create A New Domain** (or **Aliases**) → enter your domain.
- Make sure DNS at your registrar points to MochaHost's nameservers.
- In **SSL/TLS Status**, run **AutoSSL** to issue a free Let's Encrypt cert.
- Once HTTPS is working, uncomment the "Force HTTPS" block in `.htaccess`.

---

## 5. Replacing placeholders

| What | Where |
|---|---|
| Hero & location images | `src/assets/*.jpg` |
| Locations list & pricing | `src/data/locations.ts` |
| Workspace product cards | `src/data/products.ts` |
| Amenities list | `src/data/amenities.ts` |
| FAQ entries | `src/data/faqs.ts` |
| SEO title / description / JSON-LD | `src/routes/index.tsx` |
| Header nav & top banner | `src/components/site/Header.tsx` |
| Footer columns & social | `src/components/site/Footer.tsx` |

### Wiring up the lead form

`src/components/site/LeadForm.tsx` currently validates client-side and shows
a thank-you message. To actually receive submissions, replace the `onSubmit`
handler with one of:

- **Formspree / Getform / Web3Forms** — a `POST` to a hosted endpoint, no
  backend needed. Works on MochaHost.
- **MochaHost mail** — a small PHP script in `public_html/` that uses
  `mail()` to email the form payload.
- **Lovable Cloud** — enable Cloud and call a server function.

---

## 6. Tech notes

- Brand: **CO WORK.CA** — original copy and assets, no protected third-party
  brand elements.
- Design tokens live in `src/styles.css` (`oklch` color space).
- Fonts: Fraunces (display) + Inter (body), loaded from Google Fonts.
- SEO: title, meta description, Open Graph, canonical, and
  `CoworkingSpace` + `FAQPage` JSON-LD are set in `src/routes/index.tsx`.
