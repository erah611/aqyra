<?php
/**
 * AQYRA: form mailer for the Let's Connect and Careers forms.
 *
 * Sends each submission through the hosting account's own mail server
 * (PHP mail(), i.e. cPanel's Exim), with the Careers résumé attached.
 *
 * Recipients
 *   - FORM_RECIPIENTS below (always used)
 *   - plus any extra addresses in RECIPIENTS_FILE: a plain text file, one
 *     address per line, kept OUTSIDE the web folder (e.g. /home/<user>/
 *     aqyra-form-recipients.txt). It survives deploys and keeps personal
 *     addresses out of the public repository. See README → Forms.
 *
 * Replies: Reply-To is the visitor's address, so "Reply" answers them.
 *
 * Answers JSON when the page asks for it (main.js, section 4); otherwise
 * (no JavaScript) a small HTML page with a link back.
 */

declare(strict_types=1);

const FORM_RECIPIENTS = ['hello@aqyra.com'];
const MAIL_FROM       = 'hello@aqyra.com';   // must be an address on aqyra.com
const MAIL_FROM_NAME  = 'AQYRA Website';
const RECIPIENTS_FILE = 'aqyra-form-recipients.txt'; // in the folder above the web root
const MAX_FILE_BYTES  = 5 * 1024 * 1024;
const FILE_TYPES      = ['pdf', 'doc', 'docx', 'rtf', 'txt'];
const RATE_LIMIT      = 5;    // submissions per visitor (IP) ...
const RATE_WINDOW     = 600;  // ... per 10 minutes
const CONTACT_ADDRESS = 'hello@aqyra.com';    // shown to visitors in error messages

/* Fields per form: name => [label, required, max length] (in email order) */
const FORMS = [
    'contact' => [
        'title'  => "Let's Connect",
        'fields' => [
            'first_name' => ['First name', true, 100],
            'last_name'  => ['Last name', true, 100],
            'email'      => ['Email', true, 254],
            'phone'      => ['Phone number', false, 40],
            'area'       => ['How can we help?', true, 100],
            'subject'    => ['Subject', false, 200],
            'message'    => ['Message', true, 5000],
        ],
        'success' => "Thank you. Your message has been sent, and we'll be in touch soon.",
    ],
    'careers' => [
        'title'  => 'Careers',
        'fields' => [
            'first_name'         => ['First name', true, 100],
            'last_name'          => ['Last name', true, 100],
            'email'              => ['Email', true, 254],
            'phone'              => ['Phone number', false, 40],
            'primary_skill'      => ['Primary skill', true, 200],
            'preferred_location' => ['Preferred location', false, 200],
        ],
        'success' => 'Thank you. Your profile has been sent, and we will contact you if there is a suitable opportunity.',
    ],
];

/* ---------------------------------------------------------------------- */

function wants_json(): bool
{
    return stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
}

function respond(int $status, bool $ok, string $message): void
{
    http_response_code($status);
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');

    if (wants_json()) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message]);
        exit;
    }

    $back = './';
    $ref  = parse_url($_SERVER['HTTP_REFERER'] ?? '');
    if (!empty($ref['path']) && ($ref['host'] ?? '') === ($_SERVER['HTTP_HOST'] ?? '')
        && preg_match('#/([a-z0-9-]+)(?:\.html)?$#', $ref['path'], $m)) {
        $back = $m[1]; // clean page URL, e.g. "careers"
    }
    $msg = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');
    header('Content-Type: text/html; charset=utf-8');
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<title>' . ($ok ? 'Thank you' : 'Not sent') . ' | AQYRA</title>'
        . '<style>body{font:1.0625rem/1.6 system-ui,sans-serif;background:#0d0e12;color:#e9eaee;'
        . 'display:grid;place-items:center;min-height:100vh;margin:0;padding:1.5rem;text-align:center}'
        . 'a{color:#ff5c72}</style></head><body><main><p>' . $msg . '</p>'
        . '<p><a href="' . $back . '">Back to the site</a></p></main></body></html>';
    exit;
}

function clean(string $value, int $max): string
{
    $value = str_replace("\0", '', trim($value));
    $value = preg_replace('/\r\n?/', "\n", $value);
    return mb_substr($value, 0, $max, 'UTF-8');
}

function one_line(string $value): string
{
    return trim(preg_replace('/\s+/', ' ', $value));
}

function encode_header(string $text): string
{
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

function recipients(): array
{
    $list = FORM_RECIPIENTS;
    $file = dirname(__DIR__) . DIRECTORY_SEPARATOR . RECIPIENTS_FILE;
    if (is_readable($file)) {
        foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
            $line = trim($line);
            if ($line !== '' && $line[0] !== '#' && filter_var($line, FILTER_VALIDATE_EMAIL)) {
                $list[] = $line;
            }
        }
    }
    return array_values(array_unique(array_map('strtolower', $list)));
}

function rate_limited(): bool
{
    $ip   = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $file = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'aqyra-form-' . hash('sha256', $ip);
    $now  = time();
    $hits = [];
    if (is_readable($file)) {
        $hits = array_filter(
            array_map('intval', explode(',', (string) file_get_contents($file))),
            static fn (int $t): bool => $t > $now - RATE_WINDOW
        );
    }
    if (count($hits) >= RATE_LIMIT) {
        return true;
    }
    $hits[] = $now;
    @file_put_contents($file, implode(',', $hits), LOCK_EX);
    return false;
}

/* ---------------------------------------------------------------------- */

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false, 'Please use the form on the website.');
}

