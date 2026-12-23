<?php
/**
 * AQYRA: Homepage
 */

define('AQYRA', true);

require __DIR__ . '/includes/config.php';

$page = [
    'title'       => 'AQYRA Consulting | Your business comes first. Everything else follows.',
    'description' => 'Every business can benefit from a fresh perspective. We bring clarity to complexity, direction to decisions, and accountability to execution.',
];

require __DIR__ . '/includes/header.php';
?>

    <main id="main">
<?php
require __DIR__ . '/includes/sections/hero.php';
require __DIR__ . '/includes/sections/how-it-works.php';
?>
    </main>

<?php require __DIR__ . '/includes/footer.php'; ?>
