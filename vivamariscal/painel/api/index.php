<?php
// API do painel: /painel/api/?acao=...
declare(strict_types=1);
require_once __DIR__ . '/_base.php';
require_once __DIR__ . '/_sync.php';

$acao = $_GET['acao'] ?? '';
$metodo = $_SERVER['REQUEST_METHOD'];

try {
    switch ($acao) {
        case 'login':
            if ($metodo !== 'POST') vm_erro('use POST', 405);
            $ip = $_SERVER['REMOTE_ADDR'] ?? '';
            if (!vm_limite($ip)) vm_erro('muitas tentativas, espere 15 minutos', 429);
            $b = vm_corpo();
            if (!is_file(vm_dir() . '/config.php')) { require_once __DIR__ . '/_primeiro.php'; vm_primeiro_acesso((string)($b['senha'] ?? '')); }
            $hash = vm_config()['senha_hash'] ?? '';
            if (!$hash || !password_verify((string)($b['senha'] ?? ''), $hash)) { vm_falhou($ip); usleep(400000); vm_erro('senha incorreta', 401); }
            if (is_file(dirname(__DIR__) . '/dados.enc')) { require_once __DIR__ . '/_primeiro.php'; try { vm_importar_pendente((string)$b['senha']); } catch (Throwable $e) {} }
            vm_sessao(!empty($b['lembrar']));
            session_regenerate_id(true);
            $_SESSION['ok'] = true;
            $_SESSION['csrf'] = bin2hex(random_bytes(16));
            vm_json(['ok' => true, 'csrf' => $_SESSION['csrf']]);

        case 'sessao':
            vm_sessao();
            vm_json(['ok' => !empty($_SESSION['ok']), 'csrf' => $_SESSION['csrf'] ?? null]);

        case 'sair':
            vm_sessao();
            $_SESSION = [];
            session_destroy();
            setcookie('vm_painel', '', ['expires' => 1, 'path' => '/painel', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
            vm_json(['ok' => true]);

        case 'dados':
            vm_exigir_login();
            $db = vm_db();
            $casas = [];
            foreach ($db->query('SELECT * FROM casas ORDER BY ordem, nome')->fetchAll() as $c) {
                try { $sync = vm_sync_airbnb($c['slug']); } catch (Throwable $e) { $sync = ['status' => 'erro', 'msg' => $e->getMessage()]; }
                $s = $db->prepare('SELECT * FROM reservas WHERE casa = ? AND cancelada = 0 ORDER BY entrada');
                $s->execute([$c['slug']]);
                $ev = $db->prepare('SELECT fonte, mensagem, em FROM eventos WHERE casa = ? ORDER BY id DESC LIMIT 30');
                $ev->execute([$c['slug']]);
                $avisos = vm_estado('avisos_' . $c['slug']) ?? [];
                $cfg = vm_config();
                $casas[] = [
                    'slug' => $c['slug'], 'nome' => $c['nome'], 'local' => $c['local'], 'foto' => $c['foto'], 'capacidade' => $c['capacidade'],
                    'tarifas' => $c['tarifas'] ? json_decode($c['tarifas'], true) : null,
                    'reservas' => array_map('vm_formatar', $s->fetchAll()),
                    'avisos' => $avisos,
                    'eventos' => $ev->fetchAll(),
                    'sync' => [
                        'airbnb' => $sync,
                        'google' => vm_estado('sync_google_' . $c['slug']),
                        'ical' => ['url' => 'https://' . ($_SERVER['HTTP_HOST'] ?? 'vivamariscal.com.br') . '/painel/api/ical.php?casa=' . rawurlencode($c['slug']) . '&t=' . ($cfg['ical_token'] ?? '')],
                        'google_url' => 'https://' . ($_SERVER['HTTP_HOST'] ?? 'vivamariscal.com.br') . '/painel/api/google.php?t=' . ($cfg['google_token'] ?? ''),
                        'tem_link_airbnb' => (bool)$c['airbnb_ics'],
                    ],
                ];
            }
            vm_json(['gerado_em' => vm_agora(), 'casas' => $casas]);

        case 'salvar':
            vm_exigir_login();
            $b = vm_corpo();
            $casa = (string)($b['casa'] ?? '');
            if (!vm_casa($casa)) vm_erro('casa inexistente');
            $id = isset($b['id']) ? (int)$b['id'] : null;
            if ($id) {
                $s = vm_db()->prepare('SELECT origem FROM reservas WHERE id = ?');
                $s->execute([$id]);
                if ($s->fetchColumn() === 'airbnb') { unset($b['reserva']['entrada'], $b['reserva']['saida']); }
            }
            vm_json(['ok' => true, 'reserva' => vm_salvar($casa, (array)($b['reserva'] ?? []), 'painel', $id)]);

        case 'cancelar':
            vm_exigir_login();
            $b = vm_corpo();
            $id = (int)($b['id'] ?? 0);
            $s = vm_db()->prepare('SELECT casa, origem, entrada, saida FROM reservas WHERE id = ?');
            $s->execute([$id]);
            $r = $s->fetch();
            if (!$r) vm_erro('reserva não encontrada', 404);
            if ($r['origem'] === 'airbnb') vm_erro('reservas do Airbnb são canceladas no próprio Airbnb');
            vm_db()->prepare('UPDATE reservas SET cancelada = 1, atualizado_em = ? WHERE id = ?')->execute([vm_agora(), $id]);
            vm_log($r['casa'], 'painel', "cancelou a reserva #$id ({$r['entrada']} a {$r['saida']})");
            vm_json(['ok' => true]);

        case 'sincronizar':
            vm_exigir_login();
            $out = [];
            foreach (vm_db()->query('SELECT slug FROM casas')->fetchAll() as $c) $out[$c['slug']] = vm_sync_airbnb($c['slug'], true);
            vm_json(['ok' => true, 'airbnb' => $out]);

        case 'importar': // pacote dados.enc gerado pelo gerar.py, enviado pelo painel com a senha
            vm_exigir_login();
            $b = vm_corpo();
            $ip = $_SERVER['REMOTE_ADDR'] ?? '';
            if (!vm_limite($ip)) vm_erro('muitas tentativas, espere 15 minutos', 429);
            $senha = (string)($b['senha'] ?? '');
            if (!password_verify($senha, vm_config()['senha_hash'] ?? '')) { vm_falhou($ip); vm_erro('senha incorreta', 401); }
            require_once __DIR__ . '/_primeiro.php';
            $dados = vm_ler_enc($senha, (string)($b['arquivo'] ?? ''));
            if (!$dados) vm_erro('o arquivo não abriu com essa senha (precisa ser o dados.enc gerado para o painel)', 422);
            $feitas = vm_importar($dados);
            vm_json(['ok' => true, 'importadas' => $feitas]);

        case 'valores': // valores padrão da casa: taxas, diária fora da tabela e tarifas de cada período
            vm_exigir_login();
            $b = vm_corpo();
            $c = vm_casa((string)($b['casa'] ?? ''));
            if (!$c) vm_erro('casa inexistente');
            $num = function ($v): ?float {
                if ($v === null || $v === '') return null;
                if (!is_numeric($v) || $v < 0 || $v > 1000000) throw new InvalidArgumentException('valor inválido: use números entre 0 e 1.000.000');
                return round((float)$v, 2);
            };
            $tf = $c['tarifas'] ? json_decode($c['tarifas'], true) : [];
            $tf['periodos'] = $tf['periodos'] ?? [];
            foreach (['limpeza', 'roupas'] as $k) if (array_key_exists($k, $b['taxas'] ?? [])) $tf['taxas'][$k] = $num($b['taxas'][$k]) ?? 0;
            if (isset($b['padrao']) && is_array($b['padrao'])) $tf['padrao'] = ['semana' => $num($b['padrao']['semana'] ?? null), 'fds' => $num($b['padrao']['fds'] ?? null)];
            foreach ((array)($b['periodos'] ?? []) as $i => $p) {
                if (!isset($tf['periodos'][$i]) || !is_array($p)) continue;
                foreach (['semana', 'fds'] as $k) if (array_key_exists($k, $p)) $tf['periodos'][$i][$k] = $num($p[$k]) ?? 0;
                if (array_key_exists('minimo', $p)) $tf['periodos'][$i]['minimo'] = (int)($num($p['minimo']) ?? 0);
            }
            // tabela nova: troca os períodos que começam em `desde` ou depois; os anteriores guardam as taxas da época
            if (isset($b['tabela_nova']) && is_array($b['tabela_nova'])) {
                $desde = (string)($b['tabela_nova']['desde'] ?? '');
                if (!vm_data_ok($desde)) throw new InvalidArgumentException('data inicial da tabela inválida');
                $novos = [];
                foreach ((array)($b['tabela_nova']['periodos'] ?? []) as $p) {
                    $ini = (string)($p['inicio'] ?? ''); $fim = (string)($p['fim'] ?? '');
                    if (!vm_data_ok($ini) || !vm_data_ok($fim) || $fim < $ini || $ini < $desde) throw new InvalidArgumentException('período com datas inválidas: ' . mb_substr((string)($p['nome'] ?? ''), 0, 40));
                    $novos[] = ['nome' => mb_substr(trim((string)($p['nome'] ?? '')), 0, 60), 'inicio' => $ini, 'fim' => $fim,
                        'minimo' => (int)($num($p['minimo'] ?? 0) ?? 0), 'semana' => $num($p['semana'] ?? null) ?? 0, 'fds' => $num($p['fds'] ?? null) ?? 0, 'feriado' => !empty($p['feriado'])];
                }
                if (!$novos) throw new InvalidArgumentException('a tabela nova está vazia');
                $antigos = [];
                foreach ($tf['periodos'] as $p) {
                    if ($p['inicio'] >= $desde) continue;
                    if ($p['fim'] > $desde) $p['fim'] = $desde; // não sobrepõe a tabela nova
                    $p['limpeza'] = $p['limpeza'] ?? ($tf['taxas']['limpeza'] ?? 0);
                    $p['roupas'] = $p['roupas'] ?? ($tf['taxas']['roupas'] ?? 0);
                    $antigos[] = $p;
                }
                $tf['periodos'] = array_merge($antigos, $novos);
                usort($tf['periodos'], fn($x, $y) => strcmp($x['inicio'], $y['inicio']));
                foreach (['limpeza', 'roupas'] as $k) if (isset($b['tabela_nova']['taxas'][$k])) $tf['taxas'][$k] = $num($b['tabela_nova']['taxas'][$k]) ?? 0;
            }
            vm_db()->prepare('UPDATE casas SET tarifas = ? WHERE slug = ?')->execute([json_encode($tf, JSON_UNESCAPED_UNICODE), $c['slug']]);
            vm_log($c['slug'], 'painel', isset($b['tabela_nova']) ? 'cadastrou tabela de tarifas a partir de ' . $b['tabela_nova']['desde'] : 'alterou os valores padrão');
            vm_json(['ok' => true, 'tarifas' => $tf]);

        case 'link_airbnb':
            vm_exigir_login();
            $b = vm_corpo();
            $url = trim((string)($b['url'] ?? ''));
            if ($url !== '' && !preg_match('#^https://(www\.)?airbnb\.[a-z.]+/calendar/ical/[^\s]+$#i', $url)) vm_erro('o link precisa ser o iCal de exportação do Airbnb (https://www.airbnb.com.br/calendar/ical/...)');
            vm_db()->prepare('UPDATE casas SET airbnb_ics = ? WHERE slug = ?')->execute([$url ?: null, (string)($b['casa'] ?? '')]);
            vm_json(['ok' => true, 'sync' => $url ? vm_sync_airbnb((string)$b['casa'], true) : null]);

        default:
            vm_erro('ação desconhecida', 404);
    }
} catch (VmConflito $e) {
    vm_erro('Essas datas já estão ocupadas.', 409, ['conflitos' => $e->conflitos]);
} catch (InvalidArgumentException $e) {
    vm_erro($e->getMessage(), 422);
} catch (Throwable $e) {
    error_log('[painel] ' . $e);
    vm_erro('erro interno', 500);
}
