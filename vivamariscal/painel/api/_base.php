<?php
// Base da API do painel Vivamariscal.
// Dados e configuração ficam FORA da pasta pública: <domínio>/painel-dados/
declare(strict_types=1);

const VM_FUSO = 'America/Sao_Paulo';
date_default_timezone_set(VM_FUSO);

function vm_dir(): string {
    $d = getenv('VM_PAINEL_DADOS') ?: dirname($_SERVER['DOCUMENT_ROOT'] ?? __DIR__ . '/../../..') . '/painel-dados';
    if (!is_dir($d)) { @mkdir($d, 0700, true); }
    return $d;
}

function vm_config(): array {
    static $c = null;
    if (!$c) {
        $f = vm_dir() . '/config.php';
        $c = is_file($f) ? (require $f) : [];
    }
    return $c;
}

function vm_db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $pdo = new PDO('sqlite:' . vm_dir() . '/vivamariscal.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;');
    $pdo->exec(file_get_contents(__DIR__ . '/schema.sql'));
    // migrações leves (bancos criados antes da coluna existir)
    $cols = array_column($pdo->query('PRAGMA table_info(reservas)')->fetchAll(), 'name');
    if (!in_array('valor', $cols, true)) $pdo->exec('ALTER TABLE reservas ADD COLUMN valor REAL');
    return $pdo;
}

function vm_json($dados, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow');
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function vm_erro(string $msg, int $status = 400, array $extra = []): void {
    vm_json(['erro' => $msg] + $extra, $status);
}

function vm_corpo(): array {
    $raw = file_get_contents('php://input') ?: '';
    $j = json_decode($raw, true);
    return is_array($j) ? $j : [];
}

function vm_agora(): string { return date('c'); }
function vm_hoje(): string { return date('Y-m-d'); }

function vm_data_ok(?string $d): bool {
    return is_string($d) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) && checkdate((int)substr($d, 5, 2), (int)substr($d, 8, 2), (int)substr($d, 0, 4));
}

