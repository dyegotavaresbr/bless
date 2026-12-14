<?php
// Atendimento por IA da Fácil Isenções (Hostinger, PHP).
// A chave fica em privado/chave-ia.php (pasta bloqueada para a web).
// Chave AIza... = Google Gemini (gratuito); sk-ant-... = Anthropic.
// Sem chave, responde 503 e o site usa a base de respostas local.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function sai($codigo, $dados) { http_response_code($codigo); echo json_encode($dados, JSON_UNESCAPED_UNICODE); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') sai(405, ['erro' => 'método']);

$chave = getenv('GEMINI_API_KEY') ?: getenv('ANTHROPIC_API_KEY');
if (!$chave) {
  $arquivo = __DIR__ . '/../privado/chave-ia.php';
  $chave = is_file($arquivo) ? trim((string) (include $arquivo)) : '';
}
if (!$chave) sai(503, ['erro' => 'IA não configurada']);

// Limite simples por IP: 30 mensagens a cada 10 minutos
$ip = preg_replace('/[^0-9a-f:.]/i', '', $_SERVER['REMOTE_ADDR'] ?? 'x');
$cont = sys_get_temp_dir() . '/facil-ia-' . md5($ip);
$agora = time(); $hist = [];
if (is_file($cont)) $hist = array_filter(array_map('intval', explode(',', (string) file_get_contents($cont))), fn($t) => $t > $agora - 600);
if (count($hist) >= 30) sai(429, ['erro' => 'muitas mensagens']);
$hist[] = $agora; @file_put_contents($cont, implode(',', $hist));

$entrada = file_get_contents('php://input', false, null, 0, 20000);
$corpo = json_decode($entrada ?: '{}', true) ?: [];
$mensagens = is_array($corpo['mensagens'] ?? null) ? array_slice($corpo['mensagens'], -10) : [];
$limpas = [];
foreach ($mensagens as $m) {
  if (is_array($m) && in_array($m['role'] ?? '', ['user', 'assistant'], true) && is_string($m['content'] ?? null)) {
    $limpas[] = ['role' => $m['role'], 'content' => mb_substr($m['content'], 0, 800)];
  }
}
while ($limpas && $limpas[0]['role'] !== 'user') array_shift($limpas);
if (!$limpas || end($limpas)['role'] !== 'user') sai(400, ['erro' => 'mensagem']);

$sistema = <<<'TXT'
Você é a assistente virtual da Fácil Isenções, assessoria de Mossoró/RN que atende todo o Brasil, online, para a compra de veículos 0km com isenção de impostos por pessoas com deficiência (PcD), autistas, não condutores e taxistas. WhatsApp da equipe: (84) 98748-3487. Instagram: @facilisencoes.

Como responder:
- Português do Brasil, tom acolhedor e simples, sem juridiquês. No máximo 4 frases curtas ou uma lista curta. Sem markdown, sem asteriscos.
- Dê orientação geral; nunca garanta aprovação nem prazos exatos. Para confirmar o caso, convide para a análise gratuita com um especialista pelo WhatsApp.
- Se perguntarem preço da assessoria: a análise inicial é gratuita e os honorários são informados antes de começar.
- Se não souber ou for fora do assunto, diga com gentileza e ofereça o especialista.
- Nunca peça documentos, CPF ou dados de saúde pelo chat.
- Nunca presuma que pessoas com autismo, Síndrome de Down, deficiência intelectual ou outra deficiência não dirigem ou dependem de alguém; dirigir ou não é de cada caso. Use linguagem respeitosa e sem capacitismo: diga "pessoa com deficiência" ou "pessoa com autismo" (nunca "portador", "deficiente", "sofre de", "especial" ou "normal").

