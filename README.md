# Lowmeyl Parfum — Catalog & Ordering Website

A single-page perfume catalog with an integrated cart and WhatsApp/Instagram
ordering flow for the brand **Lowmeyl**. Built with plain HTML, CSS, and
vanilla JavaScript — no frameworks, no build step, no external dependencies.
Designed for deployment to GitHub Pages.

> **WARNING — Sample data.** All product names, prices, descriptions, scent
> notes, occasions, and illustrations in `script.js` are **fictional sample
> data** and must be replaced with real product information before publishing.
> The Instagram handle `@lowmeyl` and the WhatsApp number
> `6281242760809` should also be verified as correct.

> **WARNING — Public WhatsApp number.** The WhatsApp number is stored as a
> constant in `script.js` and is visible to anyone who reads the page source.
> This is by design (it is a customer-service number), but be aware that it
> cannot be hidden. To change it, see [Change WhatsApp number](#change-whatsapp-number).

## Features

- Hero section with brand name and tagline
- Responsive product grid (8 sample products)
- Inline SVG bottle illustrations (one pastel color per product, generated
  by code — no image files)
- Occasion badge on each card (Santai / Formal / Serbaguna) — always shows
  the label text, not color alone
- Search by name, filter by category / scent / price / occasion ("Suasana")
- Sort by lowest price, highest price, or name A–Z
- "Hapus filter" button that resets all filters including occasion
- "Parfum tidak ditemukan" message when no products match
- Product detail modal with scent notes (top, middle, base), description,
  size, occasion badge + occasion note, "Tambah ke Keranjang" and
  "Tanya via WhatsApp" buttons
- Shopping cart drawer:
  - Cart icon in header with item-count badge and aria-live announcements
  - Quantity controls (+/-), remove button, per-item subtotal, total
  - Empty-cart message ("Keranjang masih kosong") with link back to collection
  - "Kosongkan keranjang" button
  - Cart persists in localStorage (only product IDs and quantities)
- Order form inside the cart: name, phone, address, city, optional note
  - Read-only order summary
  - "Pembayaran dibahas lewat chat setelah pesanan terkirim" notice
- "Pesan via WhatsApp" — builds an Indonesian order message and opens
  `https://wa.me/<number>?text=<encoded message>` pre-filled
- "Pesan via Instagram" — copies the same message to clipboard, then opens
  Instagram. Fallback: shows the message in a read-only textarea if
  clipboard is unavailable
- "Tanya via WhatsApp" link in footer and detail modal
- Instagram link in header and footer
- About section and ordering/shipping FAQ (updated for cart + chat payment)
- Indonesian language for all visible text
- Accessibility: skip link, keyboard navigation, focus trap in modal and
  cart drawer, Esc-to-close, focus restored to trigger element, ARIA labels,
  aria-live for cart count
- Respects `prefers-reduced-motion`
- Strict Content Security Policy (no inline scripts or styles)
- System fonts only (no Google Fonts or external CSS)

## File structure

```
lowmeyl-parfum/
├── index.html      # Page markup (semantic HTML, meta tags, CSP, cart drawer)
├── style.css       # Pastel theme, cart drawer, order form, occasion badges
├── script.js       # Product data, cart, filtering, modal, order logic
├── favicon.svg     # SVG pastel bottle icon
├── README.md       # This file
└── .gitignore      # Ignores OS/editor cruft, never .env
```

All file paths in the HTML are **relative** (`./style.css`, `./script.js`,
`./favicon.svg`) so the site works whether served from a GitHub Pages root
or a subfolder.

## Run locally

### Option A — open the file directly

Just double-click `index.html` (or right-click → Open With → your browser).

Note: the strict Content Security Policy may block resources under the
`file://` protocol in some browsers. If the page does not render correctly,
use Option B.

### Option B — local HTTP server (recommended)

Python 3:

```bash
cd lowmeyl-parfum
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

Node.js alternative:

```bash
cd lowmeyl-parfum
npx serve .
```

## Deploy to GitHub Pages

1. **Create a GitHub repository** (e.g. `lowmeyl-parfum`).

2. **Upload the contents of the `lowmeyl-parfum/` folder** to the repository
   root. The repository root should directly contain `index.html`,
   `style.css`, `script.js`, `favicon.svg`, `README.md`, and `.gitignore`.
   Do **not** upload the `lowmeyl-parfum/` folder itself as a subfolder —
   GitHub Pages needs `index.html` at the root of the repository.

   Via Git:

   ```bash
   cd lowmeyl-parfum
   git init
   git add .
   git commit -m "Lowmeyl Parfum catalog with cart and ordering"
   git branch -M main
   git remote add origin https://github.com/USERNAME/lowmeyl-parfum.git
   git push -u origin main
   ```

3. **Enable GitHub Pages**:
   - Go to the repository **Settings** tab.
   - In the left sidebar, click **Pages**.
   - Under **Build and deployment**, set **Source** to **Deploy from a branch**.
   - Set **Branch** to `main` (or `master`) and folder to `/ (root)`.
   - Click **Save**.

4. Wait 1–2 minutes. Your site will be live at:
   `https://USERNAME.github.io/lowmeyl-parfum/`

## Customizing

### Replace sample products

Open `script.js` and edit the `PRODUCTS` array at the top. Each product has:

| Field           | Type   | Description                                          |
|-----------------|--------|------------------------------------------------------|
| `id`            | number | Unique identifier                                    |
| `name`          | string | Product name (shown on card and modal)               |
| `category`      | string | Scent family (used in filter)                        |
| `topNotes`      | array  | Top note ingredients                                 |
| `middleNotes`   | array  | Middle note ingredients                              |
| `baseNotes`     | array  | Base note ingredients                                |
| `size`          | string | Bottle size, e.g. "50 ml"                            |
| `price`         | number | Price in IDR (formatted as Rupiah automatically)     |
| `color`         | string | Pastel hex color for bottle illustration             |
| `summary`       | string | Short one-line scent summary (card)                  |
| `description`   | string | 1–2 sentence description (modal)                     |
| `occasion`      | string | "santai", "formal", or "serbaguna"                   |
| `occasionNote`  | string | Indonesian note about when to wear it (modal)        |

### Change WhatsApp number

At the top of `script.js`, find this constant:

```javascript
var WHATSAPP_NUMBER = '6281242760809';
```

Change the value to the new number in international format (digits only,
country code first, no `+` sign). This automatically updates:
- The "Pesan via WhatsApp" order button
- The "Tanya via WhatsApp" links in the footer and product modal
- All `wa.me` URLs

The number is also hard-coded in the footer link in `index.html`. Search for
`6281242760809` in `index.html` and update the `href` there too.

> **Reminder:** The WhatsApp number is public. Anyone who views the page
> source or opens the browser DevTools can see it. This is unavoidable for a
> client-side ordering flow.

### Change colors

Edit the CSS custom properties in `:root` at the top of `style.css`.

### Change Instagram link

Search for `https://instagram.com/lowmeyl` in `index.html` and
`script.js`, and replace with the correct URL if different.

## Browser support

Tested in current versions of Chrome, Firefox, and Safari. Uses standard
features only (ES5/ES6 JavaScript, CSS Grid, Flexbox, `navigator.clipboard`).

## Font credits

This site uses two self-hosted typefaces (WOFF2 files in `./assets/fonts/`):

- **Cormorant Garamond** — designed by Christian Thalmann (Catharsis Fonts). Used for headings and brand/display text.
- **Jost** — designed by Owen Earl (indestructible type*). Used for body and UI text.

Both fonts are licensed under the **SIL Open Font License 1.1 (OFL)**.
The font files are self-hosted in this project (no Google Fonts, no CDN).

Font files expected by `style.css` (latin subset):
- `assets/fonts/cormorant-garamond-latin-500.woff2`
- `assets/fonts/cormorant-garamond-latin-700.woff2`
- `assets/fonts/jost-latin-400.woff2`
- `assets/fonts/jost-latin-500.woff2`
- `assets/fonts/jost-latin-600.woff2`

## License

All rights reserved. This code is provided for the Lowmeyl brand only.
