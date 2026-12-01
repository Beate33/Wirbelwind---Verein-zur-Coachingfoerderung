<?php
// Gemeinsame Helfer: Einstellungen laden, Anfrage prüfen, Mail per SMTP (SSL, Port 465) über das eigene Postfach senden.
// Die Einstellungen stehen in _config.php – die Datei legt die GitHub Action beim Hochladen aus den Repo-Secrets an.
declare(strict_types=1);

const ERLAUBTE_HERKUNFT = ['https://wirbelwind-verein.de', 'https://www.wirbelwind-verein.de'];
const VEREIN = 'post@wirbelwind-verein.de';

function antwort(int $code, array $daten = []): void {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($daten + ['ok' => $code === 200], JSON_UNESCAPED_UNICODE);
  exit;
}

function einstellungen(): array {
  $datei = __DIR__ . '/_config.php';
  $cfg = is_file($datei) ? require $datei : null;
  if (!is_array($cfg) || empty($cfg['SMTP_HOST']) || empty($cfg['SMTP_USER']) || empty($cfg['SMTP_PASSWORD'])) {
    error_log('[Wirbelwind] _config.php fehlt oder ist unvollständig');
    antwort(500);
  }
  return $cfg;
}

/** Prüft Methode und Herkunft und liefert den JSON-Inhalt der Anfrage. */
function eingabe(): array {
  if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwort(405);
  $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
  if ($origin !== '' && !in_array($origin, ERLAUBTE_HERKUNFT, true)) antwort(403);
  $roh = file_get_contents('php://input', false, null, 0, 50000);
  $d = json_decode($roh ?: '', true);
  if (!is_array($d)) antwort(400);
  return $d;
}

function text(array $d, string $k, int $max, bool $pflicht = true): string {
  $w = is_string($d[$k] ?? null) ? trim($d[$k]) : '';
  if (($pflicht && $w === '') || mb_strlen($w) > $max) antwort(400);
  return $w;
}

function email(array $d, string $k): string {
  $w = text($d, $k, 255);
  if (!filter_var($w, FILTER_VALIDATE_EMAIL)) antwort(400);
  return $w;
}

function kopfwert(string $s): string {
  $s = trim(str_replace(["\r", "\n", '<', '>', '"'], ' ', $s));
  return preg_match('/^[\x20-\x7E]*$/', $s) ? $s : '=?UTF-8?B?' . base64_encode($s) . '?=';
}

/** Sendet eine reine Text-Mail. Antwort-Adresse = die Person, die das Formular ausgefüllt hat. */
function sende_mail(array $cfg, string $an, string $betreff, string $text, string $antwortName, string $antwortMail): bool {
  $absender = $cfg['SMTP_USER'];
  $port = (int)($cfg['SMTP_PORT'] ?? 465);
  $s = @stream_socket_client('ssl://' . $cfg['SMTP_HOST'] . ':' . $port, $errno, $errstr, 20);
  if (!$s) { error_log("[Wirbelwind] SMTP-Verbindung fehlgeschlagen: $errstr"); return false; }
  stream_set_timeout($s, 20);

  $lies = function () use ($s): string {
    $alles = '';
    while (($zeile = fgets($s, 1024)) !== false) { $alles .= $zeile; if (strlen($zeile) < 4 || $zeile[3] === ' ') break; }
    return $alles;
  };
  $befehl = function (string $cmd, array $ok) use ($s, $lies): bool {
    if ($cmd !== '') fwrite($s, $cmd . "\r\n");
    $r = $lies();
    if (!in_array((int)substr($r, 0, 3), $ok, true)) { error_log('[Wirbelwind] SMTP: ' . trim($r)); return false; }
    return true;
  };

  $kopf = implode("\r\n", [
    'Date: ' . date('r'),
    'From: ' . kopfwert('Wirbelwind') . ' <' . $absender . '>',
    'To: <' . $an . '>',
    'Reply-To: ' . kopfwert($antwortName) . ' <' . $antwortMail . '>',
    'Subject: ' . kopfwert($betreff),
    'Message-ID: <' . bin2hex(random_bytes(12)) . '@wirbelwind-verein.de>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ]);
  $inhalt = rtrim(chunk_split(base64_encode(str_replace("\n", "\r\n", str_replace("\r\n", "\n", $text)))));

  $ok = $befehl('', [220])
    && $befehl('EHLO wirbelwind-verein.de', [250])
    && $befehl('AUTH LOGIN', [334])
    && $befehl(base64_encode($absender), [334])
    && $befehl(base64_encode($cfg['SMTP_PASSWORD']), [235])
    && $befehl('MAIL FROM:<' . $absender . '>', [250])
    && $befehl('RCPT TO:<' . $an . '>', [250, 251])
    && $befehl('DATA', [354])
    && $befehl($kopf . "\r\n\r\n" . $inhalt . "\r\n.", [250]);
  fwrite($s, "QUIT\r\n");
  fclose($s);
  return $ok;
}
