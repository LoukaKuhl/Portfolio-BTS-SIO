<?php
declare(strict_types=1);

const CONTACT_RECIPIENT = 'loukakuhl.pro@gmail.com';
const CONTACT_SENDER = 'no-reply@louka-kuhl.lucca-cioli.fr';

header('Cache-Control: no-store, max-age=0');

function returnToPortfolio(string $status)
{
    header('Location: index.html?contact_status=' . rawurlencode($status) . '#contact', true, 303);
    exit;
}

function postedText(string $field): string
{
    $value = $_POST[$field] ?? '';
    return is_string($value) ? trim($value) : '';
}

function characterLength(string $value): int
{
    $count = preg_match_all('/./us', $value, $matches);
    return $count === false ? PHP_INT_MAX : $count;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit;
}

// Honeypot: bots often fill every field, while people never see this one.
if (postedText('website') !== '') {
    http_response_code(204);
    exit;
}

$name = preg_replace('/[\r\n]+/u', ' ', postedText('name')) ?? '';
$email = postedText('email');
$message = str_replace(["\r\n", "\r"], "\n", postedText('message'));

if (
    $name === '' || characterLength($name) > 120 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 1024 ||
    $message === '' || characterLength($message) > 8000 ||
    preg_match('//u', $name) !== 1 || preg_match('//u', $message) !== 1
) {
    returnToPortfolio('invalid');
}

$subject = 'Nouveau message depuis le portfolio';
$body = "Nom : {$name}\nAdresse e-mail : {$email}\n\n{$message}\n";
$headers = [
    'From: Portfolio Louka Kuhl <' . CONTACT_SENDER . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
];

if (!function_exists('mail') || !@mail(CONTACT_RECIPIENT, $subject, $body, implode("\r\n", $headers))) {
    error_log('Portfolio contact: the mail service did not accept the message.');
    returnToPortfolio('failed');
}

// mail() returning true means the host accepted the message for processing;
// it does not prove delivery to the recipient's inbox.
returnToPortfolio('sent');
