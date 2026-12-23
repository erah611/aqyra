<?php
/**
 * Homepage, Section 2: How AQYRA Works
 */

defined('AQYRA') || exit;

$steps = [
    [
        'number' => '01',
        'title'  => 'Understand Before We Recommend',
        'text'   => "We listen to what matters, understand how the business operates, and respect what's already in place.",
    ],
    [
        'number' => '02',
        'title'  => 'Explore What Works Best',
        'text'   => 'We bring together the right perspectives, explore practical options, and identify the best way forward together.',
    ],
    [
        'number' => '03',
        'title'  => 'Deliver with Accountability',
        'text'   => 'We turn decisions into action and take responsibility for what we deliver.',
    ],
];
?>
        <section class="how" id="how-aqyra-works" aria-labelledby="how-title">
            <div class="container">
                <header class="section-header">
                    <h2 class="eyebrow eyebrow--lined" id="how-title">How AQYRA Works</h2>
                    <p class="section-header__statement">Every engagement begins with a conversation, not a predetermined solution.</p>
                </header>

                <ol class="steps" role="list">
<?php foreach ($steps as $step): ?>
                    <li class="step">
                        <span class="step__number" aria-hidden="true"><?= e($step['number']) ?></span>
                        <div class="step__body">
                            <h3 class="step__title"><?= e($step['title']) ?></h3>
                            <p class="step__text"><?= e($step['text']) ?></p>
                        </div>
                    </li>
<?php endforeach; ?>
                </ol>
            </div>
        </section>
