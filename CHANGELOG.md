# Changelog

All notable changes to the AQYRA website are recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

Add new entries under **[Unreleased]** as you make changes. When a set of changes is deployed, rename that heading to a version number and date.

## [Unreleased]

### Added
- **Desktop proportions on scaled Windows screens.** The site looked larger on computers with Windows display scaling above 100% (e.g. a 1920×1080 monitor at 125% gives Chrome a 1536×730 window, so every fixed `rem` size filled 25% more of the screen; zooming out to 75% hid it). From 1280px the root font size now follows the window width (`clamp(87.5%, 100vw / 120, 100%)`, and down to 75% on 1.2–1.3 dppx screens), so the whole layout keeps its 1920px proportions: 1920×1080 at 125% now matches 1920×1080 at 100% (same banner height, header, type and column width on screen). 1920px and wider is unchanged; tablets and phones are pixel-identical. Tested at 1366×768, 1440×900, 1600×900, 1920×1080, 2560×1440, Chrome zoom 75/90/110/125%, and Windows scaling 125/150%: no sideways scrolling, nothing spilling out of the heroes, no errors. Asset version bumped to `?v=1.0.6`.
- **Data & Clear Insight: new hero photo**, a still, misty blue lake with a small wooded island. Made from the supplied 2560×900 image in all six sizes (960 / 1600 / 2560 px, WebP and JPEG, same settings as the other heroes); the supplied original is removed from the project. Asset version bumped to `?v=1.0.4`.
- **Data & Clear Insight: the hero photo shows at full clarity.** New `scene--photo-clear` modifier removes the tinted veil over the photo on this page (dark mode keeps only a soft 35% patch behind the copy); the text halo keeps the copy readable. Other pages are unchanged. Asset version bumped to `?v=1.0.5`.
- **Clean URLs:** pages open without `.html` (aqyra.com/careers instead of aqyra.com/careers.html). `.htaccess` serves `careers.html` for `/careers`, sends old `.html` addresses (and `/index.html`, and a trailing slash) to the clean URL with a permanent redirect, and turns off `MultiViews`. Every link on the site (header, footer, buttons, Let's Connect presets, legal links) now points to the clean URL, the legal pop-up loads `legal`, and the form's no-JavaScript "Back to the site" link returns to the clean page URL. Tested on Apache 2.4 with the real `.htaccess`.
- **`dev-server.py`:** a small local preview server that understands the clean URLs (`python dev-server.py`). Not deployed. Asset version bumped to `?v=1.0.3`.
- **Forms send straight from the site** through cPanel's mail server: new `send-form.php` (added to the deploy in `.cpanel.yml`). Let's Connect and Careers no longer open the visitor's email app; the form is checked, sent in the background ("Sending…"), and a thank-you or error message appears under the button. The Careers résumé (PDF, Word, RTF or text, up to 5 MB) is attached to the email. Reply-To is the visitor. Works without JavaScript too (a small thank-you page).
  - **Recipients:** `hello@aqyra.com`, plus any address in `aqyra-form-recipients.txt` in the server's home folder (outside the website and the public repository; see README → Forms).
  - **Spam protection:** a hidden trap field, at most 5 submissions per visitor every 10 minutes, and header-injection checks.

### Changed
- **Shorter hero banners on every inner page** (About Us first as a trial, now all nine: About Us, Alliances, Global Talent, the four Solutions pages, Careers, Let's Connect). 10% less tall at every width: 561 → 505px at 1440, 675 → 608px at 1920, 541 → 487px at 1024, and about 10% less on phones (smaller padding around the copy). The photo keeps its bottom edge, so wide screens trim a little sky at the top. Careers at tablet width shrinks a little less (about 6%), because its "Get Started" button needs the room. This is now the default `.page-hero` rule; the trial `page-hero--short` class is gone. The homepage is unchanged. Asset version bumped to `?v=1.0.2`.
- **Footer LinkedIn badge** now opens https://www.linkedin.com/company/aqyra in a new tab (`target="_blank" rel="noopener noreferrer"`, labelled "opens in a new tab"), on every page.
- Asset version bumped to `?v=1.0.1`.

## [1.0.0] - 2026-12-30

First release for the live site at **https://aqyra.com/** (previously reviewed at aqyra.com/testing/). This entry also covers every change since 0.3.5 listed below it.

### Changed
- **Deployment now goes to the domain root.** `.cpanel.yml` copies the site to `$HOME/aqyra.com/` instead of `$HOME/aqyra.com/testing/`, and the clean-up step for the old PHP testing copy is gone. README "Deploying to cPanel" is rewritten for the live site, with the one-time go-live steps.
- **`.htaccess`:** old `aqyra.com/testing/…` links now redirect (301) to the same page at the root, once the testing folder is deleted from the server. JPEG and WebP images (the hero photos) are now cached for a month, like PNGs.
- Asset version bumped to `?v=1.0.0` on every page.

### Removed
- **Testing-only rules in `.htaccess`:** the `noindex, nofollow` header for `/testing/` and the block on the old PHP `includes/` folder.
- **Unused CSS** left from the illustrated scenes the photos replaced: the dawn hero scenes and gull flocks, dune shading and ripples, `.section-title__line`, `.dawn-contour` and `.legal-modal__status`, plus the tokens only they used (`--dawn-*`, `--scene-sun`, `--scene-water`, `--scene-water-line`) and other unused tokens (`--color-arc`, `--color-surface-hover`, `--color-text-faint`, `--space-11`). The pages look exactly the same.
- **`docs/` folder** (the Word sources of the Privacy Policy and Disclaimer, never deployed; the text lives in `legal.html`, and the files remain in the git history).
- **Local working files:** the full-size "GPT" hero originals, the review PDF and `animation.mp4` (none were in the repository or the site).

## [0.3.26] - 2026-12-29

All changes between 0.3.5 and 0.3.26, as reviewed on aqyra.com/testing/.

### Added
- **Footer: Solutions drop-up.** "Solutions" in the footer now opens a small panel upwards with the four Solutions pages side by side (a 2 × 2 grid below 900px wide): hover with a mouse, tap on touch screens, or Enter / Space / Escape from the keyboard. It matches the header menu (frosted card, red top edge), has a caret pointing at the link, staggered items, a red underline and sliding arrow on hover, marks the current page, and stays inside the screen at every width. Works without JavaScript on hover / focus. Asset version bumped to `?v=0.3.26`.
- **Homepage: "first step" card after "How AQYRA Works"**, from the design: "You don't need every answer to take the first step.", "Tell AQYRA what's happening or what you want to achieve.", a "Let's Talk" button (opens Let's Connect) and "The first conversation is complimentary and centered on your priorities." A soft raised card with a faint red glow, in both themes; the heading breaks as in the design. Kept compact: about 360px tall on desktop (padding scales from 1.25rem on phones to 3.2rem), with tighter gaps around the button. Asset version bumped to `?v=0.3.14`.
- **Let's Connect: searchable country code picker** beside the phone number. A button shows the chosen code (e.g. "US +1") and opens a panel with a search box and 243 countries and territories with their dialling codes. Search by country name, ISO code or dialling code; pick with the mouse, touch or keyboard (arrows, Enter, Escape). The first visit guesses the country from the browser language, otherwise United States +1. The email now reads "Phone number: +91 98765 43210". Without JavaScript a plain country dropdown is shown instead.

### Changed
- **Solutions pages: no extra gap** after the practice rows (the section no longer adds its own bottom padding and second rule on top of the list's last rule; 160px down to 80px at desktop).
- **Alliances: Model C ends neatly** (the last model has no bottom padding of its own; the gap to the closing section is 80px, was about 124px).
- **Copyright reads "© 2019 AQYRA"** on every page (fixed year; the script that wrote the current year is removed).
- **Waves on every closing section:** the Alliances waves (`scene--mountains`) now also run behind the About Us and Global Talent CTA bands, the four Solutions pages' red CTA card and the homepage "first step" card, with the same design, colours and size. The waves CSS moved from `pages.css` to the shared `layout.css`; sections with a card use `.has-waves` and a larger bottom padding. The About Us sunset-sea scene it replaces is removed. Asset version bumped to `?v=0.3.24`.
- **Hero photos crisp and clear:** the 2560px JPEGs are now the supplied originals (no re-compression), the other sizes are saved at near-full quality (JPEG 90 / WebP 90–92, lightly sharpened after resizing), and the tint over the photos is about half as strong (dark 0.3, light 0.25; was 0.6 / 0.5). To keep the copy readable, the hero kicker, title and lead get a soft halo in the page colour and the lead uses the full text colour. Asset version bumped to `?v=0.3.23`.
- **New hero photos on the other eight inner pages** (About Us, Global Talent, Careers, Let's Connect, Business Consulting, Data & Clear Insight, Technology & Delivery, Our Focus Areas): the supplied 2560×900 "GPT" banners, sharper versions of the same scenes, exported at 960, 1600 and 2560px in WebP and JPEG over the previous files. Asset version bumped to `?v=0.3.22`.
- **Alliances: new hero photo**, a bridge over a misty lake under a clear blue morning sky (2560×900, supplied as `Alliances GPT.jpg`), exported at 960, 1600 and 2560px in WebP and JPEG over the previous Alliances files. Asset version bumped to `?v=0.3.21`.
- **Copy updates from the "Last Changes – Dec 29 2026" review:**
  - Homepage: step 3 text now reads "We turn decisions into action, stay focused on your business objectives, and take responsibility for what we deliver."; the note under "Let's Talk" is removed.
  - Footer (every page): "Connect with us", Instagram, Facebook and X removed; only a LinkedIn badge remains.
  - About Us: new hero statement; "Independent Thinking" now reads "We remain technology-neutral. No pushed products, no unnecessary replacement." (three lines, like the others).
  - Global Talent: the CTA button reads "Let's Talk".
  - Alliances: Model C title reads "AQYRA as the client-facing brand. You as our delivery partner." The closing section's heading is now "Tell us about your firm and the opportunities you want to pursue." ("Which model works for you? Let's talk." and the separate sub-line are removed), and its first button reads "Let's Talk".
  - Let's Connect: new "Request Partner Agreement" option (Alliances' "Request Our Partner Agreement" button preselects it); the email label reads "Your email address"; "Our Focus Area" option renamed "Our Focus Areas".
  - Solutions menu (every page): the 01–04 numbers are removed; Technology & Delivery text "Make the technology your business relies on work better."; "Our Focus Areas" with "Anticipate what's changing. Prepare your business for what's next".
  - Business Consulting: "Five ways we help turn challenges into action."; "You decide how involved we get." (Consulting only / Consulting & delivery / Ongoing support); CTA line "You don't need to have it all figured out. We'll meet you where you are."
  - Data & Clear Insight: "Five ways we help you make sense of your data." with a new intro line; "Clear insights"; CTA line "Not sure where to start? Let's make sense of it together."
  - Technology & Delivery: "Five ways we make technology work better for your business." with a new intro line; "Assess & Plan"; "Understand. Plan. Deliver. Improve." ("Plan" row); CTA "Keep what works. Build what you need." with a new line.
  - Our Focus Areas (page name, menu, kicker, tab title): new intro line; "One-week to assess the fit"; "Tailored proposal"; CTA "Make more of your budget." with a new line.
  - Asset version bumped to `?v=0.3.20`.
- **Inner-page photo heroes run under a transparent navbar and show the whole photo:** the hero slides up behind the sticky header, so the photo fills the space behind the navbar (the copy stays centred below it; the homepage is unchanged). The solid page-colour fade under the header is gone (the top veil is lighter too: 0.6 dark / 0.5 light, was 0.78 / 0.72). The banner is about 450px below the navbar and never less than the photos' 2560×900 shape, so no part of the photo's height is cropped at any width (photos anchored to the bottom). `sizes` updated to match. Asset version bumped to `?v=0.3.19`.
- **New hero photos on every inner page**, from the 2560×900 banner images supplied for each page (About Us, Alliances, Global Talent, Careers, Let's Connect and the four Solutions pages), exported at 960, 1600 and 2560px in WebP and JPEG and replacing the old Pexels photos. All are centred now (the per-page `--photo-pos` crops for the old photos are gone), and `sizes` now reflects how wide the covering photo is really drawn, so phones and tablets load a sharp version. Asset version bumped to `?v=0.3.17`.
- **Careers form: country code picker on the phone number**, the same searchable dropdown as on Let's Connect (search by name, ISO or dialling code; default guessed from the browser language; the email shows "Phone number: +91 …"). Asset version bumped to `?v=0.3.16`.
- **Inner-page photo heroes are 20% taller:** from 640px every inner page's hero is now about 450px (`min-height: 28.2rem`, was 375px / `23.5rem`); on phones the padding grows to `clamp(4.25rem, 10vh, 5.5rem)`. The homepage is unchanged. Asset version bumped to `?v=0.3.15`.
- **Inner-page heroes are now compact banners** instead of filling the screen, matching the reference design: from 640px every inner page (About Us, Alliances, Global Talent, Careers, Let's Connect and the four Solutions pages) has the same hero height of about 375px (`min-height: 23.5rem`, 2.5rem padding), with the text still centred. On phones the hero simply wraps its content. The homepage hero is unchanged. Asset version bumped to `?v=0.3.12`.
- **Dark mode is now the default.** First-time visitors see the dark theme whatever their system setting; a theme chosen with the toggle is still remembered. Every page starts with `data-theme="dark"` and a dark `theme-color`, and the site no longer follows system theme changes.
- **Sticky header that becomes a single navbar.** The header now stays at the top of the screen while scrolling on every page. At the top it looks as before; once the page is scrolled, the logo, links and buttons merge into one floating, rounded, see-through bar (about 50% opaque with a blur): the bar smoothly contracts from the full width onto the header's content while the separate nav pill and round button backgrounds fade away, so there's only one bar. Works with the Solutions menu and the mobile menu (which now scrolls inside itself if it's taller than the screen), and in-page links such as Careers "Get Started" land just below the header.
- Asset version bumped to `?v=0.3.9` on every page.
- **About Us hero: photo background.** The alpine dawn illustration is replaced by the Pexels photo 977393 (trees against a dawn sky over golden grass):
  - served as WebP with a JPEG fallback, at 960, 1600 and 2560px wide (the browser picks the size)
  - a veil of the page colour keeps the headline and statement readable: it fades in from the header, is strongest behind the text and lets the trees and grass show at the bottom
  - works in light and dark themes (`--photo-veil-*` tokens); the star is unchanged
  - asset version bumped to `?v=0.3.7` on every page
- **Global Talent hero: photo background.** The hazy-ranges illustration (with birds) is replaced by the Pexels photo 20551859 (a misty valley with hills at sunrise), using the same photo setup and veil as About Us. Served as WebP and JPEG at 960, 1600 and 2560px wide. The photo position can now be set per page (`--photo-pos`); the star is unchanged.
- **Alliances hero: photo background.** The rolling-ridges illustration is replaced by the Pexels photo 34213321 (an alpine meadow with pines and a misty peak), with the same setup and veil, positioned so the hill line sits below the text. Served as WebP and JPEG at 960, 1600 and 2560px wide; the star and the Alliances CTA scene are unchanged.
- **Careers hero: photo background.** The pine-forest illustration is replaced by the Pexels photo 30807063 (a summer meadow between woods under a blue sky), with the same setup and veil. Served as WebP and JPEG at 960, 1600 and 2560px wide; the "Get Started" button and the star are unchanged.
- **Let's Connect hero: photo background.** The misty-range illustration is replaced by the Pexels photo 574314 (layered mountain ridges above a forest), with the same setup and veil. Served as WebP and JPEG at 960, 1600 and 2560px wide; the star is unchanged.
- **Business Consulting hero: photo background.** The sand-dunes illustration is replaced by the Pexels photo 13702221 (layered blue ridges in haze, pines in front), with the same setup and veil. Served as WebP and JPEG at 960, 1600 and 2560px wide; the red page name and the star are unchanged.
- **Data & Clear Insight hero: photo background.** The misty-lake illustration is replaced by the Pexels photo 11817009 (a soft-focus wheat field at sunset), with the same setup and veil, positioned to keep the sunset and trees in view. Served as WebP and JPEG at 960, 1600 and 2560px wide; the red page name and the star are unchanged.
- **Technology & Delivery hero: photo background.** The rolling-waves illustration is replaced by the Pexels photo 26760527 (a mountain valley with light rays through low cloud, pines in front), with the same setup and veil. Served as WebP and JPEG at 960, 1600 and 2560px wide; the red page name and the star are unchanged.
- **Our Focus Area hero: photo background.** The sunburst-and-mountains illustration is replaced by the Pexels photo 267045 (frost-covered trees above a snowy field), with the same setup and veil. Served as WebP and JPEG at 960, 1600 and 2560px wide, with a very light softening and lower quality to keep the frost detail light (largest WebP 362 KB); the red page name and the star are unchanged. Every inner-page hero now uses a photo; the dawn-scene styles are no longer used but are kept for reuse.
- **Homepage hero rebuilt to the new design mockup**, matched within about 1px at 1440px wide:
  - **Copy column:** the eyebrow above the headline is gone. The headline is heavier (weight 500, sturdier text cut) and each sentence stays on one line from 1100px, sized to the column (55px at 1440px). The statement is 22px with more line spacing. The button is smaller and calmer: "Start a conversation →" at 15px, about 221×47px.
  - **Cards column:** wider (47.4% of the container), titled "Let's talk about what matters" in muted grey capitals, with no period.
  - **Three floating cards:** no border, no hover movement, no arrows. Each has a soft background that melts into the page on the left and a gentle shadow below and to the right.
  - **New headings:** "Running a business means tough calls", "You see what's next, but getting there is hard" and "A clear path forward". They are bolder, letter-spaced red capitals.
  - **New icons:** target, bar chart and stacked layers.
  - **Descriptions:** set in two hand-broken lines as in the design wherever the card is wide enough. Card 3 now reads "Built around your environment, budget, and pace. No pushed products, no unnecessary replacement."
  - **Timeline:** a quiet 2px rail, red at the top and fading to grey, with a white node beside each card's first description line.
  - **Cards are no longer links.** They pointed to `#`.
  - **Light and dark themes** both have new tokens (`--hero-card-bg`, `--hero-card-shadow`, `--color-hero-rail*`, `--color-hero-node*`).
  - **The floating star and its animation are unchanged.**
  - **Still fits one screen** on tablets, laptops and desktops (tested from 640×900 to 1920×1080). Phones keep the copy on the first screen with the cards below.
- Asset version bumped to `?v=0.3.6` on every page.

### Removed
- **Unused images:** the `images/` source folder (design reference, original star artwork, full-size logos and the two solid-background logos that were never used on the site), and the full-size hero originals that came with the new photos. The project now holds only the images the website uses, all under `assets/images/`.
- **Solutions pages: the intro section under the hero.** Removed from all four pages, everything else unchanged:
  - Business Consulting: "No preset answers" ("We work with what you have, and focus on what needs to improve.")
  - Data & Clear Insight: "Start with the decision" ("The goal isn't another dashboard. It's a better call.")
  - Technology & Delivery: "Built for your environment" ("We don't begin with a product. We begin with what needs to work better.")
  - Our Focus Area: "Close guidance. Distributed delivery." ("Stay close to the decisions while the right team moves the work.")
  - Each page now goes straight from the hero to its main list. The styles only these sections used (`.split--even`, `.kicker--plain`, `.split__heading--sm`) are removed too. Asset version bumped to `?v=0.3.10`.

### Fixed
- **Let's Connect "How can we help?" options now match the page names:** added "Our Focus Area", renamed "Data & Business Insight" to "Data & Clear Insight" and "Alliances & Partnerships" to "Alliances". Our Focus Area's "Talk Through the Work" button now preselects "Our Focus Area" (`contact.html?area=focus`), like the other Solutions pages.
- Asset version bumped to `?v=0.3.11`.
- **Phones: side margins in the inner-page heroes.** On every page except the homepage, the hero text ran to the screen edges below 640px (`.page-hero__inner` has `width: 100%`, which overrode the container's margins). It now gets the same `--container-pad` side padding as the homepage hero (20px). Tablets and desktops are unchanged.

## [0.3.5] - 2026-12-28

### Added
- **Privacy Policy and Disclaimer pop-up**, with the text from `docs/Privacy Policy CONTENT.docx` and `docs/Disclaimer CONTENT.docx` (checked word for word):
  - clicking "Disclaimer" or "Privacy Policy" (footer of every page, and the note under the Let's Connect form) opens a pop-up in the site's style: "AQYRA Consulting, LLC", the document title and "Last updated" in the header, **Privacy Policy | Disclaimer** tabs side by side, a collapsible "In this document" contents list, the scrolling document and a Close button
  - keyboard friendly: focus moves into the pop-up, arrow keys switch tabs, Escape closes and focus returns to the link; a click on the dimmed backdrop also closes it, and the page behind doesn't scroll
  - light and dark themes; near full-screen on phones
  - the text lives once, in the new `legal.html`, which the pop-up loads on first use (prefetched on hover). Without JavaScript the links open `legal.html` as a normal page.
- **Technology & Delivery page content**, built from the design with its copy, in the same layout as Business Consulting:
  - hero "Build on what works. / Change what needs to." with a new dawn scene of rolling waves traced by fine contour lines, and the star (no hero button, as in the design)
  - "Built for your environment": heading left, copy right, with "Our first conversation is complimentary."
  - "How we make it real.": five rows (Assess & architect, Modernize & optimize, Integrate & automate, Custom applications, Delivery & support), title left in alternating red and dark, red-dot bullets right
  - "Understand. Shape. Deliver. Improve.": four rows with red titles
  - red gradient CTA card "Keep what works. Improve what matters. Build what's next." with a white "Start a Conversation →" button (opens Let's Connect with Technology & Delivery preselected)
- **Our Focus Area page content**, built from the design with its copy, in the same layout as the other Solutions pages:
  - hero "More capability. More control. / A smarter way forward." with a new dawn scene: a sunburst on the left and snow-capped mountains on the right (the rays stay short so they don't run behind the text), plus the star
  - "Close guidance. Distributed delivery." intro, "Four practical ways we help you do more." (Managed delivery, Dedicated remote teams, Applied AI & automation, Practical modernization), each with a small pill under its title (e.g. "Potentially 40–60% lower delivery costs"), and "Talk. Assess. Recommend. Decide." (four rows)
  - red CTA card "A better use of your budget." with "Talk Through the Work →" (opens Let's Connect)
- **Data & Clear Insight page content**, built from the design with its copy, in the same layout as the other Solutions pages:
  - hero "Your data should help you / decide what to do next." with a new dawn scene of misty ranges mirrored in a still lake (sun glints and ripples on the water, sun left) and the star
  - "Start with the decision" intro, "Five places we help." (Set the goal, Get the data ready, Connect your systems, Reports & dashboards, Analytics for action), "From question to action." (four rows)
  - red CTA card "Bring us the question. We'll help find the answer." with "Start a Conversation →" (opens Let's Connect with the Data option preselected)
- **Business Consulting page content**, built from the design with its copy:
  - hero "Start with your business. / Then shape the path forward." with a new dawn scene of sand dunes (shaded slip faces, sun right) and the star
  - "No preset answers" intro, "Five ways we turn challenges into action." (five rows), "Advice when you need direction. / Execution when you're ready." (Advisory only, Advisory + execution, Ongoing improvement)
  - red CTA card "Bring us the challenge. We'll help define the path." with "Start a Conversation →" (opens Let's Connect with Business Consulting preselected)
- **Page name in red on top of every Solutions page hero** (e.g. "BUSINESS CONSULTING"), replacing the "01 — Solutions" kicker.
- **Solutions menu** in the header of every page, built from the design with its copy:
  - desktop (from 1100px): hovering or clicking "Solutions" opens a four-column panel under the header (red top edge, dividers): 01 Business Consulting, 02 Data & Clear Insight, 03 Technology & Delivery, 04 Our Focus Area, each with its short text and "Explore →". "Solutions" turns red with an underline and the caret flips while it's open.
  - works with the keyboard (Enter, Tab, Escape) and touch; closes on pointer leave, an outside click or Escape
  - mobile menu: "Solutions" expands a numbered sub-list
- **Four Solutions pages:** `business-consulting.html`, `data-insight.html`, `technology-delivery.html`, `focus-area.html`. Each has a full-screen hero with its own dawn scene and the star, the page name in red on top, and the full content described above.
- **Global Talent page** (`global-talent.html`), built from the design with its copy:
  - full-screen hero "Talent without borders. / Built around your needs." with the star and a new dawn scene: wide, low hazy ranges under a low sun on the left, and two small flocks of birds that drift slowly (they move above the headline on tablets and phones and never touch the text)
  - "Four ways we help you build.": four service cards with a red top edge (Contract talent, Project staffing, Remote & offshore teams, Full-time placement), each with a small grey label, a red tagline and red dot bullets; the Remote & offshore card carries the "Potential 60–70% lower talent costs" pill. 2 × 2 from 900px, stacked below.
  - closing "Let's build what's next, together." with "Talk to Us →", which opens Let's Connect with "Global Talent" preselected (`?area=talent`)
  - Global Talent links in the header and footer of every page now go here
- **Careers page** (`careers.html`), built from the design with its copy:
  - full-screen hero "You've got skills — / We've got projects" with a "Get Started →" button that scrolls to the form
  - "What you can expect from us.": four cards with a red top edge (Clarity up front, Your say-so, Interview ready, Beside you); 2 columns from 640px, 4 from 900px
  - "Introduce yourself." profile form: first and last name, email, phone, primary skill, preferred location, résumé (file) and "Submit Profile →"
  - Careers links in the header and footer of every page now go here
- **Dawn hero scenes on every inner page** (About Us, Alliances, Let's Connect, Careers), one family of crisp vector landscapes at sunrise:
  - alpine peaks (About Us), rolling ridges (Alliances), a misty range (Let's Connect), pine-forest hills (Careers)
  - each layer fades from its colour into morning mist, so the scenes stay faded but crisp, with paler, warmer distant layers
  - a soft veil behind the headline, and suns placed beside the text, keep the banner statements in front
  - light and dark versions (new `--dawn-*` tokens); they replace the earlier alpine (`--alp-*`) and misty (`--mist-*`) scenes and the Alliances hero ridges
- **Let's Connect page** (`contact.html`), built from the design with its copy:
  - full-screen hero "Tell us where you are. / We'll meet you there." with the misty-range dawn scene and the star
  - form card "What would you like to achieve?" with first and last name, work email, phone (+1), "How can we help?", subject, message, the Privacy Policy / Disclaimer note and a "Send Message →" button. Fields pair up from 640px.
  - "Reach AQYRA" details: "The right conversation, in the right place.", email (hello@aqyra.com), phone (+1 (609) 960-0800, tap to call) and the East Brunswick headquarters address
  - two columns from 900px (form left, details right); stacked on phones
- **Form behaviour** (`main.js`, shared by Let's Connect and Careers): accessible validation (inline messages, `aria-invalid`, focus moves to the first problem). A valid form opens the visitor's email app with a pre-filled message to hello@aqyra.com, because the site is static. Each form configures this through `data-*` attributes. On Careers, a chosen résumé gets a reminder to attach it. `?area=alliances` preselects "Alliances & Partnerships" `?area=talent` preselects "Global Talent", and `?area=business` / `data` / `technology` preselect the matching solution on Let's Connect.

### Changed
- **Every "Let's Connect" link now goes to `contact.html`:** header button, footer link, the homepage "Start a conversation" button and the About Us and Alliances CTAs. "Request Our Partner Agreement" opens the form with Alliances preselected.
- On the Let's Connect page, the header's Let's Connect button and footer link are marked as the current page.
- `.cpanel.yml` also deploys `legal.html`, `global-talent.html`, the four Solutions pages, `contact.html` and `careers.html`.
- The footer's "Solutions" link points to `business-consulting.html`.
- The desktop nav pill drops its `backdrop-filter` (it would trap the Solutions panel inside the pill; nothing scrolls under the header, so it looks the same).
- Asset version bumped to `?v=0.3.5`.

### Notes
- The page uses the site-wide footer (with the social links) for consistency, rather than the slim footer in the mockup.
- The "How can we help?" options weren't in the design. They currently list the site's service areas and need confirming.
- The Careers form sends to hello@aqyra.com, because the design gave no careers address.
- The Careers and Global Talent pages use the site-wide footer, rather than the slim footer in the mockups.

## [0.3.4] - 2026-12-28

### Added
- **About Us hero: alpine sunrise landscape,** replacing the sea scene in the hero (the closing CTA keeps the sea). It's an inline SVG in the site palette:
  - a warm peach sunrise glow behind pale, snow-capped distant peaks
  - sunlit mid-range peaks, a mist band, rolling hills and a pine-tree line
  - its own dark-mode colours (new `--alp-*` tokens)
  - stays in proportion and anchored to the bottom on every screen
  - the distant peaks are pale enough to keep the text readable

### Changed
- **Alliances mountain ridges are clearer:** stronger colours, full opacity (they were 55–75%), a light crest line on each ridge and a shorter fade at the bottom, so the layers read as distinct waves instead of a blur. New `--scene-ridge-crest` token for both themes.
- **Hero card headings restyled:** "Running a business comes with tough calls.", "You see what's next. Making it happen is the hard part." and "A clear path forward."
  - brand red (`--color-accent`), the same red as the card icons and arrows: #b81d33 in light, #ef5468 in dark
  - shown in capitals with slight letter-spacing, via CSS (`text-transform: uppercase`); the HTML keeps sentence case
  - 20% smaller than before, with the icon and arrow re-centred on the first line
  - **on one line** from 640px (tablets and desktops). The card column is wider: 33rem from 900px and 36rem from 1100px (it was 26 / 28 / 30.5rem). If a card is still too narrow for its longest heading, the heading size steps down just enough to fit, never below 12px. It's measured with a CSS container query on each card. On phones the headings still wrap, since one line would need unreadably small text.
  - between about 900px and 1000px wide, the wider cards leave no room for the star beside the "Start a conversation" button, so the star is hidden there (a container query on the button row)
  - the card descriptions are unchanged
- Single-column tablets (640–899px) have slightly tighter card spacing. With the smaller headings, the whole hero now fits one screen at every tested tablet and desktop size, including 640×900, which didn't fit before.
- Asset version bumped to `?v=0.3.4`.

## [0.3.3] - 2026-12-25

### Added
- **Continuous sparkle on the hero star** (homepage, About Us and Alliances):
  - the star twinkles (grows to 116% with a brighter glow, every 2.8s); it doesn't rotate
  - two small glints pop in and out beside it, taking turns
  - runs at a steady 60fps and is clearly visible in both themes
  - the hover zoom and wobble still work on top of it, without restarting it
  - switched off for visitors who prefer reduced motion

### Changed
- Asset version bumped to `?v=0.3.3`.

## [0.3.2] - 2026-12-25

### Added
- **Theme switch animation (pulse + circular reveal),** modelled on the reference video measured frame by frame at 60fps:
  - the theme button pulses on tap (presses in, springs back)
  - after a 120ms beat, the new theme grows as a hard-edged circle from the button until it covers the whole screen (400ms, quadratic ease-in)
  - the real new-theme page is revealed inside the circle, using the View Transitions API
  - the circle's size is worked out from the button's position and the screen size, so it covers every viewport exactly (tested on phone, tablet and desktop)
  - taps during a reveal are ignored
  - browsers without View Transitions keep the colour fade; reduced-motion visitors get an instant switch

### Changed
- Asset version bumped to `?v=0.3.2`.

## [0.3.1] - 2026-12-25

### Changed
- **Homepage hero on phones:** the first screen now shows everything from the eyebrow down to the "Start a conversation" button, filling exactly the screen below the header and centred vertically. The "Let's talk about what matters." cards follow when you scroll. Tested at 8 phone sizes from 320×568 to 430×932. Tablets and desktops are unchanged: the whole hero, cards included, still fits one screen.
- The hero star now sits inside the button row (`.hero__actions`), so it stays centred on the button whatever the layout.
- Asset version bumped to `?v=0.3.1`.

## [0.3.0] - 2026-12-25

### Added
- **About Us page** (`about.html`), matching the design:
  - hero "We bring a fresh perspective. / You stay in control." with a sunset-over-sea background and the star
  - Who we are, What makes us different (4 values), What drives us
  - closing call to action
- **Alliances page** (`alliances.html`), matching the design:
  - hero "Different strengths. / Shared opportunities." with a mountain background and the star
  - Three models to work together (Model A, B, C, each with a tagline, intro and bullet list)
  - call to action with "Let's Connect →" and "Request Our Partner Agreement" buttons
- **`assets/css/pages.css`:** reusable inner-page components, including the page hero, scene backgrounds, two-column split sections, model blocks, diamond bullet lists, value columns, the CTA band and an outline button.
- **Same footer on every page:** About Us and Alliances use the homepage footer (divider, logo, links, "Connect with us" social links, copyright, Disclaimer, Privacy Policy).
- **Current-page state:** the active link carries `aria-current="page"` and is shown in red, in both the header and the footer.
- **Arrow on the homepage hero button** ("Start a conversation →"). It's the same right-pointing arrow as on the Alliances "Let's Connect →" button, and it nudges right on hover. On phones narrower than 400px, the star moves to the right edge and the button is a little narrower, so the two never touch.
- **Full-screen page heroes:** the About Us and Alliances heroes fill exactly the screen below the header, with the text centred vertically, the same way as the homepage hero. Tested at 11 sizes from 360×640 to 1920×969. The sea horizon and mountain ridges stay below the text.
- Scene colour tokens (`--scene-*`) for both themes in `themes.css`.

### Changed
- **Footer links now match the header navigation** on every page: About Us, Solutions, Global Talent, Alliances, Careers, Let's Connect. These replace the earlier footer links: Business Consulting, Data & Business Insight, Technology & Delivery and Our Focus Area.
- **Header and footer links:** About Us and Alliances now link to their pages on every page.
- The star's look and hover animation moved into a shared `.sparkle` component in `base.css`. The homepage star looks and behaves the same as before.
- The Source Serif 4 `@font-face` now declares weights 400–700 (it's already a variable font), so semibold headings render with the real weight.
- `.cpanel.yml` also deploys `about.html` and `alliances.html`.
- Homepage hero button text is now "Start a conversation" (it was "Let's Connect").
- The button arrow style (`.btn__arrow`) moved from `pages.css` to `base.css` so any page can use it.
- Asset version bumped to `?v=0.3.0`.

### Notes
- The sea and mountain backgrounds are CSS/SVG stand-ins for photography and can be swapped for images later.

## [0.2.2] - 2026-12-25

### Added
- **Hero eyebrow:** "Business consulting, built around you." above the headline. A short red rule is followed by red letter-spaced capitals, as in the design reference.
- **Full footer, matching the design:**
  - divider and logo
  - footer links: Business Consulting, Data & Business Insight, Technology & Delivery, Our Focus Area, Global Talent, Alliances, Careers
  - "Connect with us" with LinkedIn, Instagram, Facebook and X, each with an inline SVG icon that follows the theme colours
  - bottom row: copyright, Disclaimer, Privacy Policy
  - links wrap onto centred lines on small screens

### Changed
- **Hero card 03** has new copy: "A clear path forward." / "Your environment, your budget, your priorities — progress at a pace your organization can manage. No pushed products, no unnecessary replacement."
- The decorative hero star is 30% smaller at every breakpoint (it's now 62px on desktop instead of 88px).
- Spacing is tightened slightly below the eyebrow and between the copy and the cards on single-column tablets, so the hero still fits exactly on one screen at all 11 tested desktop, laptop and tablet sizes.
- Asset version bumped to `?v=0.2.2`.

### Removed
- **The faded 01/02/03 numbers on the hero cards**, along with their CSS and the right-hand space reserved for them. The card text now uses the full card width.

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
