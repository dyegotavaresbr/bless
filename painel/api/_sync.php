<?php
// Sincronização com o Airbnb (leitura do iCal exportado pelo anúncio).
declare(strict_types=1);
require_once __DIR__ . '/_base.php';

function vm_ics_desdobrar(string $txt): array {
    $txt = str_replace(["\r\n", "\r"], "\n", $txt);
    $txt = preg_replace("/\n[ \t]/", '', $txt);
    $eventos = [];
    $atual = null;
    foreach (explode("\n", $txt) as $linha) {
        if ($linha === 'BEGIN:VEVENT') { $atual = []; continue; }
        if ($linha === 'END:VEVENT') { if ($atual !== null) $eventos[] = $atual; $atual = null; continue; }
        if ($atual === null || !str_contains($linha, ':')) continue;
        [$chave, $valor] = explode(':', $linha, 2);
        $nome = strtoupper(explode(';', $chave)[0]);
        $atual[$nome] = str_replace(['\\n', '\\,', '\;', '\\\\'], ["\n", ',', ';', '\\'], $valor);
    }
    return $eventos;
}

function vm_ics_data(string $v): ?string {
    if (preg_match('/^(\d{4})(\d{2})(\d{2})/', $v, $m)) return "$m[1]-$m[2]-$m[3]";
    return null;
}

/** Lê o iCal do Airbnb e atualiza as reservas com origem "airbnb". */
function vm_sync_airbnb(string $casa, bool $forcar = false): array {
    $c = vm_casa($casa);
    $chave = "sync_airbnb_$casa";
    $antes = vm_estado($chave) ?? [];
    $url = $c['airbnb_ics'] ?? '';
    if (!$url) return vm_estado($chave, ['status' => 'sem_link', 'em' => null] + $antes);
    if (!$forcar && !empty($antes['em']) && time() - strtotime($antes['em']) < 600) return $antes;

    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => 20, CURLOPT_USERAGENT => 'Vivamariscal-Painel/1.0']);
    $txt = curl_exec($ch);
    $http = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if (!$txt || $http >= 400 || !str_contains($txt, 'BEGIN:VCALENDAR')) {
        vm_log($casa, 'airbnb', "falha ao ler o calendário do Airbnb (HTTP $http)");
        return vm_estado($chave, ['status' => 'erro', 'http' => $http, 'em' => vm_agora(), 'ok_em' => $antes['ok_em'] ?? null] + $antes);
    }

    $db = vm_db();
    $vistos = [];
    $novos = 0; $alterados = 0; $conflitos = [];
    $db->beginTransaction();
    foreach (vm_ics_desdobrar($txt) as $ev) {
        $resumo = $ev['SUMMARY'] ?? '';
        // "Airbnb (Not available)" são bloqueios (inclusive os que o Airbnb importou do nosso calendário): ignorar para não haver eco.
        if (stripos($resumo, 'not available') !== false || stripos($resumo, 'indispon') !== false) continue;
        $ini = vm_ics_data($ev['DTSTART'] ?? '');
        $fim = vm_ics_data($ev['DTEND'] ?? '');
        $uid = trim($ev['UID'] ?? '');
        if (!$ini || !$fim || !$uid || $fim <= $ini) continue;
        $uid = 'airbnb-' . $uid;
        $vistos[] = $uid;
        $desc = $ev['DESCRIPTION'] ?? '';
        $codigo = preg_match('#/details/([A-Z0-9]+)#i', $desc, $m) ? $m[1] : null;
        $fone4 = preg_match('/Phone Number \(Last 4 Digits\):\s*(\d{4})/i', $desc, $m) ? $m[1] : null;
        $obs = trim('Reserva Airbnb' . ($codigo ? " $codigo" : '') . ($fone4 ? " · telefone final $fone4" : ''));

        $s = $db->prepare('SELECT * FROM reservas WHERE uid = ?');
        $s->execute([$uid]);
        $r = $s->fetch();
        if ($r) {
            if ($r['entrada'] !== $ini || $r['saida'] !== $fim || (int)$r['cancelada'] === 1) {
                $db->prepare('UPDATE reservas SET entrada = ?, saida = ?, cancelada = 0, temporada = ?, atualizado_em = ? WHERE id = ?')
                   ->execute([$ini, $fim, vm_temporada($ini), vm_agora(), $r['id']]);
                $alterados++;
                vm_log($casa, 'airbnb', "Airbnb alterou a reserva #{$r['id']} para $ini a $fim");
            }
            $id = (int)$r['id'];
        } else {
            $agora = vm_agora();
            $db->prepare('INSERT INTO reservas (casa, uid, origem, temporada, nome, entrada, saida, canal, roupas, obs, criado_em, atualizado_em) VALUES (?, ?, \'airbnb\', ?, ?, ?, ?, \'Airbnb\', 0, ?, ?, ?)')
               ->execute([$casa, $uid, vm_temporada($ini), 'Hóspede Airbnb', $ini, $fim, $obs, $agora, $agora]);
            $id = (int)$db->lastInsertId();
            $novos++;
            vm_log($casa, 'airbnb', "nova reserva do Airbnb #$id ($ini a $fim)");
        }
        foreach (vm_conflitos($casa, $ini, $fim, $id) as $cf) $conflitos[] = ['airbnb' => $id, 'com' => $cf];
    }
    // reservas futuras do Airbnb que sumiram do calendário foram canceladas lá
    $s = $db->prepare('SELECT id, uid FROM reservas WHERE casa = ? AND origem = \'airbnb\' AND cancelada = 0 AND saida >= ?');
    $s->execute([$casa, vm_hoje()]);
    $cancel = 0;
    foreach ($s->fetchAll() as $r) {
        if (!in_array($r['uid'], $vistos, true)) {
            $db->prepare('UPDATE reservas SET cancelada = 1, atualizado_em = ? WHERE id = ?')->execute([vm_agora(), $r['id']]);
            $cancel++;
            vm_log($casa, 'airbnb', "reserva #{$r['id']} cancelada no Airbnb");
        }
    }
    $db->commit();
    return vm_estado($chave, ['status' => $conflitos ? 'conflito' : 'ok', 'em' => vm_agora(), 'ok_em' => vm_agora(), 'novos' => $novos, 'alterados' => $alterados, 'cancelados' => $cancel, 'conflitos' => $conflitos]);
}
