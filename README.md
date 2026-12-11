# Minh & Thy — Wedding Website

A standalone, zero-build wedding website for **Thy Do & Minh Hoang** (December 25, 2026 — Ho Chi Minh City, Vietnam), ready for **GitHub Pages**.

## What's Included

- **Zola Merryton-inspired aesthetic**: Warm cream (`#FCF8F5`), deep forest green (`#0A3D1F`), editorial serif typography, local copies of all 5 sunset beach engagement photos, watercolor botanical garlands, butterfly motif, and 8 registry illustrations.
- **English / Vietnamese (`EN | VI`) bilingual toggle**: Translates every section and saves the guest's language choice.
- **Interactive Saigon Map**: Built-in Leaflet map pinning **GEM Center**, **Tan Son Nhat Airport (SGN)**, and Districts **1, 3, 2 (Thảo Điền), and 7** with quick-focus pills and Google Maps links.
- **Our Story & Photo Gallery Lightbox**: Customizable milestone timeline + full-screen photo viewer.
- **Schedule with `.ics` Calendar Export**: Guests can download calendar invites for *Lễ Xin Dâu*, *Lễ Rước Dâu*, and the *GEM Center Reception* (with `Asia/Ho_Chi_Minh` timezone).
- **Standalone Cash-Fund Registry**: Filterable funds with a payment modal supporting **Venmo**, **Zelle**, and **VietQR / Vietnamese Bank Transfer** (copy buttons + optional QR images).
- **Standalone RSVP Form**: Collects party size, guest names, event selection, dietary notes, and swing-dance song requests—connects to **Google Sheets** (free) or **Formspree**.

---

## Quick Customization Checklist

Everything you need to personalize lives in **[`js/data.js`](js/data.js)**:

1. **Payment handles & QR codes (`config.payments`)**
   - Update your Venmo `@handle`, Zelle email/phone, and Vietnamese bank account details.
   - *(Optional)* Save your QR code images into `assets/qr/` (e.g. `assets/qr/venmo-qr.png`, `assets/qr/vietqr.png`) and set `qrImage` in `js/data.js`.
2. **Our Story (`i18n.en.story` & `i18n.vi.story`)**
   - Replace the placeholder chapters with your real milestones and dates.
3. **Add more photos (`photos`)**
   - Drop new photos into `assets/images/` and add an entry to `photos` in `js/data.js`.
4. **Colors & Fonts (`css/styles.css`)**
   - Edit the CSS variables at the top of `css/styles.css` (`--bg-cream`, `--forest`, `--gold-accent`, etc.).
5. **Connect Live RSVPs (`config.rsvp.endpoint`)**
   - **Option A — Free Google Sheets (Recommended):** Follow the 5-step comment at the top of [`rsvp-google-sheet.gs`](rsvp-google-sheet.gs) and paste your Web App URL into `config.rsvp.endpoint`.
   - **Option B — Formspree:** Create a free form at [formspree.io](https://formspree.io) and paste your `https://formspree.io/f/...` URL into `config.rsvp.endpoint`.

---

## Deploy to GitHub Pages (Free)

### Option 1: Using Git CLI
```bash
cd C:\Users\minhh\minh-thy-wedding
git init -b main
git add .
git commit -m "Initial wedding website"
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

### Option 2: Without installing Git (GitHub Web or GitHub Desktop)
1. Create a new public repository on GitHub (e.g., `minh-thy-wedding`).
2. Upload all files & folders from `C:\Users\minhh\minh-thy-wedding` (keeping the `assets/`, `css/`, and `js/` folders intact).

### Enable GitHub Pages
1. Open your repository on GitHub -> **Settings** -> **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. In ~1–2 minutes your site will be live at `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`.

### Optional: Custom Domain (e.g., `minhandthy.com`)
1. Add a file named `CNAME` in the repo root containing just your domain (e.g., `minhandthy.com`).
2. In your domain registrar's DNS settings, point `A` records to GitHub Pages IPs (`185.199.108.153`, `.109.153`, `.110.153`, `.111.153`) and a `CNAME` for `www` to `<YOUR_USERNAME>.github.io`.
3. Enable **Enforce HTTPS** under **Settings → Pages**.
