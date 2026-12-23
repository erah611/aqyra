# AQYRA Consulting: Website

The marketing website for **AQYRA Consulting**, built in plain PHP, HTML, CSS and JavaScript. It has no frameworks, build tools or Node.js dependencies, so it runs on any standard cPanel / shared hosting account.

> **Status:** Homepage in progress: hero section and "How AQYRA Works" section are complete, with light and dark themes. Deployed for review at **aqyra.com/testing/** (not yet live at the root).

---

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Running locally](#running-locally)
- [Project structure](#project-structure)
- [How a page is assembled](#how-a-page-is-assembled)
- [Editing content](#editing-content)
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

- Reusable PHP includes for the header, footer and each homepage section
- Light and dark themes:
  - follows the visitor's system preference on the first visit
  - remembers a manual choice in `localStorage`
  - no flash of the wrong theme on load
  - smooth colour transition when switching
- Mobile-first responsive layout, from 320px phones up to large desktops
- Accessible markup:
  - semantic HTML5 landmarks and a skip link
  - visible keyboard focus
  - ARIA on the menu and theme toggle
  - respects `prefers-reduced-motion`
- Self-hosted fonts and optimized logos (no third-party requests)
- Cache-busting asset URLs (`?v=<file modified time>`)
- cPanel-ready `.htaccess`: compression, caching, security headers, blocked include folder
- One-click cPanel Git deployment (`.cpanel.yml`) to a testing folder (`aqyra.com/testing/`). Testing copies are automatically hidden from search engines.

## Requirements

- **PHP 7.4 or newer** (developed and tested on PHP 8.5)
- Apache with `.htaccess` support for production (standard on cPanel)
- No database, Composer or Node.js required

## Running locally

From the project root:

```bash
php -S localhost:8000
```

Then open <http://localhost:8000>.

> PHP's built-in server ignores `.htaccess`, so the caching, compression and access rules only take effect on Apache. Everything else behaves the same.

## Project structure

```text
aqyra/
├── index.php                  # Homepage: sets page meta, includes header, sections, footer
├── .htaccess                  # Apache config: caching, compression, security headers
├── .cpanel.yml                # cPanel Git deployment: which files go to the web folder
├── .gitignore
├── LICENSE
├── README.md
├── CHANGELOG.md
│
├── includes/                  # PHP partials (not directly web-accessible)
│   ├── .htaccess              # Denies direct HTTP access to this folder
│   ├── config.php             # Site settings, navigation, helpers e() and asset()
│   ├── icons.php              # Inline SVG icon helper: icon('name')
│   ├── header.php             # <head>, theme bootstrap script, site header + nav
│   ├── footer.php             # Site footer, scripts, closing tags
│   └── sections/
│       ├── hero.php           # Section 1: Hero (headline + 3 cards)
│       └── how-it-works.php   # Section 2: How AQYRA Works (3 steps)
│
├── assets/
│   ├── css/
│   │   ├── themes.css         # Colour tokens for light + dark themes
│   │   ├── base.css           # Fonts, non-colour tokens, reset, typography, buttons
│   │   ├── layout.css         # Header, navigation, theme toggle, footer
│   │   ├── home.css           # Homepage sections (mobile-first base styles)
│   │   └── responsive.css     # All min-width breakpoints
│   ├── js/
│   │   └── main.js            # Theme toggle + mobile menu
│   ├── fonts/                 # Self-hosted woff2 (Inter, Source Serif 4)
│   └── images/
│       └── logos/             # Web-optimized logos actually used by the site
│
└── images/                    # Source material, NOT needed on the server
    ├── home-page-design.png   # Homepage design reference
    └── logos/                 # Original full-resolution logo files
```

## How a page is assembled

`index.php` is intentionally small:

```php
define('AQYRA', true);                          // allows includes to run
require __DIR__ . '/includes/config.php';       // settings + helpers

$page = ['title' => '...', 'description' => '...'];

require __DIR__ . '/includes/header.php';       // <head> + site header
// <main> ... section includes ...
require __DIR__ . '/includes/footer.php';       // footer + scripts
```

Every include file starts with `defined('AQYRA') || exit;`. If someone requests an include file directly, it outputs nothing. On Apache, `includes/.htaccess` also blocks the request outright.

**Helpers (in `includes/config.php`):**

| Helper | Purpose |
| --- | --- |
| `e($string)` | Escapes text for safe HTML output. Use it for every dynamic value. |
| `asset('assets/...')` | Returns a relative, escaped asset URL with a `?v=` cache-busting version. |
| `icon('name', 'classes')` | Returns an inline SVG icon (`includes/icons.php`). Available icons: `compass`, `trend`, `target`, `arrow`, `sun`, `moon`, `menu`, `close`. |

## Editing content

Copy lives in plain PHP arrays near the top of each file, so you rarely need to touch markup:

| What | Where |
| --- | --- |
| Navigation links | `$navItems` in `includes/config.php` |
| "Let's Connect" link target (nav, hero button, cards) | `$site['connect_url']` in `includes/config.php` |
| Page title and meta description | `$page` in `index.php` |
| Hero headline, statement, button | `includes/sections/hero.php` (markup) |
| Hero cards (number, icon, title, text) | `$heroCards` in `includes/sections/hero.php` |
| "How AQYRA Works" statement | `includes/sections/how-it-works.php` (markup) |
| The three steps | `$steps` in `includes/sections/how-it-works.php` |

Titles are written in normal case in PHP. CSS (`text-transform: uppercase`) turns them into the letter-spaced capitals, so keep the source text readable.

## Styling and CSS architecture

Stylesheets load in this order (see `includes/header.php`):

1. **`themes.css`**: colour tokens only. The light theme sits on `:root` and the dark theme on `[data-theme="dark"]`.
2. **`base.css`**:
   - `@font-face`
   - non-colour tokens (type scale, spacing, radii, easing)
   - reset and base typography
   - shared components: `.btn`, `.icon-button`, `.eyebrow`, `.divider`, `.text-accent`
3. **`layout.css`**: site header, nav, theme toggle, mobile menu, footer.
4. **`home.css`**: homepage sections, written mobile-first.
5. **`responsive.css`**: every `@media (min-width: …)` rule, grouped by breakpoint.

**Rules of thumb:**

- Never hard-code a colour in a component. Use (or add) a token in `themes.css`.
- New tokens must be added to **both** the light and the dark block.
- Use the spacing and type tokens (`--space-*`, `--fs-*`) rather than raw values where possible.
- Class names follow a light BEM style: `.block`, `.block__element`, `.block--modifier`.
- Base styles target mobile. Larger-screen changes go in `responsive.css` under the matching breakpoint.

## Light and dark themes

**How it works:**

1. A tiny inline script in `<head>` (`includes/header.php`) runs before the page paints:
   - it reads `localStorage['aqyra-theme']`
   - if nothing is saved, it falls back to `prefers-color-scheme`
   - it sets `data-theme="light|dark"` on `<html>`
2. CSS switches all colours through the tokens in `themes.css`.
3. Clicking the toggle (`main.js`):
   - flips the theme and saves the choice
   - updates the button's label and the `theme-color` meta tag
   - briefly adds `.theme-transition` to `<html>` for a smooth fade (skipped when the visitor prefers reduced motion)
4. Until the visitor picks a theme manually, the site follows changes to their system theme live.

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
| **< 640px** (phones) | Compact header with a menu button. Hero text first, then cards stacked on a vertical timeline. Steps as a vertical timeline. |
| **≥ 640px** | Wider gutters, larger lead text, card numbers (01/02/03) shown. |
| **≥ 900px** | "How AQYRA Works" becomes a 3-column horizontal timeline. |
| **≥ 1100px** | Desktop pill navigation (menu button hidden). Two-column hero. |
| **≥ 1280px** | Widest gutters and hero card column. |

The desktop-nav breakpoint (`1100px`) is defined in **two places**: `responsive.css` and `desktopQuery` in `main.js`. Keep them in sync.

## JavaScript

`assets/js/main.js` is a single dependency-free script, loaded with `defer`:

- **Theme toggle:** described above.
- **Mobile menu:**
  - the menu button toggles `.is-menu-open` on the header and keeps `aria-expanded` in sync
  - focus moves to the first link when the menu opens
  - Escape closes it and returns focus to the button
  - it also closes on an outside click, when a link is followed, or when the viewport widens to desktop

Without JavaScript, the theme toggle is hidden and the nav links are shown inline (the `no-js` / `js` classes on `<html>`).

## Assets: logos and fonts

**Logos:** the originals in `images/logos/` are 4800×882 px (~600 KB). The site uses 960×176 px copies in `assets/images/logos/` (~45 KB each), with the same aspect ratio and transparency. If the originals change, regenerate the copies on Windows with PowerShell:

```powershell
Add-Type -AssemblyName System.Drawing
foreach ($n in 'aqyra-logo-light-theme','aqyra-logo-dark-theme') {
  $src = [System.Drawing.Bitmap]::new("images\logos\$n.png")
  $w = 960; $h = [int][math]::Round($src.Height * $w / $src.Width)
  $dst = [System.Drawing.Bitmap]::new($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($dst)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'
  $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
  $g.DrawImage($src, 0, 0, $w, $h)
  $dst.Save("assets\images\logos\$n.png", [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $dst.Dispose(); $src.Dispose()
}
```

The `-solid` logo files include a background colour and are not used on the site.

**Fonts:** both fonts are self-hosted variable fonts (Latin subset) under the SIL Open Font License:

| Font | File | Used for |
| --- | --- | --- |
| Inter (400–600) | `assets/fonts/inter-var-latin.woff2` | Body text, navigation, labels |
| Source Serif 4 (400–500) | `assets/fonts/source-serif-4-var-latin.woff2` | Headlines |

## Adding a new page

1. Create `about.php` (for example) in the project root:

   ```php
   <?php
   define('AQYRA', true);
   require __DIR__ . '/includes/config.php';

   $page = [
       'title'       => 'About Us | AQYRA Consulting',
       'description' => '…',
   ];

   require __DIR__ . '/includes/header.php';
   ?>
       <main id="main">
           <!-- page content -->
       </main>
   <?php require __DIR__ . '/includes/footer.php'; ?>
   ```

2. Put page-specific styles in a new stylesheet (e.g. `assets/css/about.css`) and load it only on that page. Breakpoint rules for the page go in `responsive.css`.
3. Point the matching `$navItems` entry in `includes/config.php` to the new page.

> Asset paths are relative to the site root, so new pages should live in the root folder. If pages ever move into sub-folders, introduce a base-path setting in `config.php` first.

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

- When the site runs from a folder named `testing`, it automatically sends `X-Robots-Tag: noindex, nofollow` and a `<meta name="robots" content="noindex, nofollow">` tag, so search engines don't index it (see `$site['is_testing']` in `includes/config.php`).
- Served from the domain root, the site behaves as production. Going live needs **no code change**.
- All asset paths are relative, so the same code works in `/testing/` and at the root.
- The `testing/` folder has its own `.htaccess`. Its rewrite rules replace the parent's, so the main site's `.htaccess` (e.g. a WordPress one) does not interfere. Real folders are served before any CMS routing.

### Option A: cPanel Git Version Control (recommended)

The repository is public, so cPanel can clone it directly. `.cpanel.yml` tells cPanel which files to copy:

- **Copied:** `index.php`, `.htaccess`, `includes/`, `assets/`
- **Target folder:** `$HOME/aqyra.com/testing/`
- **Never copied:** `images/`, docs, `.git`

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
2. Make a ZIP containing only `index.php`, `.htaccess`, `includes/` and `assets/`. Make sure `.htaccess` is included, since hidden files are easy to miss.
3. In cPanel **File Manager**, create `aqyra.com/testing/`, upload the ZIP into it, then right-click it, choose **Extract**, and delete the ZIP.
4. If you can't see `.htaccess`, open **Settings** and turn on **Show Hidden Files (dotfiles)**.

### After deploying: checks

- Use **PHP 7.4 or newer** (8.x recommended). `/testing/` uses the domain's PHP version (*MultiPHP Manager* or *Select PHP Version*).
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
5. Check https://aqyra.com/: no `X-Robots-Tag` header and no robots meta tag should be present.
6. Delete `aqyra.com/testing/`, or keep it as a staging copy. It stays hidden from search engines automatically.

### Troubleshooting

- **500 Internal Server Error right after upload:** the host may not allow `Options` in `.htaccess`. Remove the `Options -Indexes` line from the site's `.htaccess`.
- **Deploy button greyed out in cPanel:** cPanel deploys only when the repository has a committed `.cpanel.yml` and a clean working tree. Click **Update from Remote** first.
- **Old CSS/JS still showing:** asset URLs are versioned by file modification time, so a fresh deploy busts the cache automatically. If you've just deployed, hard-refresh the page.
- **aqyra.com/testing/ shows a 404 or an endless loading screen:** the files are not in aqyra.com's web root. The old site's 404 page loads its scripts with relative paths, which break under `/testing/`, so its loading screen never hides. Check that `aqyra.com/testing/index.php` exists. If the files ended up in `public_html/testing/` instead, that is the wrong domain's folder: delete it, check `DEPLOYPATH` in `.cpanel.yml`, and deploy again.
- PHP errors are logged, not displayed (`config.php`). Check *cPanel → Errors* or the `error_log` file in the site folder.

## Conventions

- Use the copy exactly as approved. Don't reword content in code.
- Escape all dynamic output with `e()`, and reference assets with `asset()`.
- Keep the site dependency-free: no frameworks, CDNs or build steps.
- **Documentation is part of every change:**
  - update this README when structure, setup, conventions or behaviour change
  - add an entry to `CHANGELOG.md` for every change

## Known placeholders / to do

- [ ] All navigation links, the "Let's Connect" buttons and the hero cards point to `#`. Update `$site['connect_url']` and `$navItems` once the pages exist.
- [ ] No favicon yet.
- [ ] The footer is minimal (logo + copyright). The full footer from the design is not built yet.
- [ ] Go live at the domain root: see [Going live on aqyra.com](#going-live-on-aqyracom).
- [ ] Other pages: About Us, Solutions, Global Talent, Alliances, Careers, Contact.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).
