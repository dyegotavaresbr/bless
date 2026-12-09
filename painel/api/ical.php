<?php
// Calendário de ocupação para o Airbnb (e outros canais) importarem. Sem dados pessoais.
declare(strict_types=1);
require_once __DIR__ . '/_base.php';

if (!vm_token_ok('ical')) { http_response_code(404); exit; }
$casa = (string)($_GET['casa'] ?? '');
if (!vm_casa($casa)) { http_response_code(404); exit; }

$s = vm_db()->prepare('SELECT uid, entrada, saida, atualizado_em FROM reservas WHERE casa = ? AND cancelada = 0 AND origem <> \'airbnb\' AND saida >= ? ORDER BY entrada');
$s->execute([$casa, date('Y-m-d', strtotime('-30 days'))]);

header('Content-Type: text/calendar; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
$l = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Vivamariscal//Painel//PT-BR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Vivamariscal $casa"];
$agora = gmdate('Ymd\THis\Z');
foreach ($s->fetchAll() as $r) {
    $l[] = 'BEGIN:VEVENT';
    $l[] = 'UID:' . $r['uid'];
    $l[] = 'DTSTAMP:' . $agora;
    $l[] = 'DTSTART;VALUE=DATE:' . str_replace('-', '', $r['entrada']);
    $l[] = 'DTEND;VALUE=DATE:' . str_replace('-', '', $r['saida']);
    $l[] = 'SUMMARY:Reservado';
    $l[] = 'END:VEVENT';
}
$l[] = 'END:VCALENDAR';
echo implode("\r\n", $l) . "\r\n";
