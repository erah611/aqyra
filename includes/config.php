<?php
/**
 * Site-wide configuration and helpers.
 *
 * All paths are relative to the site root so the site works on cPanel
 * whether it lives in public_html/ or in a sub-folder.
 */

defined('AQYRA') || exit;

// Production-safe error handling: log errors, never print them to visitors.
ini_set('display_errors', '0');
ini_set('log_errors', '1');

define('SITE_ROOT', dirname(__DIR__));

$site = [
    'name'        => 'AQYRA',
    'full_name'   => 'AQYRA Consulting',
    'lang'        => 'en',

    // Placeholder link targets: update these when the pages exist.
    'connect_url' => '#',
];

/*
 * Environment: the site counts as a "testing" copy when it is served from a
 * folder named "testing" (e.g. aqyra.com/testing/). A testing copy asks search
 * engines not to index it (header + meta tag). Served from the domain root, it
 * is treated as production automatically: no code change is needed to go live.
 */
$site['is_testing'] = (bool) preg_match('#/testing(/|$)#i', dirname($_SERVER['SCRIPT_NAME'] ?? ''));

if ($site['is_testing'] && !headers_sent()) {
    header('X-Robots-Tag: noindex, nofollow', true);
}

// Primary navigation, taken from the homepage design reference.
$navItems = [
    ['label' => 'About Us',      'url' => '#'],
    ['label' => 'Solutions',     'url' => '#'],
    ['label' => 'Global Talent', 'url' => '#'],
    ['label' => 'Alliances',     'url' => '#'],
    ['label' => 'Careers',       'url' => '#'],
];

/**
 * Escape a value for safe HTML output.
 */
function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

/**
 * Return a relative asset URL with a cache-busting version string
 * based on the file's modification time.
 */
function asset(string $path): string
{
    $path = ltrim($path, '/');
    $file = SITE_ROOT . '/' . $path;
    $url  = is_file($file) ? $path . '?v=' . filemtime($file) : $path;

    return e($url);
}

require __DIR__ . '/icons.php';
