<?php
/**
 * Document head and site header.
 * Expects $site, $navItems and (optionally) $page from the including page.
 */

defined('AQYRA') || exit;

$pageTitle       = $page['title'] ?? $site['full_name'];
$pageDescription = $page['description'] ?? '';
?>
<!DOCTYPE html>
<html lang="<?= e($site['lang']) ?>" class="no-js" data-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= e($pageTitle) ?></title>
<?php if ($pageDescription !== ''): ?>
    <meta name="description" content="<?= e($pageDescription) ?>">
<?php endif; ?>
<?php if ($site['is_testing']): ?>
    <meta name="robots" content="noindex, nofollow">
<?php endif; ?>
    <meta name="theme-color" content="#f3f4f6">

    <!-- Apply the saved (or system) theme before first paint to avoid a flash. -->
    <script>
        (function () {
            var root = document.documentElement, theme = null;
            try { theme = localStorage.getItem('aqyra-theme'); } catch (e) {}
            if (theme !== 'light' && theme !== 'dark') {
                theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            }
            root.setAttribute('data-theme', theme);
            root.classList.remove('no-js');
            root.classList.add('js');
        })();
    </script>

    <link rel="preload" href="<?= asset('assets/fonts/inter-var-latin.woff2') ?>" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="<?= asset('assets/fonts/source-serif-4-var-latin.woff2') ?>" as="font" type="font/woff2" crossorigin>

    <link rel="stylesheet" href="<?= asset('assets/css/themes.css') ?>">
    <link rel="stylesheet" href="<?= asset('assets/css/base.css') ?>">
    <link rel="stylesheet" href="<?= asset('assets/css/layout.css') ?>">
    <link rel="stylesheet" href="<?= asset('assets/css/home.css') ?>">
    <link rel="stylesheet" href="<?= asset('assets/css/responsive.css') ?>">
</head>
<body>
    <a class="skip-link" href="#main">Skip to main content</a>

    <header class="site-header" data-header>
        <div class="container site-header__inner">
            <a class="brand" href="./" aria-label="<?= e($site['full_name']) ?>, home">
                <img class="brand__logo brand__logo--light"
                     src="<?= asset('assets/images/logos/aqyra-logo-light-theme.png') ?>"
                     width="960" height="176" alt="<?= e($site['full_name']) ?>">
                <img class="brand__logo brand__logo--dark"
                     src="<?= asset('assets/images/logos/aqyra-logo-dark-theme.png') ?>"
                     width="960" height="176" alt="<?= e($site['full_name']) ?>">
            </a>

            <div class="site-header__actions">
                <nav class="site-nav" id="site-nav" aria-label="Primary">
                    <ul class="site-nav__list" role="list">
<?php foreach ($navItems as $item): ?>
                        <li><a class="site-nav__link" href="<?= e($item['url']) ?>"><?= e($item['label']) ?></a></li>
<?php endforeach; ?>
                    </ul>
                    <a class="btn btn--primary btn--sm site-nav__cta" href="<?= e($site['connect_url']) ?>">Let's Connect</a>
                </nav>

                <button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme">
                    <?= icon('moon', 'icon theme-toggle__moon') ?>
                    <?= icon('sun', 'icon theme-toggle__sun') ?>
                </button>

                <button class="icon-button menu-toggle" type="button" data-menu-toggle
                        aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
                    <?= icon('menu', 'icon menu-toggle__open') ?>
                    <?= icon('close', 'icon menu-toggle__close') ?>
                </button>
            </div>
        </div>
    </header>
