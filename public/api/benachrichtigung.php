<?php
// Benachrichtigung an den Verein bei neuer Anfrage, neuem Förderantrag oder Mitgliedsantrag.
// Der Antrag selbst ist zu diesem Zeitpunkt schon in Supabase gespeichert. Empfänger ist fest.
declare(strict_types=1);
require __DIR__ . '/_smtp.php';

$d = eingabe();
$cfg = einstellungen();

$betreff = text($d, 'betreff', 200);
$name = text($d, 'absenderName', 200);
$mail = email($d, 'absenderEmail');
$einleitung = text($d, 'einleitung', 300);
$felder = is_array($d['felder'] ?? null) ? $d['felder'] : [];
if (count($felder) < 1 || count($felder) > 40) antwort(400);

$zeilen = [$einleitung, ''];
foreach ($felder as $f) {
  if (!is_array($f)) antwort(400);
  $label = text($f, 'label', 100);
  $wert = text($f, 'wert', 4000, false);
  $zeilen[] = $label . ': ' . ($wert !== '' ? $wert : '–');
}
$zeilen[] = '';
$zeilen[] = '— Diese Benachrichtigung wurde automatisch von der Wirbelwind-Website gesendet.';
$zeilen[] = 'Antworten: einfach auf diese Mail antworten (geht direkt an ' . $mail . ').';

antwort(sende_mail($cfg, VEREIN, $betreff, implode("\n", $zeilen), $name, $mail) ? 200 : 500);
