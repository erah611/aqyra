/**
 * AQYRA: site scripts
 *  1. Theme toggle (light / dark), persisted in localStorage; dark is
 *     the default until the visitor picks a theme. Switching plays a
 *     "pulse + circular reveal": the button pulses, then the new theme
 *     grows as a circle from the button until it covers the screen.
 *  1b. Sticky header: turns translucent once the page is scrolled.
 *  2. Mobile navigation menu, and the Solutions menu (hover / click).
 *  2c. Footer Solutions panel: opens upwards (hover / tap / keyboard).
 *  4. Email forms (Let's Connect, Careers): validation, then the visitor's
 *     email app opens with the message pre-filled (static site: no
 *     server-side sending).
 *  4b. Phone country code picker (searchable), Let's Connect form.
 *  5. Legal pop-up: Privacy Policy | Disclaimer tabs, loaded from legal.html.
 */
(function () {
    'use strict';

    var root = document.documentElement;

    /* ------------------------------------------------------------------
       1. Theme
       ------------------------------------------------------------------ */

    var STORAGE_KEY = 'aqyra-theme';
    var THEME_COLORS = { light: '#f3f4f6', dark: '#0d0e11' };
    var toggle = document.querySelector('[data-theme-toggle]');
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    var reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var transitionTimer;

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

    /* ------------------------------------------------------------------
       1b. Sticky header: translucent background once scrolled
       ------------------------------------------------------------------ */

    var stickyHeader = document.querySelector('[data-header]');

    if (stickyHeader) {
        var scrollTicking = false;

        var updateHeader = function () {
            scrollTicking = false;
            stickyHeader.classList.toggle('is-scrolled', (window.pageYOffset || document.documentElement.scrollTop) > 8);
        };

        window.addEventListener('scroll', function () {
            if (!scrollTicking) {
                scrollTicking = true;
                window.requestAnimationFrame(updateHeader);
            }
        }, { passive: true });

        updateHeader();   // e.g. reloaded part-way down the page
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
       2c. Footer Solutions panel (opens upwards from "Solutions")
       With a mouse: opens on hover, closes shortly after the pointer
       leaves. Everywhere: the button toggles it (tap, Enter / Space).
       Escape, a tap outside or tabbing away closes it. On narrow screens
       --shift nudges the panel back inside the window (the caret stays
       on "Solutions").
       ------------------------------------------------------------------ */

    Array.prototype.forEach.call(document.querySelectorAll('[data-footer-menu]'), function (item) {
        var toggle = item.querySelector('.footer-menu__toggle');
        var panel = item.querySelector('.footer-menu__panel');
        if (!toggle || !panel) {
            return;
        }
        var closeTimer = null;
        var EDGE = 12;   // minimum gap to the window edge, px

        // Untransformed geometry (the panel is scaled while it animates in)
        var fitPanel = function () {
            var box = item.getBoundingClientRect();
            var width = panel.offsetWidth;
            var vw = document.documentElement.clientWidth;
            var left = box.left + box.width / 2 - width / 2;
            var shift = 0;
            if (left < EDGE) {
                shift = EDGE - left;
            } else if (left + width > vw - EDGE) {
                shift = vw - EDGE - (left + width);
            }
            panel.style.setProperty('--shift', Math.round(shift) + 'px');
        };
        fitPanel();
        var isOpen = function () {
            return item.classList.contains('is-open');
        };
        var setOpen = function (open) {
            window.clearTimeout(closeTimer);
            if (open) {
                fitPanel();
            }
            item.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        };
        var canHover = function () {
            return hoverQuery && hoverQuery.matches;
        };

        toggle.addEventListener('click', function (event) {
            // A mouse click keeps the hover-opened panel open; keyboard and touch toggle it.
            if (canHover() && event.detail > 0) {
                setOpen(true);
                return;
            }
            setOpen(!isOpen());
        });
        item.addEventListener('mouseenter', function () {
            if (canHover()) {
                setOpen(true);
            }
        });
        item.addEventListener('mouseleave', function () {
            if (canHover()) {
                closeTimer = window.setTimeout(function () {
                    setOpen(false);
                }, 200);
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
        window.addEventListener('resize', fitPanel);
    });

    /* ------------------------------------------------------------------
       4. Forms (Let's Connect, Careers)
       Each form posts to send-form.php, which emails it through the
       site's own mail server (recipients are set there; see README → Forms).
       Here the fields are checked first, then the form is sent in the
       background and the answer shown under the button, without leaving
       the page. Without JavaScript the form posts normally and
       send-form.php answers with a small thank-you page.

       Configured in the HTML, per form:
         data-email-form           enables this handler
         data-area-param           ?area=… preselects the area (see AREA_PRESETS)
       Each required control carries its own message in data-error="…".
       A file input may set data-max-bytes="…" (checked before sending).
       ------------------------------------------------------------------ */

    var emailForms = document.querySelectorAll('[data-email-form]');

    for (var f = 0; f < emailForms.length; f++) {
        setUpEmailForm(emailForms[f]);
    }

    function setUpEmailForm(form) {
        var statusEl = form.querySelector('[data-form-status]');
        var controls = form.querySelectorAll('.field__control');

        var field = function (id) {
            return id ? form.querySelector('#' + id) : null;
        };
        var submitButton = form.querySelector('[type="submit"]');
        var FALLBACK_ERROR = 'Sorry, your message couldn\'t be sent. Please try again, or email us at hello@aqyra.com.';

        var showStatus = function (message, isError) {
            statusEl.textContent = message;
            statusEl.classList.toggle('is-error', !!isError);
        };

        // ?area=… preselects the area (and sometimes a subject):
        //   alliances  from "Request Our Partner Agreement" (Alliances)
        //   talent     from "Let's Talk" (Global Talent)
        //   business / data / technology / focus   from the Solutions pages' CTA buttons
        // The area names match the page names (and the <option> values).
        var AREA_PRESETS = {
            alliances: { area: 'Request Partner Agreement', subject: 'Partner agreement request' },
            talent: { area: 'Global Talent' },
            business: { area: 'Business Consulting' },
            data: { area: 'Data & Clear Insight' },
            technology: { area: 'Technology & Delivery' },
            focus: { area: 'Our Focus Areas' }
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
            var maxBytes = parseInt(el.getAttribute('data-max-bytes'), 10);
            if (valid && el.type === 'file' && el.files && el.files[0]) {
                var accepted = (el.getAttribute('accept') || '').split(',');
                var ext = '.' + el.files[0].name.split('.').pop().toLowerCase();
                valid = (!maxBytes || el.files[0].size <= maxBytes) &&
                    (accepted[0] === '' || accepted.indexOf(ext) !== -1);
            }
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
                showStatus('');
                firstInvalid.focus();
                return;
            }

            var data = new FormData(form);
            // Phone: send the chosen country's dialling code too ("+91")
            var phone = form.querySelector('[data-dial-from]');
            var dialSelect = phone && field(phone.getAttribute('data-dial-from'));
            var dialOption = dialSelect && dialSelect.options[dialSelect.selectedIndex];
            if (dialOption && dialOption.getAttribute('data-dial')) {
                data.append('phone_dial', dialOption.getAttribute('data-dial'));
            }

            submitButton.disabled = true;
            form.setAttribute('aria-busy', 'true');
            showStatus('Sending\u2026');

            fetch(form.getAttribute('action'), {
                method: 'POST',
                body: data,
                headers: { 'Accept': 'application/json' }
            })
                .then(function (res) {
                    return res.json().catch(function () {
                        return { ok: false };
                    });
                })
                .then(function (result) {
                    if (result.ok) {
                        var country = dialSelect ? dialSelect.value : '';
                        form.reset();
                        if (dialSelect) {
                            dialSelect.value = country; // keep the visitor's country code
                            dialSelect.dispatchEvent(new Event('change'));
                        }
                        showStatus(result.message || 'Thank you. Your message has been sent.');
                    } else {
                        showStatus(result.message || FALLBACK_ERROR, true);
                    }
                })
                .catch(function () {
                    showStatus(FALLBACK_ERROR, true);
                })
                .then(function () {
                    submitButton.disabled = false;
                    form.removeAttribute('aria-busy');
                });
        });
    }

    /* ------------------------------------------------------------------
       4b. Phone country code: searchable list
       Markup: [data-phone-field] wrapping a native <select data-phone-country>
       (one <option value="ISO" data-dial="+code"> per country) and the
       number input. Without JavaScript the native select is used as is.
       Here it is hidden (but kept in sync, so the email uses it) and
       replaced by a button + panel with a search box:
         - type a country name, an ISO code ("de") or a dialling code
           ("+49" or "49") to filter
         - arrow keys move, Enter picks, Escape closes; click / tap works too
       The first visit guesses the country from the browser language
       (e.g. "en-IN" → India), otherwise the HTML default (United States).
       ------------------------------------------------------------------ */

    var phoneFields = document.querySelectorAll('[data-phone-field]');

    for (var pf = 0; pf < phoneFields.length; pf++) {
        setUpPhoneField(phoneFields[pf], pf);
    }

    function setUpPhoneField(wrap, n) {
        var select = wrap.querySelector('[data-phone-country]');
        if (!select) {
            return;
        }

        var fold = function (text) {
            return text.normalize ? text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() : text.toLowerCase();
        };

        var countries = [];
        for (var c = 0; c < select.options.length; c++) {
            var opt = select.options[c];
            var name = opt.textContent.replace(/\s*\([^)]*\)\s*$/, '');
            countries.push({
                index: c,
                iso: opt.value,
                dial: opt.getAttribute('data-dial'),
                name: name,
                words: fold(name).split(/[^a-z0-9]+/)
            });
        }

        // First visit: guess the country from the browser language region.
        var defaultOption = select.querySelector('option[selected]');
        if (defaultOption && select.selectedIndex === defaultOption.index) {
            var langs = navigator.languages || [navigator.language || ''];
            for (var l = 0; l < langs.length; l++) {
                var region = /[-_]([A-Za-z]{2})$/.exec(langs[l] || '');
                if (region && select.querySelector('option[value="' + region[1].toUpperCase() + '"]')) {
                    select.value = region[1].toUpperCase();
                    break;
                }
            }
        }

        var id = 'country-picker-' + n;
        var picker = document.createElement('div');
        picker.className = 'country-picker';
        picker.innerHTML =
            '<button class="country-picker__button" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="' + id + '-panel">' +
                '<span class="country-picker__iso"></span><span class="country-picker__dial"></span>' +
            '</button>' +
            '<div class="country-picker__panel" id="' + id + '-panel" hidden>' +
                '<input class="country-picker__search" type="text" role="combobox" aria-autocomplete="list" aria-expanded="true"' +
                    ' aria-controls="' + id + '-list" aria-label="Search country or code" placeholder="Search country or code"' +
                    ' autocomplete="off" autocapitalize="off" spellcheck="false">' +
                '<ul class="country-picker__list" id="' + id + '-list" role="listbox" aria-label="Country codes"></ul>' +
                '<p class="country-picker__empty" hidden>No matching country or code</p>' +
            '</div>';

        var button = picker.querySelector('.country-picker__button');
        var panel = picker.querySelector('.country-picker__panel');
        var search = picker.querySelector('.country-picker__search');
        var list = picker.querySelector('.country-picker__list');
        var empty = picker.querySelector('.country-picker__empty');

        var items = [];
        var fragment = document.createDocumentFragment();
        countries.forEach(function (country) {
            var li = document.createElement('li');
            li.className = 'country-picker__option';
            li.id = id + '-' + country.iso;
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', 'false');
            li.innerHTML = '<span class="country-picker__name"></span><span class="country-picker__code"></span>';
            li.firstChild.textContent = country.name;
            li.lastChild.textContent = country.dial;
            li.country = country;
            items.push(li);
            fragment.appendChild(li);
        });
        list.appendChild(fragment);

        // Swap the native select for the picker (the select stays, hidden).
        var nativeWrap = select.closest('.phone-field__select') || select;
        nativeWrap.hidden = true;
        wrap.insertBefore(picker, nativeWrap);
        wrap.classList.add('is-enhanced');

        var visible = items.slice();
        var active = -1;

        var current = function () {
            return countries[select.selectedIndex];
        };

        var showCurrent = function () {
            var country = current();
            button.querySelector('.country-picker__iso').textContent = country.iso;
            button.querySelector('.country-picker__dial').textContent = country.dial;
            button.setAttribute('aria-label', 'Country code: ' + country.name + ' ' + country.dial);
            items.forEach(function (li) {
                li.setAttribute('aria-selected', li.country === country ? 'true' : 'false');
            });
        };

        var setActive = function (i) {
            if (active > -1 && visible[active]) {
                visible[active].classList.remove('is-active');
            }
            active = visible.length ? Math.max(0, Math.min(i, visible.length - 1)) : -1;
            if (active > -1) {
                visible[active].classList.add('is-active');
                visible[active].scrollIntoView({ block: 'nearest' });
                search.setAttribute('aria-activedescendant', visible[active].id);
            } else {
                search.removeAttribute('aria-activedescendant');
            }
        };

        // Match, best first: the ISO code ("de"), names starting with the
        // query ("ind" → India), then any word of the name ("kingdom").
        // Digits ("+49" or "49") match dialling codes that start with them.
        var rank = function (country, q, digits, isCode) {
            if (q === '') {
                return 1;
            }
            if (isCode) {
                return country.dial.slice(1).indexOf(digits) === 0 ? 1 : 0;
            }
            if (country.iso.toLowerCase() === q) {
                return 1;
            }
            if (fold(country.name).indexOf(q) === 0) {
                return 2;
            }
            return country.words.some(function (w) { return w.indexOf(q) === 0; }) ? 3 : 0;
        };

        var filter = function (query) {
            var q = fold(query.trim());
            var digits = q.replace(/[^0-9]/g, '');
            var isCode = q !== '' && /^\+?[0-9\s]+$/.test(q);
            var groups = [[], [], [], []];
            items.forEach(function (li) {
                var r = rank(li.country, q, digits, isCode);
                li.hidden = r === 0;
                li.classList.remove('is-active');
                groups[r].push(li);
            });
            visible = groups[1].concat(groups[2], groups[3]);
            // Re-order the list to match (alphabetical within each group).
            var ordered = document.createDocumentFragment();
            visible.concat(groups[0]).forEach(function (li) { ordered.appendChild(li); });
            list.appendChild(ordered);
            list.scrollTop = 0;
            empty.hidden = visible.length > 0;
            active = -1;
            setActive(0);
        };

        var open = function () {
            panel.hidden = false;
            picker.classList.add('is-open');
            button.setAttribute('aria-expanded', 'true');
            search.value = '';
            filter('');
            setActive(visible.indexOf(items[select.selectedIndex]));
            search.focus();
        };

        var close = function (returnFocus) {
            if (panel.hidden) {
                return;
            }
            panel.hidden = true;
            picker.classList.remove('is-open');
            button.setAttribute('aria-expanded', 'false');
            if (returnFocus) {
                button.focus();
            }
        };

        var choose = function (li) {
            if (!li) {
                return;
            }
            select.selectedIndex = li.country.index;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            showCurrent();
            close(true);
        };

        button.addEventListener('click', function () {
            if (panel.hidden) {
                open();
            } else {
                close(true);
            }
        });

        button.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                open();
            }
        });

        search.addEventListener('input', function () {
            filter(search.value);
        });

        search.addEventListener('keydown', function (event) {
            switch (event.key) {
                case 'ArrowDown':
                    event.preventDefault();
                    setActive(active + 1);
                    break;
                case 'ArrowUp':
                    event.preventDefault();
                    setActive(active - 1);
                    break;
                case 'PageDown':
                    event.preventDefault();
                    setActive(active + 8);
                    break;
                case 'PageUp':
                    event.preventDefault();
                    setActive(active - 8);
                    break;
                case 'Enter':
                    event.preventDefault();   // don't submit the form
                    choose(visible[active]);
                    break;
                case 'Escape':
                    event.preventDefault();
                    event.stopPropagation();
                    close(true);
                    break;
                case 'Tab':
                    close(false);
                    break;
            }
        });

        // Keep focus in the search box while clicking an option.
        list.addEventListener('mousedown', function (event) {
            event.preventDefault();
        });
        list.addEventListener('click', function (event) {
            choose(event.target.closest('.country-picker__option'));
        });
        list.addEventListener('mousemove', function (event) {
            var li = event.target.closest('.country-picker__option');
            if (li && visible.indexOf(li) !== active) {
                var keep = list.scrollTop;
                setActive(visible.indexOf(li));
                list.scrollTop = keep;   // hovering shouldn't scroll the list
            }
        });

        document.addEventListener('pointerdown', function (event) {
            if (!picker.contains(event.target)) {
                close(false);
            }
        });
        picker.addEventListener('focusout', function (event) {
            if (event.relatedTarget && !picker.contains(event.relatedTarget)) {
                close(false);
            }
        });

        // Form reset / back-navigation restores keep the button in step.
        select.addEventListener('change', showCurrent);
        showCurrent();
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

        var LEGAL_URL = 'legal'; // clean URL: .htaccess serves legal.html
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
