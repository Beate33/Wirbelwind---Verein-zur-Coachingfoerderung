<?php
// Kontaktanfrage über die Coach-Karte: sucht die (nicht öffentliche) E-Mail-Adresse des Coaches
// in Supabase heraus und leitet die Anfrage weiter, mit Kopie an den Verein.
declare(strict_types=1);
require __DIR__ . '/_smtp.php';

$d = eingabe();
$cfg = einstellungen();
if (empty($cfg['SUPABASE_URL']) || empty($cfg['SUPABASE_SERVICE_ROLE_KEY'])) antwort(500);

if (($d['website'] ?? '') !== '') antwort(200); // Honeypot: still ignorieren
if (($d['datenschutz'] ?? null) !== true) antwort(400);
if (!is_int($d['lat'] ?? null) && !is_float($d['lat'] ?? null)) antwort(400);
if (!is_int($d['lng'] ?? null) && !is_float($d['lng'] ?? null)) antwort(400);
$name = text($d, 'name', 200);
$mail = email($d, 'email');
$telefon = text($d, 'telefon', 40, false);
$nachricht = text($d, 'nachricht', 3000);
if (mb_strlen($nachricht) < 10) antwort(400);

// Koordinaten exakt so weitergeben, wie sie gespeichert sind (kürzeste Darstellung).
$lat = json_encode((float)$d['lat']);
$lng = json_encode((float)$d['lng']);
$key = $cfg['SUPABASE_SERVICE_ROLE_KEY'];
$kopf = ['apikey: ' . $key, 'Accept: application/json'];
if (strpos($key, 'sb_') !== 0) $kopf[] = 'Authorization: Bearer ' . $key;
$url = rtrim($cfg['SUPABASE_URL'], '/') . '/rest/v1/mitgliedsantraege?' . http_build_query([
  'select' => 'id,vorname,email',
  'karte_freigegeben' => 'eq.true',
  'status' => 'eq.aufgenommen',
  'karte_lat' => 'eq.' . $lat,
  'karte_lng' => 'eq.' . $lng,
  'limit' => '1',
]);
$roh = @file_get_contents($url, false, stream_context_create(['http' => ['header' => implode("\r\n", $kopf), 'timeout' => 15, 'ignore_errors' => true]]));
$treffer = json_decode($roh ?: '', true);
$coach = is_array($treffer) && isset($treffer[0]['email']) ? $treffer[0] : null;
if (!$coach) antwort(200, ['ok' => false, 'fehler' => 'Dieser Coach ist leider nicht mehr erreichbar.']);

$angaben = [
  'Name: ' . $name,
  'E-Mail: ' . $mail,
  'Telefon: ' . ($telefon !== '' ? $telefon : '–'),
  '',
  'Nachricht:',
  $nachricht,
];
$anCoach = implode("\n", [
  'Hallo ' . $coach['vorname'] . ',',
  '',
  'über die Coach-Karte auf wirbelwind-verein.de möchte jemand mit dir in Kontakt kommen.',
  'Antworte einfach auf diese E-Mail – deine Antwort geht direkt an die anfragende Person.',
  '',
  ...$angaben,
  '',
  '— Wirbelwind · Coach-Netzwerk',
]);
$anVerein = implode("\n", [
  'Zur Info für den Verein: Über die Coach-Karte wurde eine Anfrage an ' . $coach['vorname'] . ' gesendet.',
  '',
  ...$angaben,
]);

if (!sende_mail($cfg, $coach['email'], 'Neue Kontaktanfrage über die Wirbelwind-Coach-Karte', $anCoach, $name, $mail)) {
  antwort(200, ['ok' => false, 'fehler' => 'Die Anfrage konnte gerade nicht gesendet werden. Bitte versuche es später erneut.']);
}
sende_mail($cfg, VEREIN, 'Kontaktanfrage an ' . $coach['vorname'] . ' (Coach-Karte)', $anVerein, $name, $mail);
antwort(200);
