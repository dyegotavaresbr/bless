<?php
// Primeiro acesso no servidor: sem config.php, a senha certa é a que abre o painel/dados.enc antigo.
// Nesse caso cria o config.php (hash da senha + chaves do iCal e do Google), importa as reservas
// para o banco e apaga o dados.enc do site. Depois disso, este arquivo não faz mais nada.
declare(strict_types=1);

function vm_primeiro_acesso(string $senha): bool {
    $dir = vm_dir();
    if (is_file($dir . '/config.php')) return false;
    $arq = dirname(__DIR__) . '/dados.enc';
    if (!is_file($arq) || $senha === '') return false;
    $e = json_decode((string)file_get_contents($arq), true);
    if (!is_array($e) || ($e['kdf'] ?? '') !== 'PBKDF2-SHA256') return false;
    $chave = hash_pbkdf2('sha256', $senha, base64_decode($e['sal']), (int)$e['iter'], 32, true);
    $ct = base64_decode($e['dados']);
    $json = openssl_decrypt(substr($ct, 0, -16), 'aes-256-gcm', $chave, OPENSSL_RAW_DATA, base64_decode($e['iv']), substr($ct, -16));
    if ($json === false) return false;
    $dados = json_decode($json, true, 512, JSON_THROW_ON_ERROR);

    $db = vm_db();
    if ((int)$db->query('SELECT COUNT(*) FROM reservas')->fetchColumn() === 0) {
        $agora = vm_agora();
        $db->beginTransaction();
        foreach ($dados['casas'] as $i => $c) {
            $db->prepare('INSERT OR REPLACE INTO casas (slug, nome, local, foto, capacidade, tarifas, ordem) VALUES (?,?,?,?,?,?,?)')
               ->execute([$c['slug'], $c['nome'], $c['local'] ?? null, $c['foto'] ?? null, $c['capacidade'] ?? null,
                          isset($c['tarifas']) ? json_encode($c['tarifas'], JSON_UNESCAPED_UNICODE) : null, $i]);
            $st = $db->prepare('INSERT INTO reservas (casa, uid, origem, temporada, nome, telefone, pais, entrada, saida, hora_entrada, hora_saida,
                caucao, pendente, pax, canal, tipo, roupas, alerta, obs, criado_em, atualizado_em) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
            foreach ($c['reservas'] as $r) {
                $st->execute([$c['slug'], 'planilha-' . bin2hex(random_bytes(8)) . '@vivamariscal.com.br', 'planilha', $r['temporada'] ?? vm_temporada($r['entrada']),
                    $r['nome'], $r['telefone'] ?? null, $r['pais'] ?? null, $r['entrada'], $r['saida'], $r['hora_entrada'] ?? null, $r['hora_saida'] ?? null,
                    $r['caucao'] ?? null, $r['pendente'] ?? null, $r['pax'] ?? null, $r['canal'] ?? null, $r['tipo'] ?? null,
                    !empty($r['roupas']) ? 1 : 0, !empty($r['alerta']) ? 1 : 0, $r['obs'] ?? null, $agora, $agora]);
            }
            vm_estado('avisos_' . $c['slug'], $c['avisos'] ?? []);
            $db->prepare('INSERT INTO eventos (casa, fonte, mensagem, em) VALUES (?,?,?,?)')
               ->execute([$c['slug'], 'planilha', count($c['reservas']) . ' reservas importadas da planilha', $agora]);
        }
        $db->commit();
    }

    $tk = fn() => rtrim(strtr(base64_encode(random_bytes(24)), '+/', '-_'), '=');
    $cfg = "<?php\n// Configuração do painel (gerada no primeiro acesso). Não publicar.\nreturn " . var_export([
        'senha_hash' => password_hash($senha, PASSWORD_DEFAULT),
        'ical_token' => $tk(),
        'google_token' => $tk(),
    ], true) . ";\n";
    if (file_put_contents($dir . '/config.php', $cfg, LOCK_EX) === false) return false;
    @chmod($dir . '/config.php', 0600);
    @unlink($arq);
    return true;
}
