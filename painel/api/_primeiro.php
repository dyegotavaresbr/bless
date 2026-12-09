<?php
// Carga de reservas vindas das planilhas (gerar.py grava painel/dados.enc cifrado com a senha do painel).
// - Primeiro acesso (sem config.php): a senha certa é a que abre o dados.enc; cria o config.php e importa.
// - Casas novas depois: suba um dados.enc novo; no próximo login ele é importado (só casas sem reservas) e apagado.
declare(strict_types=1);

/** Abre painel/dados.enc com a senha. Devolve os dados ou null se a senha não abre. */
function vm_ler_enc(string $senha, ?string $conteudo = null): ?array {
    $arq = dirname(__DIR__) . '/dados.enc';
    if ($conteudo === null && !is_file($arq)) return null;
    if ($senha === '') return null;
    $e = json_decode($conteudo ?? (string)file_get_contents($arq), true);
    if (!is_array($e) || ($e['kdf'] ?? '') !== 'PBKDF2-SHA256') return null;
    $chave = hash_pbkdf2('sha256', $senha, base64_decode($e['sal']), (int)$e['iter'], 32, true);
    $ct = base64_decode($e['dados']);
    $json = openssl_decrypt(substr($ct, 0, -16), 'aes-256-gcm', $chave, OPENSSL_RAW_DATA, base64_decode($e['iv']), substr($ct, -16));
    return $json === false ? null : json_decode($json, true, 512, JSON_THROW_ON_ERROR);
}

/** Importa as casas do pacote que ainda não têm reservas no banco. Devolve os nomes importados. */
function vm_importar(array $dados): array {
    $db = vm_db();
    $agora = vm_agora();
    $feitas = [];
    $ordem = (int)$db->query('SELECT COALESCE(MAX(ordem), -1) + 1 FROM casas')->fetchColumn();
    $db->beginTransaction();
    foreach ($dados['casas'] as $c) {
        $n = $db->prepare('SELECT COUNT(*) FROM reservas WHERE casa = ?');
        $n->execute([$c['slug']]);
        if ((int)$n->fetchColumn() > 0) continue;
        $existe = $db->prepare('SELECT ordem FROM casas WHERE slug = ?');
        $existe->execute([$c['slug']]);
        $o = $existe->fetchColumn();
        $db->prepare('INSERT OR REPLACE INTO casas (slug, nome, local, foto, capacidade, tarifas, airbnb_ics, ordem) VALUES (?,?,?,?,?,?,(SELECT airbnb_ics FROM casas WHERE slug = ?),?)')
           ->execute([$c['slug'], $c['nome'], $c['local'] ?? null, $c['foto'] ?? null, $c['capacidade'] ?? null,
                      isset($c['tarifas']) ? json_encode($c['tarifas'], JSON_UNESCAPED_UNICODE) : null, $c['slug'], $o === false ? $ordem++ : (int)$o]);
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
        $feitas[] = $c['nome'];
    }
    $db->commit();
    return $feitas;
}

/** Depois de um login válido: se houver um dados.enc novo no site, importa as casas novas e apaga o arquivo. */
function vm_importar_pendente(string $senha): array {
    $dados = vm_ler_enc($senha);
    if (!$dados) return [];
    $feitas = vm_importar($dados);
    @unlink(dirname(__DIR__) . '/dados.enc');
    return $feitas;
}

function vm_primeiro_acesso(string $senha): bool {
    $dir = vm_dir();
    if (is_file($dir . '/config.php')) return false;
    $dados = vm_ler_enc($senha);
    if (!$dados) return false;
    vm_importar($dados);

    $tk = fn() => rtrim(strtr(base64_encode(random_bytes(24)), '+/', '-_'), '=');
    $cfg = "<?php\n// Configuração do painel (gerada no primeiro acesso). Não publicar.\nreturn " . var_export([
        'senha_hash' => password_hash($senha, PASSWORD_DEFAULT),
        'ical_token' => $tk(),
        'google_token' => $tk(),
    ], true) . ";\n";
    if (file_put_contents($dir . '/config.php', $cfg, LOCK_EX) === false) return false;
    @chmod($dir . '/config.php', 0600);
    @unlink(dirname(__DIR__) . '/dados.enc');
    return true;
}
