# Changelog

All notable changes to the AQYRA website are recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

Add new entries under **[Unreleased]** as you make changes. When a set of changes is deployed, rename that heading to a version number and date.

## [Unreleased]

## [0.2.1] - 2026-12-24

### Changed
- **Hero cards: revised content.** Each card now has a sentence heading and a description:
  - **Card 01:** "Running a business comes with tough calls." / "Unresolved issues, competing priorities, difficult decisions, and uncertainty about the next move."
  - **Card 02:** "You see what's next. Making it happen is the hard part." / "Budget constraints, legacy systems, resistance to change, and the challenge of getting everyone on the same page."
  - **Card 03:** "A clear path forward." / "Your environment. Your budget. Your priorities. Progress at your organization can manage. No pushed products, no unnecessary replacement."
- **Hero card styling, to suit sentence headings:**
  - the heading is sentence case, semibold, in the main text colour (it used to be small red letter-spaced capitals)
  - the red icon and arrow keep the accent
  - the description is slightly smaller, in the body colour, and lines up under the heading text
- From 640px up, the space reserved for the faded card numbers is narrower (6rem to 4.75rem; numbers 3.5rem to 3rem), so headings wrap less.
- **Full-screen hero.** The header and hero together now fill exactly one viewport height on desktops, laptops and tablets:
  - the header has an exact height (`--header-pad` × 2 + `--header-bar` = `--header-h`)
  - the hero uses `min-height: calc(100svh - var(--header-h))` (with a `100vh` fallback) and centres its content vertically
  - spacing and card text sizes now scale with the viewport height within readable limits (card headings 15–17px, descriptions 13–15px)
  - verified to fit exactly at 11 desktop, laptop and tablet sizes, from 1920×969 down to 1280×600 and 768×950
  - on phones the hero fills at least the full screen, and the cards continue below (they can't fit at readable sizes)
- The two-column hero now starts at 900px (it was 1100px), so landscape tablets fit on one screen. The headline scales slightly between 900px and 1099px to suit the narrower column.
- Single-column tablets (640–899px) use tighter card spacing so the hero fits portrait tablets.
- Asset version bumped to `?v=0.2.1`.

### Added
- **Decorative hero star** (`assets/images/star-sparkle.png`), to the right of the "Let's Connect" button:
  - the web copy is a 320×320 crop of `images/Crimson Glossy Star Sparkle.png`, with transparency kept (11 KB, down from 770 KB)
  - a soft CSS glow, and sizes that scale per breakpoint
  - on hover it zooms with a soft spring and wobbles once, then eases back when the mouse leaves
  - verified not to overlap any text, button or card at any tested size

## [0.2.0] - 2026-12-24

### Changed
- **The site is now static HTML instead of PHP.** No PHP is needed on the server.
  - `index.php` and all of `includes/` are replaced by a single, complete `index.html`. The rendered output is identical: same markup, content, styles and behaviour.
  - The header and footer are inlined and marked as shared blocks to keep identical across pages.
  - Content arrays and the `icon()` helper are rendered into plain markup and inline SVGs.
- Cache-busting now uses a manual `?v=0.2.0` version string on CSS, JS and logo URLs. It used to be the PHP `asset()` helper's file-time version.
- The testing-copy `noindex` rule moved from PHP to `.htaccess`. An Apache `<If>` sends `X-Robots-Tag: noindex, nofollow` only for URLs under `/testing/`, so it still switches off automatically at the domain root. The robots meta tag is no longer used, because static HTML can't add it conditionally.
- `.htaccess`:
  - `DirectoryIndex` is now `index.html`
  - CSS/JS cache lifetime cut from 1 year to 1 week, and logos to 1 month, so a forgotten version bump has limited impact
  - blocks a leftover `includes/` folder from the PHP version
- `.cpanel.yml` deploys `index.html`, `.htaccess` and `assets/`. It also removes `index.php` and `includes/` left in `aqyra.com/testing/` by the PHP version; this cleanup is hard-coded to the testing folder, so it can never touch the domain root.
- The footer year is set by `main.js` (`[data-current-year]`), with the static year as a fallback.
- README rewritten for the static site: running locally, editing content in `index.html`, cache-busting versions, adding pages (copy and keep the shared blocks in sync), and deployment.

### Fixed
- Each web font was downloaded twice: the `<link rel="preload">` URL carried a `?v=` query, but the `@font-face` URL didn't. Font preloads now use the exact `@font-face` URLs.

### Removed
- `index.php`, `includes/config.php`, `includes/icons.php`, `includes/header.php`, `includes/footer.php`, `includes/sections/*.php` and `includes/.htaccess`.

## [0.1.1] - 2026-12-23

### Added
- `README.md` covering setup, project structure, content editing, CSS architecture, theming, breakpoints, assets, adding pages and cPanel deployment.
- `CHANGELOG.md` (this file).
- `.cpanel.yml` for cPanel Git Version Control. It deploys only `index.php`, `.htaccess`, `includes/` and `assets/` to aqyra.com's testing folder.
- Testing-copy detection (`$site['is_testing']`). When the site is served from a folder named `testing`, it sends `X-Robots-Tag: noindex, nofollow` and a robots meta tag, so the review copy at aqyra.com/testing/ isn't indexed. At the domain root it behaves as production automatically.
- README deployment guide: testing setup (Git and manual upload), post-deploy checks, optional password protection, go-live steps and troubleshooting.

### Fixed
- Deployment target. aqyra.com is an addon domain whose web root is `$HOME/aqyra.com/`, not `$HOME/public_html/`. `.cpanel.yml` now deploys to `$HOME/aqyra.com/testing/`. Before this fix, aqyra.com/testing/ returned a 404 (the old site's 404 page showed an endless loading screen). README paths are corrected, and a "Where aqyra.com lives on the server" section is added.

## [0.1.0] - 2026-12-23

### Added
- PHP project structure:
  - `index.php`
  - reusable `includes/header.php` and `includes/footer.php`
  - section partials in `includes/sections/`
  - `includes/config.php` with the `e()` and `asset()` helpers
  - `includes/icons.php` with inline SVG icons
- **Hero section:** headline, supporting statement, "Let's Connect" button, and three cards under "Let's talk about what matters." on a vertical timeline.
- **How AQYRA Works section:** statement and three numbered steps:
  - a horizontal timeline on tablet and desktop
  - a vertical timeline on mobile
- Site header with pill navigation (desktop) and an accessible mobile menu.
- Minimal footer with a divider, logo and copyright.
- **Light and dark themes:**
  - system preference used on the first visit
  - a manual choice is saved in `localStorage` (`aqyra-theme`)
  - no flash on load, smooth transition when switching
  - a theme-specific logo for each theme
- Modular, mobile-first CSS: `themes.css`, `base.css`, `layout.css`, `home.css`, `responsive.css`.
- Self-hosted fonts (Inter, Source Serif 4) and web-optimized logos (960px wide, about 45 KB each, down from about 600 KB).
- cPanel-ready `.htaccess` (compression, caching, security headers) and `includes/.htaccess` to block direct access.
- `.gitignore`.

### Changed
- Removed the decorative curved line and dot from the hero's left column.

### Fixed
- Hovering the last hero card no longer turns its timeline node red on the grey part of the rail.
