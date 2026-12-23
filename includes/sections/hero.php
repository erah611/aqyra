<?php
/**
 * Homepage, Section 1: Hero
 */

defined('AQYRA') || exit;

$heroCards = [
    [
        'number' => '01',
        'icon'   => 'compass',
        'title'  => 'Finding the Right Direction',
        'text'   => "We know where we want to go. We're just not sure how to get there.",
    ],
    [
        'number' => '02',
        'icon'   => 'trend',
        'title'  => 'Making More of What You Have',
        'text'   => 'We want better results without starting all over again.',
    ],
    [
        'number' => '03',
        'icon'   => 'target',
        'title'  => 'Turning Vision into Reality',
        'text'   => 'We see the opportunity. We need help making it happen.',
    ],
];
?>
        <section class="hero" aria-labelledby="hero-title">
            <div class="container hero__inner">
                <div class="hero__content">
                    <h1 class="hero__title" id="hero-title">
                        <span class="hero__title-line">Your business comes first.</span>
                        <span class="hero__title-line">Everything <span class="text-accent">else follows.</span></span>
                    </h1>

                    <p class="hero__lead">Every business can benefit from a fresh perspective. We bring clarity to complexity, direction to decisions, and accountability to execution.</p>

                    <div class="hero__actions">
                        <a class="btn btn--primary btn--lg" href="<?= e($site['connect_url']) ?>">Let's Connect</a>
                    </div>
                </div>

                <div class="hero__panel">
                    <h2 class="hero__panel-title eyebrow">Let's talk about what matters.</h2>

                    <ul class="hero-cards" role="list">
<?php foreach ($heroCards as $card): ?>
                        <li class="hero-card">
                            <a class="hero-card__link" href="<?= e($site['connect_url']) ?>">
                                <span class="hero-card__number" aria-hidden="true"><?= e($card['number']) ?></span>
                                <h3 class="hero-card__title">
                                    <?= icon($card['icon'], 'icon hero-card__icon') ?>
                                    <span><?= e($card['title']) ?></span>
                                    <?= icon('arrow', 'icon hero-card__arrow') ?>
                                </h3>
                                <p class="hero-card__text"><?= e($card['text']) ?></p>
                            </a>
                        </li>
<?php endforeach; ?>
                    </ul>
                </div>
            </div>
        </section>
