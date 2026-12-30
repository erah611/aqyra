# AQYRA Consulting: Website

The marketing website for **AQYRA Consulting**, built as a **static site** in plain HTML, CSS and JavaScript. It needs no PHP, database, frameworks, build tools or Node.js, so it runs on any web host, including standard cPanel / shared hosting.

> **Status:** Homepage in progress: the hero, "How AQYRA Works" and the "first step" card are complete, with light and dark themes. Deployed for review at **aqyra.com/testing/** (not yet live at the root).

---

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Running locally](#running-locally)
- [Project structure](#project-structure)
- [Editing content](#editing-content)
- [Cache-busting versions](#cache-busting-versions)
- [Styling and CSS architecture](#styling-and-css-architecture)
- [Light and dark themes](#light-and-dark-themes)
- [Responsive breakpoints](#responsive-breakpoints)
- [JavaScript](#javascript)
- [Assets: logos and fonts](#assets-logos-and-fonts)
- [Adding a new page](#adding-a-new-page)
- [Deploying to cPanel](#deploying-to-cpanel)
- [Conventions](#conventions)
- [Known placeholders / to do](#known-placeholders--to-do)
- [Changelog](#changelog)

---

## Features

- Pure static HTML: one file per page, no server-side code
- Light and dark themes:
  - dark by default on the first visit (whatever the system setting)
  - remembers a manual choice in `localStorage`
  - no flash of the wrong theme on load
  - smooth colour transition when switching
- Sticky header that turns into a single floating, see-through bar (logo + links) once the page is scrolled
- Mobile-first responsive layout, from 320px phones up to large desktops
- Accessible markup:
  - semantic HTML5 landmarks and a skip link
  - visible keyboard focus
  - ARIA on the menu and theme toggle
  - respects `prefers-reduced-motion`
- Self-hosted fonts and optimized logos (no third-party requests)
- Cache-busting asset URLs (`?v=` version strings)
- cPanel-ready `.htaccess`: compression, caching, security headers
- One-click cPanel Git deployment (`.cpanel.yml`) to a testing folder (`aqyra.com/testing/`). Testing copies are automatically hidden from search engines.

## Requirements

- Any web server that can serve static files
- For production: Apache with `.htaccess` support (standard on cPanel), which enables the caching, compression, security and `noindex` rules
- No PHP, database, Composer or Node.js required

## Running locally

Use any static file server from the project root. For example:

```bash
python -m http.server 8000
# or, if PHP happens to be installed:
php -S localhost:8000
```

Then open <http://localhost:8000>.

> Opening `index.html` directly from disk (`file://`) mostly works, but some browsers block web fonts and `localStorage` on `file://` pages. Use a local server for accurate testing.
>
> Local servers ignore `.htaccess`, so the caching, compression, security and `noindex` rules only take effect on Apache. Everything else behaves the same.

## Project structure

```text
aqyra/
├── index.html                 # Homepage: complete page (head, header, sections, full footer)
├── about.html                 # About Us page
├── contact.html               # Let's Connect page (contact form + details)
├── legal.html                 # Privacy Policy + Disclaimer (also loaded into the pop-up)
├── docs/                      # Source .docx files for the legal text (not deployed)
├── careers.html               # Careers page (expectations + candidate profile form)
├── alliances.html             # Alliances page
├── global-talent.html         # Global Talent page (four service cards + CTA)
├── business-consulting.html   # Solutions 01: full page
├── data-insight.html          # Solutions 02: full page
├── technology-delivery.html   # Solutions 03: full page
├── focus-area.html            # Solutions 04: full page
├── .htaccess                  # Apache config: caching, compression, security, testing noindex
├── .cpanel.yml                # cPanel Git deployment: which files go to the web folder
├── .gitignore
├── LICENSE
├── README.md
├── CHANGELOG.md
│
├── assets/
│   ├── css/
│   │   ├── themes.css         # Colour tokens for light + dark themes
│   │   ├── base.css           # Fonts, non-colour tokens, reset, typography, buttons
│   │   ├── layout.css         # Header, navigation, theme toggle, footer
│   │   ├── home.css           # Homepage sections (mobile-first base styles)
│   │   ├── pages.css          # Inner-page components (About Us, Alliances, future pages)
│   │   └── responsive.css     # All min-width breakpoints
│   ├── js/
│   │   └── main.js            # Theme toggle, mobile menu, Solutions menu, footer year, email forms
│   ├── fonts/                 # Self-hosted woff2 (Inter, Source Serif 4)
│   └── images/
│       ├── logos/             # Web-optimized logos actually used by the site
│       ├── heroes/            # Hero photos (one set per page, *-hero-960/1600/2560, .webp + .jpg)
│       └── star-sparkle.png   # Decorative star used in the hero of every page (320×320, transparent)
```

The project holds only the images the site uses. Source files (the original artwork, the full-size logos, the design reference and the hero originals) were removed to keep the project lean; the tracked ones are still in git history (the `images/` folder, removed in v0.3.17) if they are ever needed.

`index.html` is organised with comment markers, so each part is easy to find:

| Marker | Contains |
| --- | --- |
| `<head>` | Title, meta description, theme bootstrap script, font preloads, stylesheets |
| `SITE HEADER (shared)` | Logo, navigation, theme toggle, mobile menu button |
| `SECTION 1: HERO` | Headline, statement, "Let's Connect" button, the three cards |
| `SECTION 2: HOW AQYRA WORKS` | Section heading, statement, the three steps |
| `SITE FOOTER (shared)` | Divider, logo, footer links, a LinkedIn badge (`.footer-social`), copyright + legal links, script tag |

### Inner pages: `about.html` and `alliances.html`

**Scenic backgrounds** (`.scene` and the waves in `layout.css`, the others in `pages.css`; colours in `themes.css` so both themes work):

| Scene | Used in | What it is |
| --- | --- | --- |
| `scene--photo` | Every inner-page hero | A full-bleed photo under a theme-aware veil (details below). |
| `scene--dawn` | Not used (kept for reuse) | A family of crisp vector landscapes at sunrise (details below). |
| `scene--mountains` ("waves") | The closing section of every page that has one: Alliances, About Us and Global Talent CTA bands, the four Solutions pages' red CTA card, and the homepage "first step" card | Three solid layered ridges with light crest lines and a warm haze (`--scene-ridge-*` tokens), taking the lower 55% of the section. In a `.cta-band` it sits behind the copy; a section with a card gets `.has-waves` and a `clamp(7rem, 16vw, 10rem)` bottom padding so the waves show below and just behind the card. To add it to another section, copy the `<div class="scene scene--mountains">` block (with its SVG) from `alliances.html` as the section's first child. |

**Photo heroes (every inner page)** (`.scene--photo` + `img.scene__photo` in `pages.css`):

- **Photos:** supplied for the site as 2560×900 banners, made to fit the banner shape (the current set is the "GPT" versions, e.g. `About Us GPT.jpg`). The full-size originals are not committed; only the web versions below are:
  - About Us: misty mountain ridges under a pastel sky
  - Alliances: a bridge over a misty lake under a clear blue morning sky
  - Global Talent: birds against soft clouds
  - Careers: a country road through grassy hills at sunset
  - Let's Connect: a wooden pier on a still, misty lake
  - Business Consulting: smooth sand dunes in warm light
  - Data & Clear Insight: a calm lake with a misty shoreline
  - Technology & Delivery: a misty farmland view at sunrise
  - Our Focus Areas: a peak above a sea of clouds
- **Files:** `assets/images/heroes/<page>-hero-{960,1600,2560}.{webp,jpg}`, made from those originals, one set per page (`about`, `alliances`, `business-consulting`, `careers`, `contact`, `data-insight`, `focus-area`, `global-talent`, `technology-delivery`), saved for full clarity: the 2560px JPEG is the supplied original, unchanged; the 2560px WebP is quality 92; the 1600 and 960px sizes are resized with Lanczos, lightly sharpened (unsharp mask 0.6px / 45%) and saved at JPEG 90 (no colour subsampling) / WebP 90. The WebP files browsers load are about 90–390 KB at 2560px. A `<picture>` lets the browser pick the width, WebP first with JPEG as the fallback.
- **`sizes`:** `(max-width: 639px) 1900px, (max-width: 1599px) 1600px, 100vw`, not `100vw`. Because the photo covers the banner, it's drawn wider than the screen whenever the banner is relatively tall: up to about 1900px wide on phones (banner up to ~675px tall with the navbar) and about 1600px from 640px up (~560px tall × the 2.84 shape). This keeps it sharp on phones and tablets, which load the 2560px file.
- **Fit:** `object-fit: cover`, anchored to the bottom (`object-position: var(--photo-pos, 50% 100%)`). The banner is never wider than the photo's shape, so the full height always shows; on narrower screens only the sides are trimmed. To shift a photo, set `style="--photo-pos: X% Y%"` on its `.scene--photo`.
- **Readable text:** `.scene--photo::after` lays a light veil of the page colour over the photo (about 30% in dark mode, 25% in light, thinning towards the bottom), with a stronger soft glow behind the centred copy, so the photos stay clear and bright. The hero kicker, title and lead also get a soft halo in the page colour (`--photo-text-halo`), and over a photo the lead uses the full text colour at weight 500, so the copy reads over bright or busy parts of a photo. The veil colours are `--photo-veil-top`, `-mid`, `-bottom` and `-centre` in `themes.css` (light and dark).
- **To use another photo:** make it 2560×900 (subject near the centre), export it at 960, 1600 and 2560px wide in WebP and JPEG with the settings above, replace that page's files, set the `<img>` `width`/`height` if the shape differs, and bump `?v=`.

**Dawn hero scenes** (`.scene--dawn` + `svg.dawn`, `--dawn-*` tokens). **No page uses them any more**: every inner-page hero switched to a photo. The styles are kept in `pages.css` and `themes.css` so a scene can be brought back. The extras were: shaded dune faces (`.dawn-shade`), a mirrored lake (`.dawn-reflection`, `.dawn-glint`, `.dawn-ripple`), wave contour lines (`.dawn-contour`), sun rays (`.dawn-ray`), snow caps (`.dawn-snow`) and flocks of birds (`svg.dawn-birds`). Earlier versions of each page in git history have the SVG markup.

- **Crisp but faded:** vector shapes with sharp edges, and each layer fades from its colour into morning mist at its base. Distant layers are paler and warmer (sunlit), nearer ones cooler.
- **Statements stay in front:** a soft veil of the page colour (`--dawn-veil`) sits behind the headline, and the suns are placed beside the text, not behind it.
- **Every screen:** `preserveAspectRatio="xMidYMax slice"` keeps the shapes in proportion and anchored to the bottom; the scene fills the lower 60% of the hero.
- **Birds** (`svg.dawn-birds`, `--dawn-bird`): two thin-stroke flocks drift slowly beside the headline from 1100px. Below that they move into the open sky above the text, and on short phones (under 700px tall) the left flock is hidden so nothing touches the headline. Reduced motion stops the drift.
- **Sun glow:** set `--sun-x` / `--sun-y` on the scene element (inline style) to line the sky glow up with the SVG sun.
- **Regenerating:** the shapes came from a small script (midpoint-displacement ridges, generated pines). To change a scene, edit its `<svg class="dawn">` in the page, or swap it for a photo by giving `.scene` a background image.

Both use the same header and the same footer as the homepage, but load `pages.css` instead of `home.css`. **Every page has an identical header and footer**: copy any change to every `.html` file.

The page hero (`.page-hero`) is a **compact banner, not a full screen** (only the homepage hero fills the screen). The hero **runs under the transparent navbar**: `margin-top: calc(-1 * var(--header-h))` pulls it up behind the sticky header, and the same amount is added to its top padding so the copy stays centred in the area below the navbar (the homepage is not affected). From 640px every inner page uses the same height rule: `min-height: max(28.2rem + var(--header-h), 100vw * 900 / 2560)`, i.e. about 450px below the navbar (the reference design's 375px plus 20%), and never less than the photos' 2560×900 shape, so the whole photo shows from top to bottom at every width (about 560px in all at 1440, 675px at 1920, 900px at 2560) with 2.5rem padding top and bottom, and the text centred vertically and horizontally. It's a `min-height`, so longer copy (or the star stacked below the text on tablets) makes it grow instead of overflowing. On phones (below 640px) there's no fixed height: the hero wraps its content with `clamp(4.25rem, 10vh, 5.5rem)` padding (roughly 20% taller than the copy alone needs), and `.page-hero__inner` adds `--container-pad` side padding, matching the homepage hero's margins. To change the height, edit `min-height` in the `@media (min-width: 640px)` rule after `.page-hero` in `pages.css`. For background photos, about 900px tall (twice the display height, for sharp high-resolution screens) and at least 2560px wide works well; keep the subject near the centre, since phones crop the sides.

| Page | Sections (in order) |
| --- | --- |
| `about.html` | `PAGE HERO` (photo: trees against a dawn sky + star) · `WHO WE ARE` · `WHAT MAKES US DIFFERENT` (4 values) · `WHAT DRIVES US` · `CTA` (sea scene) |
| `alliances.html` | `PAGE HERO` (photo: bridge over a misty lake at sunrise + star) · `THREE MODELS` (Model A, B, C) · `CTA` (mountain scene; heading "Tell us about your firm and the opportunities you want to pursue." with no sub-line; "Let's Talk →" and "Request Our Partner Agreement" buttons) |
| `contact.html` | `PAGE HERO` (photo: mountain ridges above a forest + star) · `CONTACT`: form card ("What would you like to achieve?") and contact details ("Reach AQYRA": email, phone, headquarters) |
| `global-talent.html` | `PAGE HERO` (photo: misty valley at sunrise + star) · `FOUR WAYS WE HELP YOU BUILD` (4 service cards: kicker, title, red tagline, dot list; 2 × 2 from 900px; the Remote & offshore card has a pill badge) · `CTA` ("Let's Talk →", opens Let's Connect with Global Talent preselected) |
| `technology-delivery.html` | `PAGE HERO` (red page name "TECHNOLOGY & DELIVERY", "Build on what works. / Change what needs to.", photo: mountain valley in cloud + star) · `FIVE WAYS WE MAKE TECHNOLOGY WORK BETTER` (5 practice rows: title left, alternating red / dark; red-dot bullets right) · `UNDERSTAND. PLAN. DELIVER. IMPROVE.` (4 rows: red title, text) · `CTA` (red gradient card, white "Start a Conversation →" button to the form with Technology & Delivery preselected) |
| `business-consulting.html` | Same layout as Technology & Delivery: `PAGE HERO` (red page name, "Start with your business. / Then shape the path forward.", photo: blue ridges in haze + star) · `FIVE WAYS` (5 practice rows) · `YOU DECIDE HOW INVOLVED WE GET` (one-line title, 3 rows: Consulting only, Consulting & delivery, Ongoing support) · `CTA` (red card, form opens with Business Consulting preselected) |
| `data-insight.html` | Same layout as Technology & Delivery: `PAGE HERO` (red page name, "Your data should help you / decide what to do next.", photo: wheat field at sunset + star) · `FIVE WAYS WE HELP YOU MAKE SENSE OF YOUR DATA` (5 practice rows) · `FROM QUESTION TO ACTION` (4 rows) · `CTA` (red card, form opens with the Data option preselected) |
| `focus-area.html` | Same layout as the other Solutions pages: `PAGE HERO` (red page name, "More capability. More control. / A smarter way forward.", photo: frosted trees + star) · `FOUR PRACTICAL WAYS` (4 practice rows, each with a small pill under its title) · `TALK. ASSESS. RECOMMEND. DECIDE.` (4 rows) · `CTA` (red card, "Talk Through the Work →" opens Let's Connect, no area preselected) |
| `careers.html` | `PAGE HERO` (photo: summer meadow + star + "Get Started" button to the form) · `WHAT YOU CAN EXPECT` (4 cards with a red top edge) · `INTRODUCE YOURSELF` (centred profile form) |

**Email forms** (Let's Connect and Careers, handled by section 4 of `main.js`):

- **Configured in the HTML:** `data-mailto-form` turns the handler on, and `data-mailto` sets the recipient. The subject is built from `data-subject-prefix` / `data-subject-tag` / `data-subject-field`. Each required field carries its own message in `data-error="…"`.
- **Careers form:** first and last name, email, phone (country code + number, same picker as Let's Connect), primary skill, preferred location and résumé. Required: names, email, primary skill. The subject is "Candidate profile: <primary skill>". A file can't travel in a `mailto:` link, so if a résumé is chosen the confirmation asks the visitor to attach it in their email app.

**Let's Connect form** (`contact.html`):

- **Fields:** first name, last name, work email, phone (country code + number), "How can we help?" (area), subject, message. Required: names, email, area, message.
- **"How can we help?" options** match the page names exactly: Business Consulting, Data & Clear Insight, Technology & Delivery, Our Focus Areas, Global Talent, Alliances, Request Partner Agreement, Careers, and "Something else".
- **Country code picker** (`main.js` section 4b, `.phone-field` / `.country-picker` in `pages.css`), on both the Let's Connect and the Careers phone fields:
  - a button beside the number shows the chosen code (e.g. `US +1`); it opens a panel with a search box and the list of 243 countries and territories, each with its dialling code
  - search by country name (any word, e.g. "kingdom"), ISO code ("de") or dialling code ("+49" or "49"); the best matches come first (ISO code, then names starting with the text)
  - keyboard: Arrow Down on the button opens it; arrows / Page Up / Page Down move; Enter picks; Escape closes; mouse and touch work too; clicking outside closes it
  - default: guessed from the browser language region on the first visit (e.g. `en-IN` → India +91), otherwise United States +1
  - the email shows "Phone number: +91 98765 43210"; no phone line is sent when the number is empty
  - the countries live in the `<select id="phone-country">` (each `<option value="ISO" data-dial="+code">`); without JavaScript that native dropdown is shown instead. The same list is copied into `contact.html` and `careers.html`: to add or fix a country, edit its `<option>` in both.
- **Validation:** submitting shows a red message under each missing or invalid field (`.field__error`), marks it `aria-invalid`, and moves focus to the first problem. Messages clear as the visitor fixes each field.
- **Sending:** the site is static, so a valid form opens the visitor's **email app** with a message to `hello@aqyra.com` already filled in (subject `[Area] Subject`, plus name, email, phone and message), and a confirmation note appears. Without JavaScript, the form's `mailto:` action does the same, unformatted. To send straight from the page instead, point the form's `action` at a form service or a server script and remove the handler in `main.js`.
- **Preselected area:** `contact.html?area=alliances` (used by "Request Our Partner Agreement") preselects "Request Partner Agreement" and fills the subject. `contact.html?area=talent` (used by "Let's Talk" on Global Talent) preselects "Global Talent". The Solutions pages' buttons use `?area=business`, `?area=data`, `?area=technology` and `?area=focus` (Our Focus Areas' "Talk Through the Work").
- **Area options** live in the `<select id="area">` in `contact.html`. If you change an option's text, update the `AREA_PRESETS` mapping in `main.js` too.
- Every "Let's Connect" and "Start a conversation" link on the site points to `contact.html`.

The current page's link carries `aria-current="page"`, which shows it in red, in both the header and the footer.

**Solutions menu** (in the shared header of every page):

- **Desktop (from 1100px):** hovering "Solutions" (or clicking it, or pressing Enter on it) opens a four-column panel under the header with a red top edge: title, short text and "Explore →" for Business Consulting, Data & Clear Insight, Technology & Delivery and Our Focus Areas (no numbers). The caret flips and "Solutions" turns red with an underline while it's open. It closes shortly after the pointer leaves, on Escape, on a click outside or when focus moves away. On touch screens a tap toggles it.
- **Mobile menu:** "Solutions" expands a sub-list of the four titles.
- **Footer:** "Solutions" opens a small panel **upwards** (`.footer-menu` in `layout.css`, `main.js` section 2c): a frosted card with a red top edge and a caret pointing at the link, with the four Solutions pages **side by side** from 900px wide (split by thin rules; a 2 × 2 grid below 900px, spanning the screen on phones where long titles wrap). A red line grows under the hovered item and marks the current page. With a mouse it opens on hover and closes shortly after the pointer leaves; a tap, Enter or Space toggles it; Escape, a tap outside or tabbing away closes it. The items rise in one after another and each arrow slides on hover. On narrow screens the panel shifts to stay inside the window (the caret stays on "Solutions"). Without JavaScript it opens on hover and focus.
- **Without JavaScript:** the panel opens on hover / focus on desktop, and the sub-list is always shown in the mobile menu.
- **Markup:** `<li class="site-nav__item site-nav__item--menu" data-submenu>` with the `data-submenu-toggle` button and `div.mega-menu`. Styles: `layout.css` (mobile) and the 1100px block of `responsive.css` (panel). On a Solutions page, the button gets `site-nav__toggle--current` and that page's menu link `aria-current="page"`.
- **Footer:** the "Solutions" footer link points to `business-consulting.html` (the first solution).
- The desktop nav pill no longer uses `backdrop-filter`: it would make the pill the containing block and trap the panel inside it. Nothing scrolls under the header, so there's no visible change.

## Editing content

All content lives directly in `index.html`:

| What | Where in `index.html` |
| --- | --- |
| Page title and meta description | `<title>` and `<meta name="description">` in `<head>` |
| Navigation links | `<ul class="site-nav__list">` in the site header |
| "Let's Connect" link targets | The nav button and the hero button ("Start a conversation →") link to `contact.html` |
| Hero headline, statement, button ("Start a conversation →") | `SECTION 1: HERO` (there is no eyebrow above the `<h1>`) |
| Hero cards (icon, heading, description) | `<li class="hero-card">` items in `SECTION 1: HERO`: heading in `hero-card__title-text` (shown in red capitals), description in `hero-card__text` as two `<span class="hero-card__line">` lines (see [Hero cards](#hero-cards)). The cards are not links. |
| "How AQYRA Works" statement and steps | `SECTION 2: HOW AQYRA WORKS` (`<li class="step">` items) |
| "First step" card ("You don't need every answer to take the first step.", "Let's Talk" button to `contact.html`) | `SECTION 3: FIRST STEP`, styled by `.first-step` in `home.css`: a soft raised card (`--first-step-top` gradient into `--color-surface`, faint red glow rising from the bottom, `--shadow-card`), kept compact at about 360px tall on desktop (vertical padding `clamp(1.25rem, 7.4vw - 2.35rem, 3.2rem)`). The heading is not balanced, so it breaks as in the design ("…to take the / first step."): `max-width: 16.8em` scales with the font, and `text-wrap: pretty` avoids a lone last word on phones. |
| Footer links | `<ul class="footer-nav__list">` in `SITE FOOTER`. These are the same links as the header navigation; keep the two in sync. |
| About Us / Alliances text | Directly in `about.html` / `alliances.html`, under the section comment markers. Red phrases in headings are wrapped in `<span class="heading-accent">`. |
| Alliances models | `<article class="model">` items in `THREE MODELS`: kicker, title, tagline, intro and `bullet-list` |
| About values | `<li class="value">` items in `WHAT MAKES US DIFFERENT` |
| Social media links | `<ul class="footer-social__list">` in `SITE FOOTER`. Replace each `href="#"` with the profile URL. For an external link, add `target="_blank" rel="noopener"`. |
| Footer copyright, Disclaimer, Privacy Policy | `site-footer__bottom` in `SITE FOOTER`. The copyright reads "© 2019 AQYRA" (fixed, the year AQYRA was founded). The two legal links open the pop-up (see [Legal pop-up](#legal-pop-up-privacy-policy-and-disclaimer)). |

### Legal pop-up (Privacy Policy and Disclaimer)

- **Where the text lives:** only in `legal.html`, as two `<article data-legal-doc="privacy|disclaimer">` blocks. They were converted word for word from `docs/Privacy Policy CONTENT.docx` and `docs/Disclaimer CONTENT.docx` (headings, sub-headings, bullet lists, the contact block). To change the text, edit those articles; every page picks the change up.
- **Links:** any link with `data-legal-open="privacy"` or `data-legal-open="disclaimer"` and `href="legal.html#privacy-policy"` / `#disclaimer`. Today: the footer links on every page and the note under the Let's Connect form.
- **Pop-up (section 5 of `main.js`):** on the first click (prefetched on hover / focus) `legal.html` is fetched and both documents go into a `<dialog>`: company name, title and "Last updated" in the header, **Privacy Policy | Disclaimer** tabs side by side (arrow keys switch), a scrolling body with the collapsible "In this document" contents, and a Close button. Escape, the ✕, Close or a click on the dimmed backdrop close it, and focus returns to the link. The page behind doesn't scroll. The Privacy Policy link inside the Disclaimer switches tabs; "Section 17" links jump to the contact section.
- **Fallback:** without JavaScript, or if the fetch fails, the links open `legal.html`, a normal page with both documents.
- **Styles:** document and pop-up styles in `layout.css` (loaded on every page, including the homepage); the `legal.html` page layout in `pages.css`.

**Tips:**

- Small labels (eyebrows, step titles) are written in normal case. CSS (`text-transform: uppercase`) turns them into letter-spaced capitals, so keep the source text readable. Hero card headings are written in sentence case but shown in red capitals (CSS `text-transform: uppercase`).
- Escape special characters in content: `&amp;` for `&`, `&lt;` for `<`. Apostrophes (`'`) are fine as they are.
- Icons are inline SVGs. To change a card icon, replace its `<svg class="icon hero-card__icon">` element and keep the class names. All icons use a 24×24 `viewBox` with `stroke="currentColor"`, so they take on the text colour in both themes.

## Cache-busting versions

Every HTML page loads CSS, JavaScript and image files with a version string, e.g. `assets/css/home.css?v=0.3.0`. Browsers cache these files (see `.htaccess`), so:

> **Whenever you change a CSS, JS or image file, bump the `?v=` version in every `.html` file** (search and replace across all pages, e.g. `?v=0.3.0` → `?v=0.3.1`). Otherwise returning visitors may see the old file for up to a week.

- Use the same version on every asset, and keep it in step with the release number in `CHANGELOG.md`.
- Font files have **no** version string, on purpose. Their `<link rel="preload">` URL must match the `@font-face` URL in `base.css` exactly, or the browser downloads each font twice.

## Styling and CSS architecture

Stylesheets load in this order (see `<head>` in `index.html`):

1. **`themes.css`**: colour tokens only. The light theme sits on `:root` and the dark theme on `[data-theme="dark"]`.
2. **`base.css`**:
   - `@font-face`
   - non-colour tokens (type scale, spacing, radii, easing)
   - reset and base typography
   - shared components: `.btn` (add an arrow after the label with `<svg class="btn__arrow">`, as on the hero button), `.icon-button`, `.eyebrow`, `.divider`, `.text-accent`, `.sparkle` (the decorative star)
3. **`layout.css`**: site header, nav (including the current-page state), theme toggle, mobile menu, footer.
4. **`home.css`** (homepage only) or **`pages.css`** (inner pages): page sections, written mobile-first.
   - `pages.css` holds reusable inner-page pieces: `.page-hero`, `.scene` backgrounds, `.section-title`, `.kicker`, `.split` (heading left, text right), `.model`, `.bullet-list`, `.values`, `.cta-band`, `.btn--outline`.
5. **`responsive.css`**: every `@media (min-width: …)` rule, grouped by breakpoint.

**Rules of thumb:**

- Never hard-code a colour in a component. Use (or add) a token in `themes.css`.
- New tokens must be added to **both** the light and the dark block.
- Use the spacing and type tokens (`--space-*`, `--fs-*`) rather than raw values where possible.
- Class names follow a light BEM style: `.block`, `.block__element`, `.block--modifier`.
- Base styles target mobile. Larger-screen changes go in `responsive.css` under the matching breakpoint.

## Light and dark themes

**How it works:**

1. A tiny inline script in `<head>` runs before the page paints:
   - it reads `localStorage['aqyra-theme']`
   - if nothing is saved, it uses **dark** (the default; the system setting is ignored)
   - it sets `data-theme="light|dark"` on `<html>`

   The static HTML also starts with `data-theme="dark"` and `<meta name="theme-color" content="#0d0e11">`, so pages are dark even before the script runs. To change the default, edit `theme = 'dark'` in the inline script, the `data-theme` attribute and the `theme-color` meta tag in every `.html` file.

   It must stay inline in `<head>` (not moved into `main.js`), otherwise the wrong theme flashes on load.
2. CSS switches all colours through the tokens in `themes.css`.
3. Clicking the toggle (`main.js`):
   - flips the theme and saves the choice
   - updates the button's label and the `theme-color` meta tag
   - plays the **pulse + circular reveal** animation (below). Browsers without the View Transitions API get a smooth colour fade instead (`.theme-transition` on `<html>`). Visitors who prefer reduced motion get an instant switch.

#### Theme switch animation: pulse + circular reveal

Modelled on a reference video, measured frame by frame at 60fps.

| Step | Time | What happens |
| --- | --- | --- |
| Tap | 0ms | The theme button pulses: it presses in to 86% and springs back (`theme-toggle-pulse`, 320ms, `base.css`). |
| Pause | 0–120ms | Nothing else moves, as in the reference. |
| Reveal | 120–520ms | The new theme grows as a hard-edged circle from the centre of the button. Its radius goes from 0 to the distance to the farthest corner of the screen, so it covers every viewport exactly. 400ms, quadratic ease-in `cubic-bezier(0.11, 0, 0.5, 0)`: slow start, fast finish. |

- **How it works:** `document.startViewTransition()` takes a snapshot of the current page, applies the new theme, then `main.js` animates a `clip-path: circle()` on `::view-transition-new(root)`. The real new-theme page appears inside the circle, not a flat colour. The `::view-transition-*` rules in `base.css` turn off the browser's default crossfade.
- **Tuning:** `REVEAL_DELAY`, `REVEAL_DURATION` and `REVEAL_EASING` at the top of the reveal code in `main.js`.
- **Repeated taps** during a reveal are ignored, so the animation can't stack.
- **Support:** Chrome/Edge 111+, Safari 18+ and Firefox 144+ (View Transitions API). Other browsers fall back to the colour fade.
4. A visitor who has already chosen a theme keeps it (saved in `localStorage`); everyone else gets dark.

### Sticky header

The header (`.site-header`, `layout.css`) is `position: sticky; top: 0`, so it stays at the top of the screen on every page.

- **At the top of the page** it has no background, exactly as before.
- **Once scrolled** (more than 8px), `main.js` (section 1b) adds `.is-scrolled` and the logo, links and buttons merge into **one floating bar**:
  - a frosted capsule (`.site-header::before`) fades in while contracting from the full screen width onto the header's content (0.45s, ease-out `cubic-bezier(0.22, 1, 0.36, 1)`), so it wraps the logo on the left and the theme button on the right
  - the desktop nav pill and the round buttons (theme, menu) drop their own backgrounds and shadows at the same time, so there's only one bar
  - the capsule is quite see-through: `--header-scrolled-bg` (50% white in light, 50% dark grey in dark), `backdrop-filter: blur(16px) saturate(1.3)`, a hairline border (`--header-bar-border`) and a soft shadow (`--header-scrolled-shadow`); tokens are in `themes.css`
  - size: `--bar-pad-x` (0.875rem) of room beside the content and `--bar-pad-y` (0.5rem) above and below it; `--bar-inset-x` lines the capsule up with the `.container` edges at every width (never closer than 0.5rem to the screen edge)
- **Why a pseudo-element:** the bar lives on `.site-header::before`. A `backdrop-filter` on the header itself would become the containing block of the Solutions panel and the mobile menu and break their positioning.
- **In-page links** (e.g. Careers "Get Started") land just below the header, thanks to `scroll-padding-top: var(--header-h)` on `<html>` (`base.css`).
- **Mobile menu:** because the header stays on screen, the menu panel is limited to the screen height below the header and scrolls inside itself if it's taller.
- The header keeps its height when it turns sticky, so nothing below it moves.

**Logos:** both logo variants are in the markup, and CSS shows the one that matches the theme:

| Theme | File |
| --- | --- |
| Light | `assets/images/logos/aqyra-logo-light-theme.png` (dark lettering, transparent) |
| Dark | `assets/images/logos/aqyra-logo-dark-theme.png` (white lettering, transparent) |

To test the first-visit behaviour again, clear the saved choice in the browser console:

```js
localStorage.removeItem('aqyra-theme');
```

## Responsive breakpoints

| Breakpoint | Layout changes |
| --- | --- |
| **< 640px** (phones) | Compact header with a menu button. The hero copy (headline → "Start a conversation") fills exactly the first screen; the cards follow below on a vertical timeline (see [Full-screen hero](#full-screen-hero)). Steps as a vertical timeline. |
| **≥ 640px** | Wider gutters, larger lead text, roomier card padding. |
| **≥ 900px** | Two-column hero (copy left, cards right), so landscape tablets fit on one screen. "How AQYRA Works" becomes a 3-column horizontal timeline. Inner pages: `.split` sections go side by side (2 : 3, with a dividing line on the Alliances models), values become 4 columns, and the page-hero star moves to the right of the text. |
| **≥ 1100px** | Desktop pill navigation (menu button hidden). Hero at its design sizes: one-line headline sized to the copy column, 22px statement, 13.5px card headings and 16.5px descriptions. |
| **≥ 1280px** | Widest gutters. |

The desktop-nav breakpoint (`1100px`) is defined in **two places**: `responsive.css` and `desktopQuery` in `main.js`. Keep them in sync.

### Full-screen hero

The header and hero together fill exactly one screen height on desktops, laptops and tablets. It works like this:

- **Exact header height.** The header's height is fixed: `--header-pad` (vertical padding) × 2 + `--header-bar` (bar height). That total is available as `--header-h` (see `base.css`; the bar is 2.75rem, or 3.5rem with the desktop pill nav from 1100px).
- **Hero takes the rest.** `.hero` has `min-height: calc(100svh - var(--header-h))` and centres its content vertically. `svh` is the visible viewport height on mobile, and it doesn't resize while the browser toolbar shows or hides. `100vh` is the fallback.
- **Height-aware spacing.** The gaps and card padding scale with the viewport *height*, within limits. The custom properties on `.hero` in `home.css` are `--hero-card-gap`, `--hero-card-pad-y`, `--hero-card-pad-x`, `--hero-card-title-lh`, `--hero-card-text-gap` and `--hero-card-text-lh`; `responsive.css` tunes them per breakpoint. Text sizes are fixed (see [Hero layout](#hero-layout)).
- **Optically centred.** From 900px the bottom padding is a little larger than the top (`--hero-pad-bottom`), and the copy column has `padding-bottom: 0.5rem`, so both columns sit where the design has them.
- **Tested to fit exactly** at 1920×1080, 1920×969, 1536×730, 1440×900, 1440×789, 1440×776, 1366×768, 1366×657, 1280×720, 1280×600, 1180×820, 1100×700, 1024×768, 1024×690, 1024×1300, 900×700, 820×1100, 768×1024, 768×950 and 640×900.
- **Phones (below 640px):** the full hero with cards is about 1.5–2× a phone screen, so on phones the copy block (`.hero__content`: headline, statement, "Start a conversation" button and star) fills exactly the screen below the header (`min-height: calc(100svh - var(--header-h))`), centred vertically. The cards start just below the fold. From 640px `.hero__content` goes back to normal height and the whole hero fits one screen.
- **Landscape phones** are too short for even the copy block; the hero grows to fit its content and scrolls. `min-height` (not `height`) is used deliberately, so very short screens scroll instead of clipping.
- **Keep the bar height in sync.** If the header's content gets taller (e.g. a larger logo or button), update `--header-bar`, or the hero will slightly overflow the screen.

### Hero layout

The homepage hero follows the design mockup exactly at 1440px wide (measured at 1440×776, matched within about 1px):

| Element | Desktop (from 1100px) |
| --- | --- |
| Headline | Serif, weight 500, `font-optical-sizing: none`, line height 1.23. Each sentence on one line: the copy column is a size container and the size is `clamp(2.5rem, min(100cqi / 11.75, 9vh), 3.4375rem)`, so 55px in the 646px column at 1440px and smaller in narrower columns. Below 1100px the headline uses `--fs-h1` and may wrap. |
| Statement | 22px at 1440px (`clamp(var(--fs-lg), 1.53vw, 1.375rem)`), line height 1.68, max width 38rem |
| Button | "Start a conversation →", 15px, padding 0.9rem × 1.5625rem (about 221×47px) |
| Columns | Copy `1fr`, cards `47.4%` of the container (629px at full width), gap 3.3rem; from 900px |
| "Let's talk about what matters" | 15px, weight 500, letter-spacing 0.14em, capitals, muted grey; no period |
| Cards | 13.5px red capital headings (weight 700, letter-spacing 0.11em) with a 1rem icon; 16.5px descriptions, line height 1.75rem; padding 1.5rem × 1.75rem; 1.5rem apart |

### Hero cards

The three cards are meant to look calm and floating, as in the design:

- **No border, no hover movement, no arrows.** They are plain content (`<li class="hero-card">`), not links.
- **Background:** an opaque gradient that melts into the page on the left and turns near-white on the right (`--hero-card-bg` in `themes.css`).
- **Floating shadow:** `.hero-card::after`, a blurred gradient (`--hero-card-shadow`) behind the card, below and to the right, fading out towards the timeline.
- **Timeline:** a 2px rail (`.hero-cards::before`) in brand red at the top that settles into grey and fades out (`--color-hero-rail-accent`, `--color-hero-rail`). Each node (`.hero-card__text::before`) is a white disc with a small grey centre, level with the first line of the description. It's anchored to the description, so it stays in line even if a heading wraps.
- **Hand-set line breaks:** each description is two `<span class="hero-card__line">` lines, as in the design. Each card is a size container (`container: hero-card / inline-size`), and the lines break only when the card is wide enough for the longest one (`@container hero-card (min-width: 28em)`); in narrower cards (phones, and two-column layouts below about 1280px) the text flows normally. If you write a longer line, raise the `28em`.
- **Icons:** target (card 1), bar chart (card 2), stacked layers (card 3); 24×24 inline SVGs with `stroke="currentColor"`.
- Headings stay on one line wherever the card is wide enough; on narrow cards they wrap, with the icon centred on the first line.

### Hero star

A decorative star (`assets/images/star-sparkle.png`) sits to the right of the "Start a conversation" button, vertically centred on the button row. It lives inside `.hero__actions` in the HTML and is positioned by `.hero__star` in `home.css`.

The star's look and hover animation live in the shared `.sparkle` component in `base.css`, so every page uses the same star. Each placement only sets its position and `--star-size`: `.hero__star` on the homepage, and `.page-hero__star` on inner pages (centred below the lead on phones, 2.75rem; to the right of the text from 900px, 3.5rem).

- **Size:** `--star-size` is 2rem below 350px, 2.45rem on other phones, 3.15rem from 640px, 3.5rem from 900px and 3.85rem from 1100px. These are 30% smaller than the first version.
- **Small phones:** below 400px the star moves to the right edge and the button's side padding shrinks a little (1rem below 350px, 1.375rem to 400px, then 1.5625rem), so the star never touches the wider "Start a conversation →" button (rules at 350px and 400px in `responsive.css`).
- **Continuous sparkle** (all hero stars, from the shared `.sparkle` component):
  - **twinkle:** the star grows to 116% and its glow brightens, then settles, every 2.8s (`star-twinkle`, using the `scale` and `filter` properties)
  - the star itself never rotates (only the hover wobble tilts it briefly)
  - **glints:** two small white-cored star glints (`.sparkle::before` / `::after`) pop in and out beside it, half a cycle apart (`star-glint`)
  - change the speed with `--sparkle-cycle` on `.sparkle`
  - the hover wobble uses `transform`, so it combines with the sparkle without restarting it
  - tested at a steady 60fps
- **Narrow two-column layouts:** between about 900px and 1000px wide, the star is hidden because it can't fit beside the button. This uses `@container (max-width: 23rem)` on `.hero__actions` in `responsive.css`.
- **Hover:** the wrapper zooms to 118% with a soft spring and its glow strengthens. The image wobbles once (`@keyframes star-wobble`, 0.9s) and eases back when the mouse leaves.
- **Accessibility:** it's purely decorative (`aria-hidden="true"`, empty `alt`). The animation is effectively disabled for visitors who prefer reduced motion.
- **Updating the artwork:** the original artwork (`images/Crimson Glossy Star Sparkle.png`, 1536×1024) is no longer in the project but can be restored from git history. The web copy is a 960×960 crop around the star, scaled to 320×320 with transparency kept. Bump the `?v=` version after replacing it.

## JavaScript

`assets/js/main.js` is a single dependency-free script, loaded with `defer`:

- **Theme toggle:** described above.
- **Mobile menu:**
  - the menu button toggles `.is-menu-open` on the header and keeps `aria-expanded` in sync
  - focus moves to the first link when the menu opens
  - Escape closes it and returns focus to the button
  - it also closes on an outside click, when a link is followed, or when the viewport widens to desktop
- **Solutions menu:** hover / click / keyboard / touch behaviour described in [Inner pages](#inner-pages-abouthtml-and-allianceshtml); it toggles `.is-open` on the item and `aria-expanded` on the button.
- **Legal pop-up:** see [Legal pop-up](#legal-pop-up-privacy-policy-and-disclaimer).
- **Email forms (Let's Connect, Careers):** validation, pre-filled email, résumé reminder and the `?area=` preselection (see [Inner pages](#inner-pages-abouthtml-and-allianceshtml)).

Without JavaScript, the theme toggle is hidden and the nav links are shown inline (the `no-js` / `js` classes on `<html>`).

## Assets: logos and fonts

**Logos:** the site uses 960×176 px logos in `assets/images/logos/` (~45 KB each, transparent): `aqyra-logo-light-theme.png` and `aqyra-logo-dark-theme.png`. They were scaled down from 4800×882 px originals, which are no longer in the project; restore them from git history (`images/logos/`, removed in v0.3.17) if a larger size is ever needed. To swap in a new logo, export it at 960px wide with a transparent background, keep the file names and bump `?v=`.

**Fonts:** both fonts are self-hosted variable fonts (Latin subset) under the SIL Open Font License:

| Font | File | Used for |
| --- | --- | --- |
| Inter (400–600) | `assets/fonts/inter-var-latin.woff2` | Body text, navigation, labels |
| Source Serif 4 (400–500) | `assets/fonts/source-serif-4-var-latin.woff2` | Headlines |

## Adding a new page

Pages are separate HTML files. The header and footer are **copied into each page**, since there are no server-side includes.

1. Copy an existing **inner page** (`about.html` or `alliances.html`) to the new page, e.g. `careers.html`, in the project root. It already links `pages.css`.
2. Update `<title>` and `<meta name="description">`.
3. Replace everything inside `<main id="main">…</main>` with the new page's content. Reuse the `pages.css` components (`page-hero`, `split`, `values`, `cta-band`…) before writing new CSS. Keep the `SITE HEADER` and `SITE FOOTER` blocks unchanged.
4. Move `aria-current="page"` to the new page's link, in both the header and the footer.
5. Update the link (e.g. `href="careers.html"`) in the header **and** the footer of **every** page.
6. **Add the file to the `cp` line in `.cpanel.yml`**, or it won't be deployed.

> **Keep shared blocks identical.** Any change to the header or footer (a nav link, the logo, the CTA) must be repeated in every HTML file. Search all `.html` files for the old text to make sure none are missed.
>
> Asset paths are relative, so new pages should live in the root folder. Pages in sub-folders would need `../` in front of every asset path.

## Deploying to cPanel

The site is first deployed to **https://aqyra.com/testing/** for review. The main site at aqyra.com is not touched. Once approved, it moves to the domain root.

### Where aqyra.com lives on the server

On this hosting account, **aqyra.com is an addon domain**. Its web root (document root) is:

```text
/home/<cpanel-user>/aqyra.com/     ← $HOME/aqyra.com/   = https://aqyra.com/
/home/<cpanel-user>/public_html/   ← primary domain of the account, NOT aqyra.com
```

All deployment paths below use `aqyra.com/`, never `public_html/`. To confirm a domain's web root, open cPanel **Domains** and look at the *Document Root* column.

### Testing copy: what is different

- When the site is served under `/testing/`, `.htaccess` sends an `X-Robots-Tag: noindex, nofollow` header, so search engines don't index it. It uses an Apache `<If>` on the request path.
- Served from the domain root, the header is not sent, so going live needs **no code change**.
- All asset paths are relative, so the same files work in `/testing/` and at the root.
- The `testing/` folder has its own `.htaccess`. Its rewrite rules replace the parent's, so the main site's `.htaccess` does not interfere.

### Option A: cPanel Git Version Control (recommended)

The repository is public, so cPanel can clone it directly. `.cpanel.yml` tells cPanel which files to copy:

- **Copied:** `index.html`, `.htaccess`, `assets/`
- **Target folder:** `$HOME/aqyra.com/testing/`
- **Never copied:** docs, `.git` and anything else not listed
- **Cleaned up:** each deploy also deletes `index.php` and `includes/` left in `aqyra.com/testing/` by the old PHP version. This step is hard-coded to the testing folder only.

**First-time setup**

1. In cPanel, open **Git™ Version Control** and click **Create**.
2. Fill in the form:
   - turn **Clone a Repository** on
   - **Clone URL:** `https://github.com/erah611/aqyra.git`
   - **Repository Path:** `repositories/aqyra`. This must be outside any web root (`aqyra.com/`, `public_html/`), so the source files are never public.
   - **Repository Name:** `aqyra`
3. Click **Create**.
4. Click **Manage** next to the repository, open the **Pull or Deploy** tab, and click **Deploy HEAD Commit**. This creates `aqyra.com/testing/` and copies the site into it.
5. Visit **https://aqyra.com/testing/**.

**Publishing later changes**

1. Push to GitHub.
2. In cPanel, go to **Git Version Control → Manage → Pull or Deploy**.
3. Click **Update from Remote**, then **Deploy HEAD Commit**.

> The deploy copies and overwrites files, but it does not delete files that were removed from the repository. If you delete or rename a file in the repo, delete the old copy in `aqyra.com/testing/` with File Manager.

### Option B: Manual upload (File Manager)

1. On GitHub, click **Code → Download ZIP** and extract it on your computer.
2. Make a ZIP containing only the `.html` pages (all `.html` pages in the project root), `.htaccess` and `assets/`. Make sure `.htaccess` is included, since hidden files are easy to miss.
3. In cPanel **File Manager**, create `aqyra.com/testing/`, upload the ZIP into it, then right-click it, choose **Extract**, and delete the ZIP.
4. If you can't see `.htaccess`, open **Settings** and turn on **Show Hidden Files (dotfiles)**.
5. If the folder still has `index.php` or `includes/` from the old PHP version, delete them.

### After deploying: checks

- Open https://aqyra.com/testing/ (cPanel adds the trailing slash automatically). Check:
  - the theme toggle and both logos
  - the mobile menu
  - in the browser dev tools Network tab, the page response includes `X-Robots-Tag: noindex, nofollow`
- **Optional, to keep the testing copy private:** use cPanel **Directory Privacy** on `aqyra.com/testing` to add a password. Directory Privacy writes its rules into `testing/.htaccess`, and each deploy overwrites that file, so open Directory Privacy and save again after every deploy.

### Going live on aqyra.com

1. Back up the current contents of `aqyra.com/` (cPanel **Backup**, or download a copy in File Manager).
2. Remove or move the old main-site files that would conflict: `index.html` / `index.php`, the old `.htaccess`, and so on.
3. In `.cpanel.yml`, change `DEPLOYPATH` to `$HOME/aqyra.com/`, then commit and push.
4. In cPanel, click **Update from Remote**, then **Deploy HEAD Commit**.
5. Check https://aqyra.com/: no `X-Robots-Tag` header should be present.
6. Delete `aqyra.com/testing/`, or keep it as a staging copy. It stays hidden from search engines automatically.

### Troubleshooting

- **500 Internal Server Error right after upload:** the host may not allow some `.htaccess` directives:
  - remove the `Options -Indexes` line first
  - if the error continues, the server may be older than Apache 2.4 (no `<If>` support). Remove the `<If …> … </If>` block.
- **Deploy button greyed out in cPanel:** cPanel deploys only when the repository has a committed `.cpanel.yml` and a clean working tree. Click **Update from Remote** first.
- **Old CSS/JS still showing:** check that the `?v=` version in `index.html` was bumped (see [Cache-busting versions](#cache-busting-versions)), then hard-refresh (Ctrl+F5).
- **The old PHP site still appears:** `index.php` is still in the folder. Deploy again (the deploy removes it), or delete it in File Manager. `.htaccess` serves `index.html` first in any case.
- **aqyra.com/testing/ shows a 404 or an endless loading screen:** the files are not in aqyra.com's web root. The old site's 404 page loads its scripts with relative paths, which break under `/testing/`, so its loading screen never hides. Check that `aqyra.com/testing/index.html` exists. If the files ended up in `public_html/testing/` instead, that is the wrong domain's folder: delete it, check `DEPLOYPATH` in `.cpanel.yml`, and deploy again.

## Conventions

- Use the copy exactly as approved. Don't reword content in code.
- Keep the site dependency-free: no frameworks, CDNs or build steps.
- Keep the shared header and footer identical across all HTML files.
- Bump the `?v=` version in every HTML file when CSS, JS or logo files change.
- **Documentation is part of every change:**
  - update this README when structure, setup, conventions or behaviour change
  - add an entry to `CHANGELOG.md` for every change

## Known placeholders / to do

- [ ] The hero cards point to `#`. Update the `href`s in every page once the targets exist.
- [ ] The scenic backgrounds are inline SVG/CSS illustrations, not photos: the dawn scenes in the four inner-page heroes, the About Us CTA (sea) and the Alliances CTA (mountain ridges). To use photos, replace the `scene` element with an image and keep text contrast in both themes.
- [ ] The footer LinkedIn badge points to `#`. Add the AQYRA LinkedIn page URL (every page's footer).
- [ ] No favicon yet.
- [ ] Go live at the domain root: see [Going live on aqyra.com](#going-live-on-aqyracom).
- [x] About Us, Alliances, Global Talent, Let's Connect and Careers pages.
- [x] Solutions menu and the four Solutions pages; all four are complete.
- [x] Privacy Policy and Disclaimer (pop-up + `legal.html`).
- [ ] Both forms send through the visitor's email app, and the Careers résumé has to be attached by hand. For direct sending and file uploads, connect a form service or a server script.
- [ ] Confirm the email address for candidate profiles. The Careers form uses `hello@aqyra.com`, as the design gave none.
- [ ] Confirm the "How can we help?" options. They weren't in the design, so they currently use the site's service areas.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
