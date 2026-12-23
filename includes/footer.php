<?php
/**
 * Site footer and closing document markup.
 */

defined('AQYRA') || exit;
?>
    <footer class="site-footer">
        <div class="container site-footer__inner">
            <div class="divider" aria-hidden="true"><span class="divider__dot"></span></div>

            <a class="site-footer__brand" href="./" aria-label="<?= e($site['full_name']) ?>, home">
                <img class="brand__logo brand__logo--light"
                     src="<?= asset('assets/images/logos/aqyra-logo-light-theme.png') ?>"
                     width="960" height="176" alt="<?= e($site['full_name']) ?>" loading="lazy">
                <img class="brand__logo brand__logo--dark"
                     src="<?= asset('assets/images/logos/aqyra-logo-dark-theme.png') ?>"
                     width="960" height="176" alt="<?= e($site['full_name']) ?>" loading="lazy">
            </a>

            <p class="site-footer__copy">&copy; <?= date('Y') ?> <?= e($site['name']) ?></p>
        </div>
    </footer>

    <script src="<?= asset('assets/js/main.js') ?>" defer></script>
</body>
</html>