// ---------- sessão
function vm_sessao(bool $lembrar = false): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $dir = vm_dir() . '/sessoes';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    session_save_path($dir);
    ini_set('session.gc_maxlifetime', (string)(60 * 60 * 24 * 30));
    session_name('vm_painel');
    session_set_cookie_params([
        'lifetime' => $lembrar ? 60 * 60 * 24 * 30 : 0,
        'path' => '/painel',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

function vm_exigir_login(): void {
    vm_sessao();
    if (empty($_SESSION['ok'])) vm_erro('não autenticado', 401);
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        $t = $_SERVER['HTTP_X_PAINEL'] ?? '';
        if (!hash_equals($_SESSION['csrf'] ?? '', $t)) vm_erro('token inválido', 403);
    }
}

// limite simples de tentativas de senha por IP
function vm_limite(string $ip): bool {
    $f = vm_dir() . '/tentativas.json';
    $d = is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
    $agora = time();
    foreach ($d as $k => $v) if ($v['ate'] < $agora) unset($d[$k]);
    $k = hash('sha256', $ip);
    $bloqueado = ($d[$k]['n'] ?? 0) >= 8;
    return !$bloqueado;
}
function vm_falhou(string $ip): void {
    $f = vm_dir() . '/tentativas.json';
    $d = is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
    $k = hash('sha256', $ip);
    $d[$k] = ['n' => ($d[$k]['n'] ?? 0) + 1, 'ate' => time() + 900];
    file_put_contents($f, json_encode($d), LOCK_EX);
}

function vm_token_ok(string $tipo): bool {
    $esperado = vm_config()[$tipo . '_token'] ?? '';
    $t = $_GET['t'] ?? ($_SERVER['HTTP_X_TOKEN'] ?? '');
    return $esperado !== '' && is_string($t) && hash_equals($esperado, $t);
}

// ---------- reservas
class VmConflito extends RuntimeException {
    public array $conflitos;
    public function __construct(array $conflitos) { parent::__construct('conflito de datas'); $this->conflitos = $conflitos; }
}
const VM_CAMPOS = ['nome', 'telefone', 'pais', 'entrada', 'saida', 'hora_entrada', 'hora_saida', 'caucao', 'pendente', 'valor', 'pax', 'canal', 'tipo', 'roupas', 'alerta', 'obs'];

function vm_casa(string $slug): ?array {
    $s = vm_db()->prepare('SELECT * FROM casas WHERE slug = ?');
    $s->execute([$slug]);
    $c = $s->fetch();
    return $c ?: null;
}

/** Reservas ativas que se sobrepõem a [entrada, saida). */
function vm_conflitos(string $casa, string $entrada, string $saida, ?int $ignorar = null): array {
    $s = vm_db()->prepare('SELECT id, nome, entrada, saida, origem FROM reservas WHERE casa = ? AND cancelada = 0 AND entrada < ? AND saida > ? AND id <> ?');
    $s->execute([$casa, $saida, $entrada, $ignorar ?? 0]);
    return $s->fetchAll();
}

function vm_normalizar(array $r): array {
    $o = [];
    foreach (VM_CAMPOS as $k) {
        if (!array_key_exists($k, $r)) continue;
        $v = $r[$k];
        if (is_string($v)) $v = trim($v);
        if ($v === '') $v = null;
        if (in_array($k, ['caucao', 'pendente', 'valor'], true) && $v !== null) $v = max(0.0, (float)$v);
        if ($k === 'pax' && $v !== null) $v = (int)$v;
        if (in_array($k, ['roupas', 'alerta'], true)) $v = $v ? 1 : 0;
        if ($k === 'telefone' && $v !== null) $v = preg_replace('/\D/', '', (string)$v) ?: null;
        if ($k === 'tipo' && $v !== null && !in_array($v, ['PF', 'PJ'], true)) $v = null;
        if (is_string($v)) $v = mb_substr($v, 0, $k === 'obs' ? 2000 : 200);
        $o[$k] = $v;
    }
    return $o;
}

/** Cria ou atualiza. Lança RuntimeException com conflitos quando há sobreposição. */
function vm_salvar(string $casa, array $dados, string $origem = 'painel', ?int $id = null, ?string $uid = null): array {
    $db = vm_db();
    $r = vm_normalizar($dados);
    $atual = null;
    if ($id) {
        $s = $db->prepare('SELECT * FROM reservas WHERE id = ? AND casa = ?');
        $s->execute([$id, $casa]);
        $atual = $s->fetch();
        if (!$atual) throw new InvalidArgumentException('reserva não encontrada');
        $r += $atual;
    }
    if (empty($r['nome'])) throw new InvalidArgumentException('informe o nome do hóspede');
    if (!vm_data_ok($r['entrada'] ?? null) || !vm_data_ok($r['saida'] ?? null)) throw new InvalidArgumentException('datas inválidas');
    if ($r['saida'] <= $r['entrada']) throw new InvalidArgumentException('a saída precisa ser depois da entrada');
    $conf = vm_conflitos($casa, $r['entrada'], $r['saida'], $id);
    if ($conf) {
        throw new VmConflito($conf);
    }
    $agora = vm_agora();
    $temporada = vm_temporada($r['entrada']);
    if ($id) {
        $sets = [];
        $vals = [];
        foreach (VM_CAMPOS as $k) { $sets[] = "$k = ?"; $vals[] = $r[$k] ?? null; }
        $vals[] = $temporada; $vals[] = $agora; $vals[] = $id;
        $db->prepare('UPDATE reservas SET ' . implode(', ', $sets) . ', temporada = ?, atualizado_em = ? WHERE id = ?')->execute($vals);
    } else {
        $uid = $uid ?: 'vm-' . bin2hex(random_bytes(8)) . '@vivamariscal.com.br';
        $cols = array_merge(['casa', 'uid', 'origem', 'temporada', 'criado_em', 'atualizado_em'], VM_CAMPOS);
        $vals = array_merge([$casa, $uid, $origem, $temporada, $agora, $agora], array_map(fn($k) => $r[$k] ?? null, VM_CAMPOS));
        $db->prepare('INSERT INTO reservas (' . implode(',', $cols) . ') VALUES (' . implode(',', array_fill(0, count($cols), '?')) . ')')->execute($vals);
        $id = (int)$db->lastInsertId();
    }
    vm_log($casa, $origem, ($atual ? 'editou' : 'criou') . " reserva #$id ({$r['entrada']} a {$r['saida']})");
    return vm_reserva($id);
}

function vm_reserva(int $id): array {
    $s = vm_db()->prepare('SELECT * FROM reservas WHERE id = ?');
    $s->execute([$id]);
    return vm_formatar($s->fetch());
}

function vm_formatar(array $r): array {
    foreach (['id', 'pax', 'roupas', 'alerta', 'cancelada'] as $k) if ($r[$k] !== null) $r[$k] = (int)$r[$k];
    foreach (['caucao', 'pendente', 'valor'] as $k) if (($r[$k] ?? null) !== null) $r[$k] = (float)$r[$k];
    $r['roupas'] = (bool)$r['roupas'];
    $r['alerta'] = (bool)$r['alerta'];
    $r['noites'] = (int)((strtotime($r['saida']) - strtotime($r['entrada'])) / 86400);
    return $r;
}

function vm_temporada(string $d): string {
    $y = (int)substr($d, 0, 4); $m = (int)substr($d, 5, 2);
    $a = $m >= 7 ? $y : $y - 1;
    return sprintf('%02d-%02d', $a % 100, ($a + 1) % 100);
}

function vm_log(string $casa, string $fonte, string $msg): void {
    vm_db()->prepare('INSERT INTO eventos (casa, fonte, mensagem, em) VALUES (?, ?, ?, ?)')->execute([$casa, $fonte, $msg, vm_agora()]);
}

function vm_estado(string $chave, ?array $valor = null): ?array {
    $db = vm_db();
    if ($valor !== null) {
        $db->prepare('INSERT INTO estado (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor')->execute([$chave, json_encode($valor, JSON_UNESCAPED_UNICODE)]);
        return $valor;
    }
    $s = $db->prepare('SELECT valor FROM estado WHERE chave = ?');
    $s->execute([$chave]);
    $v = $s->fetchColumn();
    return $v ? json_decode($v, true) : null;
}
