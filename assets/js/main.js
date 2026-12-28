/**
 * AQYRA: site scripts
 *  1. Theme toggle (light / dark), persisted in localStorage,
 *     falling back to the system preference. Switching plays a
 *     "pulse + circular reveal": the button pulses, then the new theme
 *     grows as a circle from the button until it covers the screen.
 *  2. Mobile navigation menu, and the Solutions menu (hover / click).
 *  3. Current year in the footer.
 *  4. Email forms (Let's Connect, Careers): validation, then the visitor's
 *     email app opens with the message pre-filled (static site: no
 *     server-side sending).
 *  5. Legal pop-up: Privacy Policy | Disclaimer tabs, loaded from legal.html.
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
    /* ------------------------------------------------------------------
       2b. Solutions menu
       Desktop (from 1100px) with a mouse: opens on hover, closes shortly
       after the pointer leaves. Everywhere: the button toggles it (keyboard,
       touch, the mobile menu). Escape, a click outside or tabbing away
       closes it.
       ------------------------------------------------------------------ */

    var hoverQuery = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
    var submenuClosers = [];

    Array.prototype.forEach.call(document.querySelectorAll('[data-submenu]'), function (item) {
        var toggle = item.querySelector('[data-submenu-toggle]');
        if (!toggle) {
            return;
        }
        var closeTimer = null;

        var isOpen = function () {
            return item.classList.contains('is-open');
        };
        var setOpen = function (open) {
            window.clearTimeout(closeTimer);
            item.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        };
        var hoverMode = function () {
            return desktopQuery && desktopQuery.matches && hoverQuery && hoverQuery.matches;
        };

        toggle.addEventListener('click', function (event) {
            // A mouse click on desktop keeps the hover-opened panel open;
            // keyboard (detail 0), touch and the mobile menu toggle it.
            if (hoverMode() && event.detail > 0) {
                setOpen(true);
                return;
            }
            setOpen(!isOpen());
        });

        item.addEventListener('mouseenter', function () {
            if (hoverMode()) {
                setOpen(true);
            }
        });
        item.addEventListener('mouseleave', function () {
            if (hoverMode()) {
                closeTimer = window.setTimeout(function () {
                    setOpen(false);
                }, 180);
            }
        });

        item.addEventListener('focusout', function (event) {
            if (event.relatedTarget && !item.contains(event.relatedTarget)) {
                setOpen(false);
            }
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && isOpen()) {
                setOpen(false);
                toggle.focus();
            }
        });
        document.addEventListener('click', function (event) {
            if (isOpen() && !item.contains(event.target)) {
                setOpen(false);
            }
        });

        submenuClosers.push(function () {
            setOpen(false);
        });
    });

    // Close the Solutions menu when the layout switches between mobile and desktop.
    if (desktopQuery && submenuClosers.length) {
        var closeSubmenus = function () {
            submenuClosers.forEach(function (close) {
                close();
            });
        };
        if (desktopQuery.addEventListener) {
            desktopQuery.addEventListener('change', closeSubmenus);
        } else if (desktopQuery.addListener) {
            desktopQuery.addListener(closeSubmenus);
        }
    }

    /* ------------------------------------------------------------------
       4. Email forms (Let's Connect, Careers)
       The site is static, so messages go through the visitor's email app:
       after validation a mailto: link opens with everything pre-filled.
       To send directly from the page instead, point the form's action at a
       form service or server script and remove this handler.

       Configured in the HTML, per form:
         data-mailto-form          enables this handler
         data-mailto="…"           recipient
         data-subject-prefix="…"   fixed start of the subject   (optional)
         data-subject-tag="id"     field shown as [value] first  (optional)
         data-subject-field="id"   field used as the subject     (optional)
         data-area-param           ?area=… preselects the area (see AREA_PRESETS)
       Each required control carries its own message in data-error="…".
       A file input can't travel in a mailto: link, so if one is chosen
       the visitor is asked to attach it in their email app.
       ------------------------------------------------------------------ */

    var emailForms = document.querySelectorAll('[data-mailto-form]');

    for (var f = 0; f < emailForms.length; f++) {
        setUpEmailForm(emailForms[f]);
    }

    function setUpEmailForm(form) {
        var statusEl = form.querySelector('[data-form-status]');
        var controls = form.querySelectorAll('.field__control');

        var field = function (id) {
            return id ? form.querySelector('#' + id) : null;
        };
        var valueOf = function (id) {
            var el = field(id);
            return el ? el.value.trim() : '';
        };
        var labelOf = function (el) {
            var label = form.querySelector('label[for="' + el.id + '"]');
            return label ? label.textContent.trim() : el.name;
        };

        // ?area=… preselects the area (and sometimes a subject):
        //   alliances  from "Request Our Partner Agreement" (Alliances)
        //   talent     from "Talk to Us" (Global Talent)
        //   business / data / technology   from the Solutions pages' "Let's Connect"
        var AREA_PRESETS = {
            alliances: { area: 'Alliances & Partnerships', subject: 'Partner agreement request' },
            talent: { area: 'Global Talent' },
            business: { area: 'Business Consulting' },
            data: { area: 'Data & Business Insight' },
            technology: { area: 'Technology & Delivery' }
        };
        if (form.hasAttribute('data-area-param')) {
            var params = new URLSearchParams(window.location.search);
            var preset = AREA_PRESETS[params.get('area')];
            var area = field('area');
            if (preset && area) {
                area.value = preset.area;
                var subjectInput = field('subject');
                if (preset.subject && subjectInput && !subjectInput.value) {
                    subjectInput.value = preset.subject;
                }
            }
        }

        var setError = function (el, message) {
            var errorEl = form.querySelector('[data-error-for="' + el.id + '"]');
            if (message) {
                el.setAttribute('aria-invalid', 'true');
                el.setAttribute('aria-describedby', el.id + '-error');
            } else {
                el.removeAttribute('aria-invalid');
                el.removeAttribute('aria-describedby');
            }
            if (errorEl) {
                errorEl.textContent = message || '';
            }
        };

        var validate = function (el) {
            var valid = el.checkValidity() && !(el.required && !el.value.trim());
            setError(el, valid ? '' : (el.getAttribute('data-error') || 'Please check this field.'));
            return valid;
        };

        // Re-check a field as soon as the visitor fixes it.
        var recheck = function (event) {
            if (event.target.getAttribute('aria-invalid') === 'true') {
                validate(event.target);
            }
        };
        form.addEventListener('input', recheck);
        form.addEventListener('change', recheck);

        form.addEventListener('submit', function (event) {
            event.preventDefault();

            var firstInvalid = null;
            for (var j = 0; j < controls.length; j++) {
                if (!validate(controls[j]) && !firstInvalid) {
                    firstInvalid = controls[j];
                }
            }
            if (firstInvalid) {
                statusEl.textContent = '';
                firstInvalid.focus();
                return;
            }

            // Subject: [tag] prefix: subject-field (each part optional)
            var tag = valueOf(form.getAttribute('data-subject-tag'));
            var main = valueOf(form.getAttribute('data-subject-field')) || tag;
            var prefix = form.getAttribute('data-subject-prefix') || '';
            var subject = (tag ? '[' + tag + '] ' : '') + (prefix && main ? prefix + ': ' + main : (prefix || main));

            // Body: "Label: value" for every filled field; long text goes last.
            var lines = [];
            var longText = '';
            var fileName = '';
            for (var k = 0; k < controls.length; k++) {
                var el = controls[k];
                if (el.type === 'file') {
                    fileName = el.files && el.files[0] ? el.files[0].name : '';
                } else if (el.tagName === 'TEXTAREA') {
                    longText = el.value.trim();
                } else if (el.value.trim()) {
                    lines.push(labelOf(el) + ': ' + el.value.trim());
                }
            }
            if (fileName) {
                lines.push(labelOf(form.querySelector('input[type="file"]')) + ': ' + fileName + ' (attached)');
            }
            if (longText) {
                lines.push('', longText);
            }

            var to = form.getAttribute('data-mailto');
            window.location.href = 'mailto:' + to +
                '?subject=' + encodeURIComponent(subject) +
                '&body=' + encodeURIComponent(lines.join('\n'));

            statusEl.textContent = fileName
                ? 'Your email app should open with your details filled in. Please attach ' + fileName + ' before sending.'
                : 'Your email app should open with your message ready to send. If it doesn\'t, email us at ' + to + '.';
        });
    }
    /* ------------------------------------------------------------------
       5. Legal pop-up (Privacy Policy | Disclaimer)
       Links with data-legal-open="privacy|disclaimer" open a <dialog>
       with both documents as tabs. The text lives once, in legal.html:
       it's fetched on first use (prefetched on hover / focus). If that
       fails, or JavaScript is off, the link simply opens legal.html.
       ------------------------------------------------------------------ */

    (function () {
        if (!document.querySelector('[data-legal-open]') ||
            document.querySelector('[data-legal-page]') ||        // already on legal.html
            typeof window.HTMLDialogElement !== 'function' || !window.fetch || !window.DOMParser) {
            return;
        }

        var LEGAL_URL = 'legal.html';
        var KEYS = ['privacy', 'disclaimer'];
        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var docsPromise = null;
        var dialog = null;
        var lastTrigger = null;

        function loadDocs() {
            if (!docsPromise) {
                docsPromise = fetch(LEGAL_URL, { credentials: 'same-origin' })
                    .then(function (res) {
                        if (!res.ok) {
                            throw new Error('HTTP ' + res.status);
                        }
                        return res.text();
                    })
                    .then(function (text) {
                        var parsed = new DOMParser().parseFromString(text, 'text/html');
                        var docs = {};
                        KEYS.forEach(function (key) {
                            docs[key] = parsed.querySelector('[data-legal-doc="' + key + '"]');
                        });
                        if (!docs.privacy || !docs.disclaimer) {
                            throw new Error('Legal documents not found');
                        }
                        return docs;
                    });
                docsPromise.catch(function () {
                    docsPromise = null;   // allow a retry
                });
            }
            return docsPromise;
        }

        function buildDialog(docs) {
            dialog = document.createElement('dialog');
            dialog.className = 'legal-modal';
            dialog.setAttribute('aria-labelledby', 'legal-modal-title');
            dialog.innerHTML =
                '<div class="legal-modal__head">' +
                    '<p class="legal-doc__org" data-legal-org></p>' +
                    '<h2 class="legal-doc__title" id="legal-modal-title" data-legal-title></h2>' +
                    '<p class="legal-doc__updated" data-legal-updated></p>' +
                    '<button class="icon-button legal-modal__close" type="button" aria-label="Close" data-legal-close>' +
                        '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
                    '</button>' +
                    '<div class="legal-modal__tabs" role="tablist" aria-label="Legal documents">' +
                        '<button class="legal-modal__tab" type="button" role="tab" id="legal-tab-privacy" aria-controls="legal-panel-privacy" data-legal-tab="privacy">Privacy Policy</button>' +
                        '<button class="legal-modal__tab" type="button" role="tab" id="legal-tab-disclaimer" aria-controls="legal-panel-disclaimer" data-legal-tab="disclaimer">Disclaimer</button>' +
                    '</div>' +
                '</div>' +
                '<div class="legal-modal__body" tabindex="0" data-legal-body></div>' +
                '<div class="legal-modal__foot">' +
                    '<button class="legal-modal__done" type="button" data-legal-close>Close</button>' +
                '</div>';

            var body = dialog.querySelector('[data-legal-body]');
            KEYS.forEach(function (key) {
                var panel = document.createElement('div');
                panel.id = 'legal-panel-' + key;
                panel.setAttribute('role', 'tabpanel');
                panel.setAttribute('aria-labelledby', 'legal-tab-' + key);
                panel.setAttribute('data-legal-panel', key);
                panel.hidden = true;
                panel.appendChild(document.importNode(docs[key], true));
                body.appendChild(panel);
            });

            // Close: buttons, a click on the backdrop; Escape is handled by <dialog>.
            dialog.addEventListener('click', function (event) {
                if (event.target === dialog || event.target.closest('[data-legal-close]')) {
                    dialog.close();
                    return;
                }
                var tab = event.target.closest('[data-legal-tab]');
                if (tab) {
                    selectDoc(tab.getAttribute('data-legal-tab'));
                    return;
                }
                // "In this document" links scroll inside the pop-up.
                var jump = event.target.closest('[data-legal-jump]');
                if (jump) {
                    var target = dialog.querySelector(jump.getAttribute('href'));
                    if (target) {
                        event.preventDefault();
                        target.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
                    }
                }
            });

            // Arrow keys move between the two tabs.
            dialog.querySelector('[role="tablist"]').addEventListener('keydown', function (event) {
                if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') {
                    event.preventDefault();
                    var current = KEYS.indexOf(dialog.getAttribute('data-current'));
                    var next = event.key === 'Home' ? 0 : event.key === 'End' ? KEYS.length - 1
                        : (current + (event.key === 'ArrowRight' ? 1 : -1) + KEYS.length) % KEYS.length;
                    selectDoc(KEYS[next]);
                    dialog.querySelector('[data-legal-tab="' + KEYS[next] + '"]').focus();
                }
            });

            dialog.addEventListener('close', function () {
                root.classList.remove('has-legal-modal');
                if (lastTrigger && document.contains(lastTrigger)) {
                    lastTrigger.focus();
                }
            });

            document.body.appendChild(dialog);
        }

        function selectDoc(key) {
            dialog.setAttribute('data-current', key);
            KEYS.forEach(function (k) {
                var on = k === key;
                var tab = dialog.querySelector('[data-legal-tab="' + k + '"]');
                tab.setAttribute('aria-selected', on ? 'true' : 'false');
                tab.tabIndex = on ? 0 : -1;
                dialog.querySelector('[data-legal-panel="' + k + '"]').hidden = !on;
            });
            // The document's title block moves into the pop-up header.
            var doc = dialog.querySelector('[data-legal-panel="' + key + '"] [data-legal-doc]');
            ['org', 'title', 'updated'].forEach(function (part) {
                var src = doc.querySelector('.legal-doc__' + part);
                dialog.querySelector('[data-legal-' + part + ']').textContent = src ? src.textContent : '';
            });
            dialog.querySelector('[data-legal-body]').scrollTop = 0;
        }

        function openLegal(key, trigger) {
            lastTrigger = trigger;
            root.classList.add('is-loading-legal');
            loadDocs().then(function (docs) {
                root.classList.remove('is-loading-legal');
                if (!dialog) {
                    buildDialog(docs);
                }
                selectDoc(key);
                root.classList.add('has-legal-modal');
                dialog.showModal();
                dialog.querySelector('[data-legal-tab="' + key + '"]').focus();
            }).catch(function () {
                root.classList.remove('is-loading-legal');
                window.location.href = trigger.href;   // fall back to the page
            });
        }

        document.addEventListener('click', function (event) {
            var link = event.target.closest('[data-legal-open]');
            if (!link || event.defaultPrevented || event.button !== 0 ||
                event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                return;   // let new-tab / new-window clicks through
            }
            event.preventDefault();
            var key = link.getAttribute('data-legal-open');
            if (dialog && dialog.open) {
                selectDoc(key);   // e.g. the Privacy Policy link inside the Disclaimer
                dialog.querySelector('[data-legal-tab="' + key + '"]').focus();
                return;
            }
            openLegal(key, link);
        });

        // Prefetch, so the pop-up opens instantly.
        var prefetch = function (event) {
            if (event.target.closest && event.target.closest('[data-legal-open]')) {
                loadDocs().catch(function () {});
            }
        };
        document.addEventListener('pointerover', prefetch);
        document.addEventListener('focusin', prefetch);
    })();
})();
