<?php
// Ponte com o Google Agenda. Quem chama é o Apps Script instalado na conta Google (painel/google-agenda.gs).
// GET  ?t=TOKEN               -> reservas ativas (todas as casas) para espelhar na agenda
// POST ?t=TOKEN {casa, acao}  -> criar/alterar/cancelar a partir de eventos feitos na agenda
declare(strict_types=1);
require_once __DIR__ . '/_base.php';
require_once __DIR__ . '/_sync.php';

if (!vm_token_ok('google')) vm_erro('token inválido', 403);
$db = vm_db();

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $casas = [];
        foreach ($db->query('SELECT slug, nome FROM casas')->fetchAll() as $c) {
            try { vm_sync_airbnb($c['slug']); } catch (Throwable $e) {}
            $s = $db->prepare('SELECT id, uid, origem, nome, telefone, entrada, saida, hora_entrada, hora_saida, pax, canal, roupas, obs, pendente, google_id, atualizado_em, cancelada FROM reservas WHERE casa = ? AND saida >= ? AND (cancelada = 0 OR google_id IS NOT NULL)');
            $s->execute([$c['slug'], date('Y-m-d', strtotime('-60 days'))]);
            $casas[] = ['slug' => $c['slug'], 'nome' => $c['nome'], 'reservas' => $s->fetchAll()];
            vm_estado('sync_google_' . $c['slug'], ['status' => 'ok', 'em' => vm_agora()]);
        }
        vm_json(['casas' => $casas]);
    }

    $b = vm_corpo();
    $casa = (string)($b['casa'] ?? '');
    if (!vm_casa($casa)) vm_erro('casa inexistente');
    $acao = $b['acao'] ?? '';
    $gid = (string)($b['google_id'] ?? '');

    if ($acao === 'vincular') { // grava o id do evento criado na agenda para uma reserva
        $db->prepare('UPDATE reservas SET google_id = ? WHERE id = ? AND casa = ?')->execute([$gid ?: null, (int)$b['id'], $casa]);
        vm_json(['ok' => true]);
    }
    if ($acao === 'criar') { // evento novo feito direto na agenda
        $r = vm_salvar($casa, ['nome' => $b['nome'] ?? 'Reserva (Google Agenda)', 'entrada' => $b['entrada'] ?? null, 'saida' => $b['saida'] ?? null, 'obs' => $b['obs'] ?? null, 'canal' => 'Google Agenda'], 'google');
        $db->prepare('UPDATE reservas SET google_id = ? WHERE id = ?')->execute([$gid, $r['id']]);
        vm_json(['ok' => true, 'reserva' => $r]);
    }
    if ($acao === 'alterar') { // datas ou nome mudados na agenda
        $s = $db->prepare('SELECT id, origem FROM reservas WHERE google_id = ? AND casa = ?');
        $s->execute([$gid, $casa]);
        $r = $s->fetch();
        if (!$r) vm_erro('reserva não encontrada', 404);
        $dados = ['nome' => $b['nome'] ?? null];
        if ($r['origem'] !== 'airbnb') { $dados['entrada'] = $b['entrada'] ?? null; $dados['saida'] = $b['saida'] ?? null; }
        vm_json(['ok' => true, 'reserva' => vm_salvar($casa, array_filter($dados, fn($v) => $v !== null), 'google', (int)$r['id'])]);
    }
    if ($acao === 'cancelar') { // evento apagado na agenda
        $s = $db->prepare('SELECT id, origem FROM reservas WHERE google_id = ? AND casa = ?');
        $s->execute([$gid, $casa]);
        $r = $s->fetch();
        if ($r && $r['origem'] !== 'airbnb') {
            $db->prepare('UPDATE reservas SET cancelada = 1, google_id = NULL, atualizado_em = ? WHERE id = ?')->execute([vm_agora(), $r['id']]);
            vm_log($casa, 'google', "cancelou a reserva #{$r['id']} (evento apagado na agenda)");
        } elseif ($r) {
            $db->prepare('UPDATE reservas SET google_id = NULL WHERE id = ?')->execute([$r['id']]);
        }
        vm_json(['ok' => true]);
    }
    if ($acao === 'esquecer') { // reserva cancelada cujo evento já foi apagado da agenda
        $db->prepare('UPDATE reservas SET google_id = NULL WHERE id = ? AND casa = ? AND cancelada = 1')->execute([(int)$b['id'], $casa]);
        vm_json(['ok' => true]);
    }
    vm_erro('ação desconhecida');
} catch (VmConflito $e) {
    vm_erro('Essas datas já estão ocupadas.', 409, ['conflitos' => $e->conflitos]);
} catch (InvalidArgumentException $e) {
    vm_erro($e->getMessage(), 422);
}
