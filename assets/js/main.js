/**
 * AQYRA: site scripts
 *  1. Theme toggle (light / dark), persisted in localStorage,
 *     falling back to the system preference. Switching plays a
 *     "pulse + circular reveal": the button pulses, then the new theme
 *     grows as a circle from the button until it covers the screen.
 *  2. Mobile navigation menu.
 *  3. Current year in the footer.
 */
(function () {
    'use strict';

    var root = document.documentElement;

    /* ------------------------------------------------------------------
       3. Footer year (static HTML fallback is the year it was written)
       ------------------------------------------------------------------ */

    var yearEls = document.querySelectorAll('[data-current-year]');
    for (var i = 0; i < yearEls.length; i++) {
        yearEls[i].textContent = String(new Date().getFullYear());
    }

    /* ------------------------------------------------------------------
       1. Theme
       ------------------------------------------------------------------ */

    var STORAGE_KEY = 'aqyra-theme';
    var THEME_COLORS = { light: '#f3f4f6', dark: '#0d0e11' };
    var toggle = document.querySelector('[data-theme-toggle]');
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    var systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var transitionTimer;

    function getSavedTheme() {
        try {
            var value = localStorage.getItem(STORAGE_KEY);
            return value === 'light' || value === 'dark' ? value : null;
        } catch (e) {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (e) {
            /* Storage unavailable (e.g. private mode): the theme still applies for this visit. */
        }
    }

    function currentTheme() {
        return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function applyTheme(theme, animate) {
        if (animate && !(reducedMotion && reducedMotion.matches)) {
            root.classList.add('theme-transition');
            window.clearTimeout(transitionTimer);
            transitionTimer = window.setTimeout(function () {
                root.classList.remove('theme-transition');
            }, 450);
        }

        root.setAttribute('data-theme', theme);

        if (themeMeta) {
            themeMeta.setAttribute('content', THEME_COLORS[theme]);
        }

        if (toggle) {
            var next = theme === 'dark' ? 'light' : 'dark';
            toggle.setAttribute('aria-label', 'Switch to ' + next + ' theme');
            toggle.setAttribute('title', 'Switch to ' + next + ' theme');
        }
    }

    // Sync UI (labels, meta color) with the theme set in <head>.
    applyTheme(currentTheme(), false);

    /* Pulse + circular reveal ------------------------------------------
       Timing measured from the 60fps reference:
         0ms      tap: the button pulses (press-in, spring back)
         120ms    reveal starts at the centre of the button
         +400ms   circle covers the farthest corner of the viewport
       The radius uses a quadratic ease-in (slow start, fast finish), as in
       the reference. Uses the View Transitions API, so the real new-theme
       page is revealed inside the circle. Browsers without it get the
       colour crossfade; reduced-motion visitors get an instant switch. */

    var REVEAL_DELAY = 120;
    var REVEAL_DURATION = 400;
    var REVEAL_EASING = 'cubic-bezier(0.11, 0, 0.5, 0)';   // ease-in quad
    var revealing = false;

    function pulseToggle() {
        toggle.classList.remove('is-pulsing');
        void toggle.offsetWidth;   // restart the animation on quick repeat taps
        toggle.classList.add('is-pulsing');
    }

    function switchTheme(next) {
        var canReveal = typeof document.startViewTransition === 'function' &&
            typeof root.animate === 'function' &&
            !(reducedMotion && reducedMotion.matches);

        if (!canReveal) {
            applyTheme(next, true);
            return;
        }

        revealing = true;
        pulseToggle();

        window.setTimeout(function () {
            // Re-measure now: the page may have scrolled or resized.
            var rect = toggle.getBoundingClientRect();
            var x = rect.left + rect.width / 2;
            var y = rect.top + rect.height / 2;
            var w = window.innerWidth;
            var h = window.innerHeight;
            var radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)));

            var transition = document.startViewTransition(function () {
                applyTheme(next, false);
            });

            transition.ready.then(function () {
                root.animate(
                    { clipPath: [
                        'circle(0px at ' + x + 'px ' + y + 'px)',
                        'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'
                    ] },
                    { duration: REVEAL_DURATION, easing: REVEAL_EASING, fill: 'both',
                      pseudoElement: '::view-transition-new(root)' }
                );
            }).catch(function () { /* transition skipped: theme is already applied */ });

            transition.finished.then(done, done);
        }, REVEAL_DELAY);

        function done() {
            revealing = false;
        }
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            if (revealing) {
                return;   // ignore taps while a reveal is running
            }
            var next = currentTheme() === 'dark' ? 'light' : 'dark';
            saveTheme(next);
            switchTheme(next);
        });

        toggle.addEventListener('animationend', function () {
            toggle.classList.remove('is-pulsing');
        });
    }

    // Follow system changes until the visitor picks a theme explicitly.
    if (systemDark) {
        var onSystemChange = function (event) {
            if (!getSavedTheme()) {
                applyTheme(event.matches ? 'dark' : 'light', true);
            }
        };

        if (systemDark.addEventListener) {
            systemDark.addEventListener('change', onSystemChange);
        } else if (systemDark.addListener) {
            systemDark.addListener(onSystemChange);
        }
    }

    /* ------------------------------------------------------------------
       2. Mobile navigation
       ------------------------------------------------------------------ */

    var header = document.querySelector('[data-header]');
    var menuButton = document.querySelector('[data-menu-toggle]');
    var nav = document.getElementById('site-nav');
    var desktopQuery = window.matchMedia ? window.matchMedia('(min-width: 1100px)') : null;

    if (!header || !menuButton || !nav) {
        return;
    }

    function isMenuOpen() {
        return header.classList.contains('is-menu-open');
    }

    function setMenu(open, returnFocus) {
        header.classList.toggle('is-menu-open', open);
        menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

        if (open) {
            var firstLink = nav.querySelector('a');
            if (firstLink) {
                firstLink.focus();
            }
        } else if (returnFocus) {
            menuButton.focus();
        }
    }

    menuButton.addEventListener('click', function () {
        setMenu(!isMenuOpen(), false);
    });

    // Close on Escape.
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && isMenuOpen()) {
            setMenu(false, true);
        }
    });

    // Close when clicking outside the header or following a menu link.
    document.addEventListener('click', function (event) {
        if (isMenuOpen() && !header.contains(event.target)) {
            setMenu(false, false);
        }
    });

    nav.addEventListener('click', function (event) {
        if (event.target.closest('a') && isMenuOpen()) {
            setMenu(false, false);
        }
    });

    // Reset when the layout switches to the desktop navigation.
    if (desktopQuery) {
        var onDesktopChange = function (event) {
            if (event.matches && isMenuOpen()) {
                setMenu(false, false);
            }
        };

        if (desktopQuery.addEventListener) {
            desktopQuery.addEventListener('change', onDesktopChange);
        } else if (desktopQuery.addListener) {
            desktopQuery.addListener(onDesktopChange);
        }
    }
})();
