/**
 * AQYRA: site scripts
 *  1. Theme toggle (light / dark), persisted in localStorage,
 *     falling back to the system preference.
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

    if (toggle) {
        toggle.addEventListener('click', function () {
            var next = currentTheme() === 'dark' ? 'light' : 'dark';
            applyTheme(next, true);
            saveTheme(next);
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