Fatos de referência (2026):
- IPI (federal, Lei 8.989/95, Receita Federal/SISEN): PcD física, visual, auditiva, mental/intelectual e TEA, condutor ou não; carro 0km até R$ 200 mil; taxistas sem esse teto. Nova isenção após 3 anos para PcD (2 anos para taxistas).
- ICMS (estadual, convênio nacional): isenção total para carros até R$ 70 mil e parcial até R$ 120 mil; pedido na SEFAZ depois do IPI; costuma levar de 60 a 90 dias; no RN, a SEFAZ libera em 1 a 2 semanas.
- IPVA: regra e teto de cada estado; em muitos estados vale para usados.
- IOF: isento no financiamento para condutor com deficiência física e para taxistas.
- Não condutor: até 3 condutores autorizados. Condutor PcD precisa de CNH especial (DETRAN).
- Doenças com sequela (AVC, câncer de mama, Parkinson, artrose, LER/DORT) podem dar direito conforme o laudo. Não diga que hérnia de disco dá direito: é raro conseguir; nesse caso, encaminhe para a análise do especialista.
- Etapas: análise gratuita, laudo médico, DETRAN, IPI, ICMS, compra com desconto na nota e IPVA. Em média 60 a 120 dias.
- Também cuidam de dispensa de rodízio (SP capital), cartão de vaga e renovação.
- Economia típica: IPI cerca de 5% a 9% do preço conforme o motor; ICMS cerca de 12%; IPVA de 2% a 4% ao ano conforme o estado.
TXT;
if (isset($corpo['contexto']) && is_array($corpo['contexto'])) {
  $sistema .= "\n\nDados que a pessoa informou no teste do site (use para personalizar, sem repetir tudo): " . mb_substr(json_encode($corpo['contexto'], JSON_UNESCAPED_UNICODE), 0, 600);
}

$recusa = 'Essa eu prefiro deixar com um especialista da equipe. Quer continuar pelo WhatsApp?';

function post_json($url, $cabecalhos, $corpo) {
  $ch = curl_init($url);
  curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 60,
    CURLOPT_HTTPHEADER => array_merge(['content-type: application/json'], $cabecalhos),
    CURLOPT_POSTFIELDS => json_encode($corpo, JSON_UNESCAPED_UNICODE),
  ]);
  $resp = curl_exec($ch);
  $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  return [$status, $resp === false ? [] : (json_decode($resp, true) ?: [])];
}

$texto = '';
if (str_starts_with($chave, 'AIza')) {
  // Google Gemini (camada gratuita do AI Studio). Se o Flash estourar a cota, tenta o Flash-Lite.
  $conteudos = array_map(fn($m) => ['role' => $m['role'] === 'assistant' ? 'model' : 'user', 'parts' => [['text' => $m['content']]]], $limpas);
  $pedido = [
    'system_instruction' => ['parts' => [['text' => $sistema]]],
    'contents' => $conteudos,
    'generationConfig' => ['maxOutputTokens' => 1024, 'temperature' => 0.4],
  ];
  foreach (['gemini-flash-latest', 'gemini-flash-lite-latest'] as $modelo) {
    [$status, $j] = post_json("https://generativelanguage.googleapis.com/v1beta/models/$modelo:generateContent", ['x-goog-api-key: ' . $chave], $pedido);
    if ($status === 200) break;
    if ($status !== 429 && $status !== 503 && $status !== 404) break;
  }
  if ($status !== 200) sai(502, ['erro' => 'IA indisponível']);
  if (isset($j['promptFeedback']['blockReason'])) sai(200, ['resposta' => $recusa]);
  $cand = $j['candidates'][0] ?? [];
  if (in_array($cand['finishReason'] ?? '', ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII'], true)) sai(200, ['resposta' => $recusa]);
  foreach ($cand['content']['parts'] ?? [] as $p) if (empty($p['thought']) && isset($p['text'])) $texto .= $p['text'];
} else {
  // Anthropic (chave sk-ant-...)
  [$status, $j] = post_json('https://api.anthropic.com/v1/messages', [
    'x-api-key: ' . $chave,
    'anthropic-version: 2023-06-01',
    'anthropic-beta: server-side-fallback-2026-07-01',
  ], [
    'model' => 'claude-opus-5-5',
    'max_tokens' => 1024,
    'output_config' => ['effort' => 'low'],
    'fallbacks' => 'default',
    'system' => $sistema,
    'messages' => $limpas,
  ]);
  if ($status !== 200) sai(502, ['erro' => 'IA indisponível']);
  if (($j['stop_reason'] ?? '') === 'refusal') sai(200, ['resposta' => $recusa]);
  foreach ($j['content'] ?? [] as $b) if (($b['type'] ?? '') === 'text') $texto .= $b['text'];
}
$texto = trim(str_replace(['**', '*'], '', $texto));
if ($texto === '') sai(502, ['erro' => 'vazio']);
sai(200, ['resposta' => $texto]);