// A file larger than post_max_size empties $_POST entirely.
if (empty($_POST) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    respond(413, false, 'The attached file is too large. Please choose a file under 5 MB.');
}

$type = (string) ($_POST['form'] ?? '');
if (!isset(FORMS[$type])) {
    respond(400, false, 'Please use the form on the website.');
}
$form = FORMS[$type];

// Spam trap: a hidden field people never see or fill in.
if (trim((string) ($_POST['website'] ?? '')) !== '') {
    respond(200, true, $form['success']);
}

$values = [];
foreach ($form['fields'] as $name => [$label, $required, $max]) {
    $values[$name] = clean((string) ($_POST[$name] ?? ''), $max);
    if ($name !== 'message') {
        $values[$name] = one_line($values[$name]);
    }
    if ($required && $values[$name] === '') {
        respond(422, false, 'Please fill in ' . $label . '.');
    }
}
if (!filter_var($values['email'], FILTER_VALIDATE_EMAIL)) {
    respond(422, false, 'Please enter a valid email address.');
}

// Phone: put the country dialling code first ("+91 98765 43210").
// main.js sends phone_dial; without JavaScript only the ISO code is known.
if ($values['phone'] !== '') {
    $dial = one_line(clean((string) ($_POST['phone_dial'] ?? ''), 8));
    if (!preg_match('/^\+\d{1,4}(-\d{1,4})?$/', $dial)) {
        $iso  = strtoupper(one_line(clean((string) ($_POST['phone_country'] ?? ''), 2)));
        $dial = preg_match('/^[A-Z]{2}$/', $iso) ? '(' . $iso . ')' : '';
    }
    $values['phone'] = trim($dial . ' ' . $values['phone']);
}

// Careers: optional résumé.
$attachment = null;
if ($type === 'careers' && isset($_FILES['resume']) && ($_FILES['resume']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $file = $_FILES['resume'];
    if (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $file['size'] > MAX_FILE_BYTES) {
        respond(413, false, 'The résumé is too large. Please choose a file under 5 MB.');
    }
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        respond(400, false, 'The résumé could not be uploaded. Please try again.');
    }
    $ext = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, FILE_TYPES, true)) {
        respond(422, false, 'Please attach the résumé as a PDF, Word, RTF or text file.');
    }
    $base = preg_replace('/[^A-Za-z0-9._ -]+/', '', pathinfo((string) $file['name'], PATHINFO_FILENAME));
    $attachment = [
        'name' => (trim($base) !== '' ? mb_substr(trim($base), 0, 80) : 'resume') . '.' . $ext,
        'data' => (string) file_get_contents($file['tmp_name']),
    ];
}

if (rate_limited()) {
    respond(429, false, 'Too many messages in a short time. Please try again in a few minutes, or email us at ' . CONTACT_ADDRESS . '.');
}

/* Subject ------------------------------------------------------------- */
$name = $values['first_name'] . ' ' . $values['last_name'];
if ($type === 'contact') {
    $subject = '[' . $values['area'] . '] ' . ($values['subject'] !== '' ? $values['subject'] : 'Message from ' . $name);
} else {
    $subject = 'Candidate profile: ' . $values['primary_skill'] . ' (' . $name . ')';
}

/* Body ---------------------------------------------------------------- */
$lines = ['New submission from the ' . $form['title'] . ' form on aqyra.com', ''];
foreach ($form['fields'] as $field => [$label]) {
    if ($field !== 'message' && $values[$field] !== '') {
        $lines[] = $label . ': ' . $values[$field];
    }
}
if ($attachment) {
    $lines[] = 'Résumé: ' . $attachment['name'] . ' (attached)';
}
if (!empty($values['message'])) {
    $lines[] = '';
    $lines[] = 'Message:';
    $lines[] = $values['message'];
}
$lines[] = '';
$lines[] = '--';
$lines[] = 'Sent ' . gmdate('j M Y, H:i') . ' UTC. Reply to this email to answer ' . $values['first_name'] . '.';
$text = implode("\r\n", $lines);

/* Message ------------------------------------------------------------- */
$headers = [
    'From: ' . encode_header(MAIL_FROM_NAME) . ' <' . MAIL_FROM . '>',
    'Reply-To: ' . encode_header($name) . ' <' . $values['email'] . '>',
    'MIME-Version: 1.0',
    'X-Mailer: AQYRA website',
];

if ($attachment) {
    $boundary  = 'aqyra-' . bin2hex(random_bytes(12));
    $headers[] = 'Content-Type: multipart/mixed; boundary="' . $boundary . '"';
    $body = '--' . $boundary . "\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text))
        . '--' . $boundary . "\r\n"
        . 'Content-Type: application/octet-stream; name="' . $attachment['name'] . "\"\r\n"
        . "Content-Transfer-Encoding: base64\r\n"
        . 'Content-Disposition: attachment; filename="' . $attachment['name'] . "\"\r\n\r\n"
        . chunk_split(base64_encode($attachment['data']))
        . '--' . $boundary . "--\r\n";
} else {
    $headers[] = 'Content-Type: text/plain; charset=UTF-8';
    $headers[] = 'Content-Transfer-Encoding: base64';
    $body = chunk_split(base64_encode($text));
}

$sent = mail(
    implode(', ', recipients()),
    encode_header($subject),
    $body,
    implode("\r\n", $headers),
    '-f' . MAIL_FROM
);

if (!$sent) {
    respond(500, false, "Sorry, your message couldn't be sent. Please try again, or email us at " . CONTACT_ADDRESS . '.');
}
respond(200, true, $form['success']);
