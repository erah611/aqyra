# Changelog

All notable changes to the AQYRA website are recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

Add new entries under **[Unreleased]** as you make changes. When a set of changes is deployed, rename that heading to a version number and date.

## [Unreleased]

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
