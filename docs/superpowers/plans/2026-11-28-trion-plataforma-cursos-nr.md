# Plataforma de Cursos de NR (Trion) – Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Plugin WordPress `trion-nr` que, sobre LearnDash + WooCommerce, controla presença em vídeo, aplica provas por módulo com questões geradas por IA e revisadas pelo tutor, e emite relatório de log e certificado assinados, com validação pública.

**Architecture:** O LearnDash cuida de cursos, ordem e progresso. O WooCommerce, com os plugins "LearnDash WooCommerce Integration", "Brazilian Market on WooCommerce" (campo CPF) e o gateway Asaas, cuida de venda e matrícula. Tudo o que é da Trion fica no plugin `trion-nr`. A lógica de regras fica em classes PHP puras (`src/Domain`), testadas com PHPUnit sem WordPress. O acesso a banco, LearnDash e WordPress fica em adaptadores finos, verificados no ambiente de homologação.

**Tech Stack:** PHP 8.1+ (alvo 8.3 na Hostinger), WordPress 6.x, LearnDash, WooCommerce, Composer, PHPUnit 11, Brain Monkey, TCPDF (`tecnickcom/tcpdf`: PDF, QR Code e assinatura PKCS#7), Anthropic PHP SDK (`anthropic-ai/sdk`), Bunny Stream (iframe + Player.js), libsodium.

**Spec:** `docs/superpowers/specs/2026-11-28-trion-plataforma-cursos-nr-design.md`

## Global Constraints

- Código do plugin em `trion-nr/` na raiz deste repositório. Namespace `Trion\Nr\`, PSR-4 em `trion-nr/src/`. Prefixo de tabelas `{$wpdb->prefix}trion_`. Prefixo de meta/opções `trion_`.
- Textos visíveis ao usuário em português do Brasil. Identificadores de código em inglês.
- Mapeamento LearnDash: **Curso = course · Módulo = lesson · Aula = topic com vídeo · Avaliação = topic com `trion_exam = 1`** (último topic do lesson). Os quizzes nativos do LearnDash não são usados.
- Aula concluída quando **≥ 95%** do vídeo foi assistido (`furthest_second` e `watched_seconds` ≥ 0,95 × duração).
- Padrões de prova (configuráveis por curso): `pass_percent = 70`, `max_attempts = 3`, `questions_per_exam = 10`, `minutes_per_question = 3` (só informativo).
- Nota do curso = média da maior nota aprovada de cada módulo, arredondada a 2 casas.
- Modelo de IA: `claude-opus-5-5`. Chave em `TRION_NR_ANTHROPIC_KEY` (wp-config.php). Nunca gravar a chave no banco.
- Segredos (senha do .pfx A1) cifrados com `sodium_crypto_secretbox` e chave `TRION_NR_SECRET_KEY` (wp-config.php, 32 bytes em base64).
- CPF exibido mascarado na validação pública: `079.***.***-03`.
- Certificado emitido é imutável. Correção = reemissão: o anterior vira `reissued`, e a reemissão **não** conta na cobrança.
- Cobrança: conta 1 por par (aluno, curso) com `source = 'platform'`, na data da primeira emissão.
- Sem custo por documento na assinatura: TCPDF + A1 do responsável técnico.

## Review Focus

1. **Aluno em 2x, pulando trechos ou com a aba em segundo plano:** a aula não pode concluir. O tempo contado é limitado pelo relógio do servidor entre batidas, e saltos à frente são rejeitados (Task 3).
2. **Duas abas ou dois navegadores da mesma conta ao mesmo tempo:** o tempo não pode somar em dobro. O delta é calculado contra `updated_at` do servidor, por (aluno, aula) (Task 3).
3. **Banco com menos questões aprovadas que `questions_per_exam`:** a prova mostra "Avaliação indisponível no momento" e não consome tentativa. O admin vê um aviso (Task 4).
4. **Aluno matriculado manualmente, sem CPF:** antes de emitir, a tela pede o CPF e o valida. Nunca sai certificado sem CPF (Task 8).
5. **IA devolvendo questão malformada** (≠ 4 alternativas, índice fora de 0–3, enunciado vazio) ou recusando: a questão é descartada e o tutor vê o motivo. Nada é salvo como aprovado (Task 5).

---

### Task 1: Esqueleto do plugin, tabelas e utilitários (CPF, IP, segredos)

**Files:**
- Create: `trion-nr/trion-nr.php`, `trion-nr/composer.json`, `trion-nr/phpunit.xml.dist`, `trion-nr/tests/bootstrap.php`
- Create: `trion-nr/src/Plugin.php`, `trion-nr/src/Install/Schema.php`
- Create: `trion-nr/src/Domain/Cpf.php`, `trion-nr/src/Support/Ip.php`, `trion-nr/src/Support/Secrets.php`
- Test: `trion-nr/tests/Unit/CpfTest.php`, `trion-nr/tests/Unit/SchemaTest.php`, `trion-nr/tests/Unit/SecretsTest.php`

**Interfaces:**
- Produces:
  - `Cpf::isValid(string $cpf): bool`, `Cpf::digits(string $cpf): string`, `Cpf::format(string $cpf): string`, `Cpf::mask(string $cpf): string`
  - `Ip::current(): string`: `REMOTE_ADDR`. Usa o 1º IP de `X-Forwarded-For` só se `TRION_NR_TRUST_PROXY === true`.
  - `Secrets::encrypt(string $plain): string` / `Secrets::decrypt(string $cipher): string` (base64 de nonce+cipher)
  - `Schema::sql(string $prefix, string $charset): string[]`: CREATE TABLE para:
    - `trion_watch_log` (id, user_id, course_id, topic_id, started_at, completed_at NULL, furthest_second, watched_seconds, duration_seconds, ip, updated_at; UNIQUE(user_id, topic_id))
    - `trion_questions` (id, lesson_id, status ENUM-like varchar 'draft'|'approved', stem TEXT, options LONGTEXT JSON, correct_index TINYINT, justification TEXT, source 'ai'|'manual', created_by, created_at)
    - `trion_attempts` (id, user_id, course_id, lesson_id, topic_id, question_ids JSON, answers JSON NULL, score DECIMAL(5,2) NULL, passed TINYINT NULL, started_at, finished_at NULL, ip)
    - `trion_certificates` (id, code UNIQUE, user_id, course_id, data LONGTEXT JSON, status 'valid'|'reissued', replaced_by NULL, source 'platform'|'formaseg', issued_at, student_ip, student_accepted_at, file_path)
  - `Plugin::boot(): void`: registra os hooks de todos os módulos. Ativação roda `dbDelta(Schema::sql(...))`.

- [ ] **Step 1: Criar `composer.json`**: require `php >=8.1`, `anthropic-ai/sdk`, `tecnickcom/tcpdf`. require-dev `phpunit/phpunit ^11`, `brain/monkey ^2`. Autoload PSR-4 `Trion\\Nr\\` → `src/`. Rodar `composer install` dentro de `trion-nr/`.
- [ ] **Step 2: Escrever os testes que falham**

```php
// CpfTest
self::assertTrue(Cpf::isValid('079.473.434-03'));
self::assertTrue(Cpf::isValid('07947343403'));
self::assertFalse(Cpf::isValid('111.111.111-11'));
self::assertFalse(Cpf::isValid('079.473.434-04'));
self::assertSame('079.473.434-03', Cpf::format('07947343403'));
self::assertSame('079.***.***-03', Cpf::mask('07947343403'));
// SchemaTest
$sql = implode("\n", Schema::sql('wp_', 'utf8mb4'));
foreach (['wp_trion_watch_log','wp_trion_questions','wp_trion_attempts','wp_trion_certificates'] as $t) self::assertStringContainsString("CREATE TABLE $t", $sql);
self::assertStringContainsString('UNIQUE KEY code (code)', $sql);
// SecretsTest (define TRION_NR_SECRET_KEY no bootstrap de teste)
self::assertSame('senha-pfx', Secrets::decrypt(Secrets::encrypt('senha-pfx')));
self::assertNotSame(Secrets::encrypt('x'), Secrets::encrypt('x'));
```

- [ ] **Step 3: Rodar** `cd trion-nr && vendor/bin/phpunit`. Esperado: FAIL (classes inexistentes).
- [ ] **Step 4: Implementar** `Cpf`, `Ip`, `Secrets`, `Schema`, `Plugin` e o cabeçalho do plugin em `trion-nr.php` (Plugin Name: Trion NR, Requires PHP: 8.1, carrega `vendor/autoload.php`, chama `Plugin::boot()`).
- [ ] **Step 5: Rodar** `vendor/bin/phpunit`. Esperado: PASS.
- [ ] **Step 6: Commit** `git commit -m "feat(trion-nr): esqueleto do plugin, tabelas e utilitários"`

---

### Task 2: Assinatura digital do PDF (verificação de risco)

O risco nº 2 do spec vem primeiro, porque a escolha da biblioteca de PDF depende dele.

**Files:**
- Create: `trion-nr/src/Pdf/PdfFactory.php`, `trion-nr/src/Pdf/PdfSigner.php`
- Test: `trion-nr/tests/Unit/PdfSignerTest.php`, fixture `trion-nr/tests/fixtures/test-a1.pfx` (autoassinado, senha `teste`, gerado com `openssl req -x509 ... && openssl pkcs12 -export`)

**Interfaces:**
- Produces:
  - `PdfFactory::landscapeA4(): \TCPDF` e `PdfFactory::portraitA4(): \TCPDF` (sem cabeçalho/rodapé padrão, fonte `helvetica`)
  - `PdfSigner::sign(\TCPDF $pdf, string $pfxPath, string $pfxPassword, array $visible = ['page'=>1,'x'=>0,'y'=>0,'w'=>0,'h'=>0], array $info = []): void`: lê o .pfx com `openssl_pkcs12_read` e chama `$pdf->setSignature(..., 2, $info)`, mais `setSignatureAppearance`. Lança `\RuntimeException('Certificado A1 inválido ou senha incorreta')` se a leitura falhar.
  - `PdfSigner::signerName(string $pfxPath, string $pfxPassword): string`: CN do certificado.

- [ ] **Step 1: Teste que falha**: gerar PDF de 1 página, assinar com a fixture e salvar com `Output('', 'S')`. Assert: contém `/ByteRange`, `/Type /Sig` e `adbe.pkcs7.detached`. Com senha errada, assert `expectException(\RuntimeException::class)`.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar** `PdfFactory` e `PdfSigner`.
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Verificação manual (registrar o resultado no PR):** quando houver um A1 real do responsável técnico, assinar um PDF de teste e enviar ao Validador do ITI (`validar.iti.gov.br`). Se **não** validar como ICP-Brasil, parar e avisar o dono do projeto: o plano B do spec (serviço de assinatura com API) muda a Task 8.
- [ ] **Step 6: Commit** `feat(trion-nr): assinatura PKCS#7 de PDF com certificado A1`

> Restrição encontrada: o TCPDF aplica **uma** assinatura por documento. Na v1, o certificado e o log são assinados digitalmente pelo **responsável técnico do curso** (configurável). Os demais instrutores aparecem com bloco visual (nome, formação e registro). Essa mudança em relação ao spec precisa ser confirmada com a Trion.

---

### Task 3: Player com controle de presença

**Files:**
- Create: `trion-nr/src/Domain/WatchTracker.php`, `trion-nr/src/Domain/WatchState.php`
- Create: `trion-nr/src/Repo/WatchLogRepository.php`, `trion-nr/src/Lms/LearnDashGateway.php`
- Create: `trion-nr/src/Player/BunnyEmbed.php`, `trion-nr/src/Player/PlayerController.php`, `trion-nr/assets/player.js`
- Test: `trion-nr/tests/Unit/WatchTrackerTest.php`, `trion-nr/tests/Unit/BunnyEmbedTest.php`

**Interfaces:**
- Consumes: `Ip::current()`, tabela `trion_watch_log`.
- Produces:
  - `WatchState` (readonly): `int $furthestSecond, int $watchedSeconds, int $durationSeconds, ?int $lastBeatAt, bool $completed`
  - `WatchTracker::beat(WatchState $s, int $position, int $duration, bool $visible, int $now): WatchState`. Regras:
    - `duration` fixado na 1ª batida.
    - Se `visible` e `position ≤ furthest + 20`: `watched += min(now − lastBeatAt, 20)` (0 na 1ª batida) e `furthest = max(furthest, position)`.
    - Posição além de `furthest + 20` é ignorada (salto).
    - `completed = furthest ≥ 0.95·duration && watched ≥ 0.95·duration`. Depois de `completed`, permanece `true`.
  - `WatchLogRepository::find(int $userId, int $topicId): ?WatchState`, `save(int $userId, int $courseId, int $topicId, WatchState $s, string $ip): void`, `forCourse(int $userId, int $courseId): array<int topicId, array{started_at,completed_at,watched_seconds,ip}>`
  - `LearnDashGateway::markTopicComplete(int $userId, int $topicId, int $courseId): void` (`learndash_process_mark_complete`), `courseIdOf(int $postId): int` (`learndash_get_course_id`), `courseSteps(int $courseId): array` (lessons → topics na ordem, com título), `enrolledAt(int $userId, int $courseId): ?int`, `lastActivity(int $userId, int $courseId): ?int`, `progressPercent(int $userId, int $courseId): float`.
  - REST `POST /wp-json/trion/v1/watch` `{topic_id, position, duration, visible}` → `{completed: bool, furthest: int}`. Exige usuário logado e matriculado (`sfwd_lms_has_access`) e nonce `wp_rest`.
  - `BunnyEmbed::url(string $libraryId, string $videoId, string $tokenKey, int $expires): string` → `https://iframe.mediadelivery.net/embed/{lib}/{video}?token={sha256(tokenKey.videoId.expires)}&expires={expires}`
  - Meta do topic: `trion_bunny_video_id`. Opções: `trion_bunny_library_id`, `trion_bunny_token_key`.

- [ ] **Step 1: Testes que falham** (`WatchTrackerTest`, vídeo de 600 s, batidas a cada 15 s):

```php
// assistir inteiro em 1x → completa
$s = new WatchState(0,0,0,null,false);
for ($t=0; $t<=600; $t+=15) $s = $tracker->beat($s, $t, 600, true, 1000+$t);
self::assertTrue($s->completed);
// salto: posição 300 logo após 15 → ignorado
$s2 = $tracker->beat($tracker->beat(new WatchState(0,0,0,null,false),0,600,true,0), 300, 600, true, 15);
self::assertSame(0, $s2->furthestSecond);
// 2x: posição avança 30 a cada 15 s de relógio → watched = metade → não completa
// (posições válidas até +20; o vídeo em 2x gera saltos de 30 → ignorados → furthest trava)
// aba oculta: visible=false nunca soma watched
// duas abas: batidas com o mesmo now não somam (delta 0)
$s3 = $tracker->beat($s, 600, 600, true, $s->lastBeatAt);
self::assertSame($s->watchedSeconds, $s3->watchedSeconds);
// teto de delta: batida 300 s depois soma só 20
```

  E `BunnyEmbedTest`: a URL contém `/embed/123/abc` e `token=` + `hash('sha256','KEYabc1700000000')`.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar** `WatchTracker`, `WatchState`, `BunnyEmbed`.
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Implementar os adaptadores**:
  - `WatchLogRepository` (`$wpdb`).
  - `LearnDashGateway`.
  - `PlayerController`: rota REST; filtro `the_content` que insere o iframe em topics com `trion_bunny_video_id`; filtro `learndash_mark_complete` que devolve `''` nesses topics enquanto não concluídos.
  - `assets/player.js` (Player.js do Bunny): batida a cada 15 s com `document.visibilityState === 'visible'`. Ao receber `completed: true`, mostra "Aula concluída. Avançar →" e recarrega a navegação.
- [ ] **Step 6: Verificação em homologação:** num topic com vídeo de teste, (a) arrastar a barra para frente não conclui; (b) assistir até o fim conclui e libera o próximo topic; (c) o botão "Marcar como concluído" do LearnDash não aparece antes.
- [ ] **Step 7: Commit** `feat(trion-nr): player Bunny com controle de presença`

---

### Task 4: Motor de avaliações por módulo

**Files:**
- Create: `trion-nr/src/Domain/ExamRules.php`, `trion-nr/src/Domain/ExamSettings.php`, `trion-nr/src/Domain/Grader.php`
- Create: `trion-nr/src/Repo/QuestionRepository.php`, `trion-nr/src/Repo/AttemptRepository.php`
- Create: `trion-nr/src/Exam/ExamService.php`, `trion-nr/src/Exam/ExamController.php`, `trion-nr/templates/exam.php`
- Test: `trion-nr/tests/Unit/ExamRulesTest.php`, `trion-nr/tests/Unit/GraderTest.php`, `trion-nr/tests/Unit/ExamServiceTest.php` (repositórios falsos em memória)

**Interfaces:**
- Consumes: `LearnDashGateway::markTopicComplete`, `Ip::current()`.
- Produces:
  - `ExamSettings` (readonly): `int $passPercent = 70, int $maxAttempts = 3, int $questionsPerExam = 10, int $minutesPerQuestion = 3`. `ExamSettings::forCourse(int $courseId): self` lê as metas `trion_pass_percent`, `trion_max_attempts`, `trion_questions_per_exam`, `trion_minutes_per_question`.
  - `ExamRules::attemptsLeft(int $used, int $max, int $extraGranted): int`
  - `Grader::score(array $questionIds, array $correctByQuestion, array $answers): float`: percentual com 2 casas. Resposta ausente = errada.
  - `QuestionRepository::approvedIds(int $lessonId): int[]`, `get(int $id): ?array`, `insertDraft(int $lessonId, array $q, string $source, int $userId): int`, `update(int $id, array $q): void`, `approve(int $id): void`, `delete(int $id): void`, `drafts(int $lessonId): array`, `countApproved(int $lessonId): int`
  - `AttemptRepository::start(...)`, `finish(int $attemptId, array $answers, float $score, bool $passed): void`, `countFinished(int $userId, int $topicId): int`, `bestPassing(int $userId, int $topicId): ?array{score,finished_at}`, `open(int $userId, int $topicId): ?array`
  - `ExamService::start(int $userId, int $topicId): array{status:'ok'|'unavailable'|'no_attempts'|'already_passed', attempt_id?:int, questions?:array}`: sorteia `questionsPerExam` IDs aprovados (`shuffle`) e embaralha as alternativas por tentativa (mapa guardado em `question_ids` JSON). Reaproveita a tentativa aberta, se houver.
  - `ExamService::submit(int $userId, int $attemptId, array $answers): array{score:float, passed:bool, attempts_left:int}`: aprovado → `markTopicComplete`.
  - `ExamService::courseGrade(int $userId, int $courseId): ?float`: média das `bestPassing` de cada topic de prova.
  - Meta de usuário `trion_extra_attempts_{topicId}` (int), concedida pelo admin.
  - Topic de avaliação: meta `trion_exam = 1`. `the_content` renderiza `templates/exam.php` (texto: "Tempo estimado: {N×3} minutos").

- [ ] **Step 1: Testes que falham**:

```php
self::assertSame(3, ExamRules::attemptsLeft(0, 3, 0));
self::assertSame(1, ExamRules::attemptsLeft(3, 3, 1));
self::assertSame(0, ExamRules::attemptsLeft(4, 3, 0));
self::assertSame(75.0, Grader::score([1,2,3,4], [1=>0,2=>1,3=>2,4=>3], [1=>0,2=>1,3=>2,4=>0]));
self::assertSame(0.0, Grader::score([1], [1=>2], []));
// ExamServiceTest (fakes): banco com 5 aprovadas e questionsPerExam=10 → status 'unavailable', nenhuma tentativa criada
// 70% passa, 69.99% não passa; aprovação chama markTopicComplete uma vez
// após 3 reprovações → start() devolve 'no_attempts'; com 1 extra concedida → 'ok'
// courseGrade: módulos com melhores notas 100, 75 → 87.5
```

- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar** `ExamRules`, `Grader`, `ExamSettings`, `ExamService` (depende das interfaces dos repositórios, para os fakes).
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Implementar** os repositórios `$wpdb`, `ExamController` (form POST com nonce e REST `/trion/v1/exam/{start|submit}`) e o template. Ao terminar, mostrar nota, "Aprovado"/"Reprovado" e as tentativas restantes. As respostas corretas **não** são exibidas. No perfil do usuário (admin), adicionar o campo "Tentativas extras" por avaliação, que grava `trion_extra_attempts_{topicId}`.
- [ ] **Step 6: Verificação em homologação:** prova com 10 questões aprovadas. Reprovar 3× bloqueia. O admin concede +1 tentativa e libera. Aprovar conclui o topic e libera o próximo módulo.
- [ ] **Step 7: Commit** `feat(trion-nr): avaliações por módulo`

---

### Task 5: Gerador de questões com IA e banco de questões (admin)

**Files:**
- Create: `trion-nr/src/Ai/QuestionGenerator.php`, `trion-nr/src/Ai/QuestionValidator.php`, `trion-nr/src/Ai/ClaudeClient.php`
- Create: `trion-nr/src/Admin/QuestionBankPage.php`, `trion-nr/assets/admin-questions.js`
- Test: `trion-nr/tests/Unit/QuestionValidatorTest.php`, `trion-nr/tests/Unit/QuestionGeneratorTest.php` (com `ClaudeClient` falso)

**Interfaces:**
- Consumes: `QuestionRepository::insertDraft/update/approve/delete/drafts/countApproved` (Task 4).
- Produces:
  - `ClaudeClient` (interface): `generate(string $system, array $userContent, array $jsonSchema): array{stop_reason:string, json:?array}`. A implementação `AnthropicClaudeClient` usa `new \Anthropic\Client(apiKey: TRION_NR_ANTHROPIC_KEY)` e `messages->create(model: 'claude-opus-5-5', maxTokens: 16000, system: ..., messages: [...], outputConfig: ['format' => ['type' => 'json_schema', 'schema' => $schema]])`, lendo o 1º bloco `text` com `json_decode`. Com `stopReason === 'refusal'`, devolve `json = null`.
    - Antes de implementar, conferir nos `examples/` do SDK PHP o nome dos parâmetros: `apiKey` no construtor e, em `->beta->messages->create`, `betas: ['server-side-fallback-2026-07-01']` + `fallbacks: 'default'` (fallback automático em caso de recusa). Se o binding existir, usar o endpoint beta com fallback. Se não, ficar no `messages->create` simples.
  - Schema JSON: `{questions: [{stem: string, options: string[], correct_index: integer, justification: string}]}`, `additionalProperties: false`, todos obrigatórios.
  - `QuestionValidator::validate(array $q): ?string`: motivo da rejeição ou `null`. Regras: `stem` não vazio, exatamente 4 `options` não vazias e distintas, `correct_index` inteiro de 0 a 3, `justification` não vazia.
  - `QuestionGenerator::generate(int $lessonId, string $materialText, ?string $pdfBase64, int $count, string $level, int $userId): array{created:int, rejected:array<string>}`. Salva válidas como `draft`/`ai`. `$count` limitado a 1–20. `$level ∈ {'basico','intermediario','avancado'}`. O PDF vai como bloco `document` base64 antes do texto.
  - Prompt de sistema (cópia fixa): "Você é um especialista em Segurança do Trabalho e elabora avaliações para cursos de Normas Regulamentadoras. Gere questões de múltipla escolha em português do Brasil usando EXCLUSIVAMENTE o material fornecido. Cada questão tem 4 alternativas, apenas 1 correta, alternativas plausíveis e sem 'todas/nenhuma das anteriores'. Inclua uma justificativa curta citando o trecho do material."
  - Página admin "Trion NR → Banco de questões": seleciona curso → módulo (lesson). Campo de texto para o material, upload de PDF (≤ 20 MB), quantidade, nível e botão "Gerar com IA". Embaixo, os rascunhos, cada um com editar, aprovar e excluir, mais "Nova questão manual". Mostra "N aprovadas / necessárias: questionsPerExam" com alerta se faltar.
  - Capability: `edit_courses` (tutor/admin LearnDash).

- [ ] **Step 1: Testes que falham**:

```php
self::assertNull($v->validate(['stem'=>'O que é SEP?','options'=>['a','b','c','d'],'correct_index'=>2,'justification'=>'x']));
self::assertNotNull($v->validate(['stem'=>'Q','options'=>['a','b','c'],'correct_index'=>0,'justification'=>'x']));
self::assertNotNull($v->validate(['stem'=>'Q','options'=>['a','b','c','d'],'correct_index'=>4,'justification'=>'x']));
self::assertNotNull($v->validate(['stem'=>'','options'=>['a','b','c','d'],'correct_index'=>0,'justification'=>'x']));
self::assertNotNull($v->validate(['stem'=>'Q','options'=>['a','a','c','d'],'correct_index'=>0,'justification'=>'x']));
// Generator com fake: 3 questões (1 inválida) → created=2, rejected tem 1 motivo; insertDraft chamado 2× com status draft
// fake com stop_reason 'refusal' → created=0, rejected=['A IA recusou gerar questões para este material.']
// count=50 → enviado ao prompt como 20
```

- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar** `QuestionValidator`, `QuestionGenerator` e a interface `ClaudeClient`.
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Implementar** `AnthropicClaudeClient` e `QuestionBankPage` + JS. Erros do SDK (`APIStatusException`) viram aviso no admin: "Falha ao gerar questões. Tente novamente em instantes."
- [ ] **Step 6: Verificação em homologação** com chave real: colar o texto do conteúdo programático da NR-10 SEP, pedir 10 questões e conferir que todas viram rascunho e que aprovar 10 libera a prova da Task 4.
- [ ] **Step 7: Commit** `feat(trion-nr): geração de questões com IA e banco de questões`

---

### Task 6: Configurações de curso e cadastro de instrutores

**Files:**
- Create: `trion-nr/src/Admin/InstructorPostType.php`, `trion-nr/src/Admin/CourseMetaBox.php`, `trion-nr/src/Admin/SettingsPage.php`
- Create: `trion-nr/src/Domain/CourseCertificateConfig.php`
- Test: `trion-nr/tests/Unit/CourseCertificateConfigTest.php`

**Interfaces:**
- Consumes: `Secrets` (Task 1), `PdfSigner::signerName` (Task 2).
- Produces:
  - CPT `trion_instructor` (só admin). Metas: `trion_display_name`, `trion_credentials` (texto multilinha, ex.: "Eng. Seg. do Trabalho\nEng. Mecatrônico\nTéc. em Eletrotécnica"), `trion_registry` ("CREA-SP: 5069379148"), `trion_document` (CPF), `trion_pfx_path` (arquivo em `wp-content/uploads/trion-private/` com `.htaccess` `Deny from all`), `trion_pfx_password` (cifrado). Ao salvar o .pfx, validar com `PdfSigner::signerName` e mostrar o nome lido.
  - Meta box no curso (`sfwd-courses`): `trion_full_title` (título no certificado), `trion_workload_hours` (int), `trion_syllabus` (texto, uma linha por item), `trion_observation`, `trion_instructor_ids` (int[]), `trion_signer_id` (responsável técnico que assina), e os 4 campos de `ExamSettings`.
  - `CourseCertificateConfig::fromMeta(array $meta): self` com `fullTitle, workloadHours, syllabus: string[], observation, instructorIds: int[], signerId: int`. Lança `\DomainException` com a lista do que falta (título, carga horária, conteúdo programático, ao menos 1 instrutor, signatário entre os instrutores).
  - Página "Trion NR → Configurações": razão social, CNPJ, endereço, logo (ID de mídia), texto de conformidade NR-1, texto de responsabilidade do log, biblioteca e token do Bunny. Valores iniciais copiados dos PDFs de exemplo (Trion Treinamentos e Serviços · CNPJ 66.770.964/0001-27 · R: Epitacio Pessoa, 4401, Barrocas, Mossoró/RN).

- [ ] **Step 1: Teste que falha**: meta completa → objeto com `syllabus` dividido por linhas (sem vazias). Sem carga horária → `DomainException` cuja mensagem contém "carga horária". Signatário fora de `instructorIds` → exceção.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar** `CourseCertificateConfig`.
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Implementar** o CPT, a meta box e a página de configurações. Na meta box, aviso vermelho se `CourseCertificateConfig::fromMeta` falhar.
- [ ] **Step 6: Commit** `feat(trion-nr): configurações de curso, instrutores e empresa`

---

### Task 7: Relatório de log (PDF)

**Files:**
- Create: `trion-nr/src/Report/LogReportData.php`, `trion-nr/src/Report/LogReportBuilder.php`, `trion-nr/src/Report/LogReportPdf.php`
- Test: `trion-nr/tests/Unit/LogReportBuilderTest.php`, `trion-nr/tests/Unit/LogReportPdfTest.php`

**Interfaces:**
- Consumes: `LearnDashGateway::courseSteps/enrolledAt/lastActivity/progressPercent` (Task 3), `WatchLogRepository::forCourse` (Task 3), `AttemptRepository::bestPassing` (Task 4), `ExamService::courseGrade` (Task 4), `PdfFactory`/`PdfSigner` (Task 2), instrutor signatário (Task 6).
- Produces:
  - `LogReportData` (readonly): `studentName, studentEmail, courseTitle, enrolledAt, status ('Inscrito'|'Concluído'), lastActivity, progressPercent, gradePercent, rows: list<array{name, questionnaire:string ('–' ou "{nome} questionário"), grade:string ('N/D' ou '100%'), completedAt:?int, watchedSeconds:?int, ip:?string}>, totalWatchedSeconds`
  - `LogReportBuilder::build(int $userId, int $courseId): LogReportData`: uma linha por topic, na ordem do curso.
  - `LogReportPdf::render(LogReportData $d, array $signer, string $responsibilityText): string` (bytes do PDF, retrato A4, assinado). Layout como o exemplo: cabeçalho, 5 cards, tabela "Nome | Questionário | Nota | Concluído | Tempo | IP", total de horas, bloco de assinatura e texto de responsabilidade.
  - Datas no formato "2 de junho de 2026 20:29" (`wp_date('j \d\e F \d\e Y H:i')`, locale pt_BR). Tempo como "12 min 30 s". Total como "38 h 12 min".

- [ ] **Step 1: Testes que falham**: com gateway e repositórios falsos (2 aulas concluídas com 754 s e 900 s, 1 prova com 75%, 1 aula pendente), `build()` → 3 linhas. A prova tem `questionnaire = 'Avaliação Módulo 1 questionário'` e `grade = '75%'`. A pendente tem `grade = 'N/D'` e `completedAt = null`. `totalWatchedSeconds = 1654`. `render()` devolve string que começa com `%PDF` e contém `/ByteRange` (fixture A1 da Task 2).
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Comparação visual:** gerar o PDF de um aluno de homologação e comparar lado a lado com `Log_Aluno_NR-10-Complementar-SEP_2026-06-16.pdf`.
- [ ] **Step 6: Commit** `feat(trion-nr): relatório de log em PDF`

---

### Task 8: Emissão do certificado

**Files:**
- Create: `trion-nr/src/Certificate/CertificateCode.php`, `trion-nr/src/Certificate/CertificateSnapshot.php`, `trion-nr/src/Certificate/IssueService.php`
- Create: `trion-nr/src/Certificate/CertificatePdf.php`, `trion-nr/src/Repo/CertificateRepository.php`
- Create: `trion-nr/src/Certificate/StudentCertificatePage.php`, `trion-nr/templates/certificate-accept.php`
- Test: `trion-nr/tests/Unit/CertificateCodeTest.php`, `trion-nr/tests/Unit/IssueServiceTest.php`, `trion-nr/tests/Unit/CertificatePdfTest.php`

**Interfaces:**
- Consumes: `Cpf` (Task 1), `CourseCertificateConfig` (Task 6), `LearnDashGateway` (Task 3), `PdfSigner` (Task 2), `LogReportBuilder` (Task 7).
- Produces:
  - `CertificateCode::generate(): string`: formato `TRN-XXXX-XXXX` com alfabeto `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` e `random_int`.
  - `CertificateSnapshot` (readonly, `toArray()`/`fromArray()`): `studentName, cpf (só dígitos), courseFullTitle, enrolledAt, completedAt, workloadHours, syllabus[], observation, instructors[{name, credentials[], registry, document}], signerId, company{name, cnpj, address, logoPath}, studentIp, studentAcceptedAt, complianceText`.
  - `IssueService::eligibility(int $userId, int $courseId): array{ok:bool, reason?:'not_completed'|'missing_cpf'|'config_incomplete'|'already_issued'}`: curso concluído no LearnDash (`learndash_course_completed`) e todas as provas aprovadas.
  - `IssueService::issue(int $userId, int $courseId, string $studentName, string $cpf, string $ip, int $now): string` (código): valida CPF (`\InvalidArgumentException('CPF inválido')`), grava `trion_cpf` no usuário se faltar, monta o snapshot, gera e assina o PDF, salva em `uploads/trion-private/certificates/{code}.pdf`, insere com `status 'valid'` e `source 'platform'`.
  - `IssueService::reissue(int $certificateId, array $overrides, int $adminId): string`: novo código. O antigo vira `reissued` com `replaced_by`. A reemissão é gravada com `data.reissue_of`.
  - `CertificatePdf::render(CertificateSnapshot $s, string $validationUrl, array $signer): string`: paisagem, 2 páginas, layout do PDF de exemplo. QR Code com `write2DBarcode($validationUrl, 'QRCODE,M', ...)` na página 2. Assinatura do aluno: "Assinado eletronicamente por {nome} · IP {ip} · {dd/mm/aaaa HH:ii}".
  - Página do aluno `/meus-certificados` (shortcode `[trion_certificados]`): lista os cursos com status. Para os elegíveis, abre o formulário `certificate-accept.php` com nome completo (pré-preenchido), CPF (pré-preenchido de `billing_cpf`/`trion_cpf`) e o checkbox: "Declaro que assisti integralmente às aulas e realizei pessoalmente as avaliações deste curso." Mostra botões de download do certificado e do log (links com nonce que fazem stream do arquivo privado).

- [ ] **Step 1: Testes que falham**:

```php
self::assertMatchesRegularExpression('/^TRN-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/', CertificateCode::generate());
// IssueServiceTest (fakes):
// curso não concluído → eligibility reason 'not_completed'
// concluído, sem CPF salvo → eligibility ok (CPF é pedido no formulário); issue() com '111.111.111-11' → InvalidArgumentException
// issue() válido → repo recebe snapshot com cpf '07947343403', workloadHours 40, studentIp, status 'valid', source 'platform'
// segunda chamada issue() → reason 'already_issued'
// reissue() → antigo status 'reissued', replaced_by = novo id, novo data.reissue_of = id antigo
// CertificatePdfTest: render() começa com %PDF, contém '/ByteRange' e tem 2 páginas (contar '/Type /Page' ≠ '/Pages')
```

- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Implementar** `StudentCertificatePage` e os downloads. Na tela de alunos do admin, botões "Gerar log", "Ver certificado" e "Reemitir" (corrigir nome/CPF).
- [ ] **Step 6: Comparação visual** com o certificado de exemplo e leitura do QR Code com o celular.
- [ ] **Step 7: Commit** `feat(trion-nr): emissão e reemissão de certificados`

---

### Task 9: Validação pública e importação dos certificados antigos

**Files:**
- Create: `trion-nr/src/Validation/ValidationPage.php`, `trion-nr/templates/validation.php`
- Create: `trion-nr/src/Cli/ImportLegacyCommand.php`, `trion-nr/src/Domain/LegacyCsvParser.php`
- Test: `trion-nr/tests/Unit/LegacyCsvParserTest.php`, `trion-nr/tests/Unit/ValidationViewTest.php`

**Interfaces:**
- Consumes: `CertificateRepository::findByCode(string $code): ?array` (adicionar aqui), `Cpf::mask`.
- Produces:
  - Rewrite `^validar/?$` (formulário) e `^validar/([A-Za-z0-9-]+)/?$`. Código normalizado para maiúsculas.
  - `ValidationPage::view(?array $cert): array{state:'valid'|'reissued'|'not_found', name?, cpfMasked?, course?, hours?, enrolledAt?, completedAt?, issuedAt?, replacementCode?}`. Para `reissued`: "Este certificado foi substituído pelo certificado {código}". Página com `noindex` e limite de 30 consultas/minuto por IP (transient).
  - `LegacyCsvParser::parse(string $csv): array{rows: list<array>, errors: list<string>}`. Colunas: `codigo;nome;cpf;curso;carga_horaria;data_conclusao(dd/mm/aaaa)`, separador `;`, UTF-8.
  - `wp trion import-legacy <arquivo.csv> [--dry-run]` insere com `source 'formaseg'` e `status 'valid'`, sem PDF. Códigos já existentes são pulados e informados.

- [ ] **Step 1: Testes que falham**: `view(null)['state'] === 'not_found'`. Válido → `cpfMasked === '079.***.***-03'`. Reemitido → `replacementCode` preenchido. Parser: linha com CPF inválido entra em `errors` com o número da linha. Data `25/07/2026` → timestamp do dia.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Implementar** a página, o template e o comando WP-CLI. Rodar `wp rewrite flush` na ativação.
- [ ] **Step 6: Commit** `feat(trion-nr): validação pública e importação de certificados antigos`

---

### Task 10: Relatório mensal de cobrança e CPF na compra

**Files:**
- Create: `trion-nr/src/Billing/MonthlyReport.php`, `trion-nr/src/Admin/BillingPage.php`, `trion-nr/src/Checkout/CpfSync.php`
- Test: `trion-nr/tests/Unit/MonthlyReportTest.php`

**Interfaces:**
- Consumes: `CertificateRepository` (adicionar `issuedBetween(int $from, int $to): array`).
- Produces:
  - `MonthlyReport::count(array $certificates): array{billable:int, reissues:int, legacy:int, rows: list<array{code, student, course, issued_at}>}`. Faturável = `source 'platform'` **e** sem `data.reissue_of`.
  - Página "Trion NR → Cobrança": seletor de mês, total faturável × R$ 12,00 (valor em opção `trion_price_per_certificate`, padrão `12.00`) e exportação CSV.
  - `CpfSync`: no `woocommerce_order_status_completed`, copia `billing_cpf` do pedido para a meta `trion_cpf` do usuário, se vazia.

- [ ] **Step 1: Teste que falha**: entrada com 3 da plataforma (1 delas reemissão) e 2 antigas → `billable = 2`, `reissues = 1`, `legacy = 2`.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Implementar** `BillingPage` e `CpfSync`.
- [ ] **Step 6: Commit** `feat(trion-nr): relatório mensal de certificados para cobrança`

---

### Task 11: Montagem do site, curso piloto e aceite

Não há código novo. Esta é a checklist de implantação, executada em homologação e depois em produção. Pré-requisitos da Trion: licença LearnDash, conta Bunny Stream, conta Asaas, A1 do responsável técnico, domínio e vídeos originais.

- [ ] **Step 1:** Hostinger: criar o site de homologação (subdomínio) com PHP 8.3 e SSL. Em `wp-config.php`, definir `TRION_NR_ANTHROPIC_KEY`, `TRION_NR_SECRET_KEY` (`base64_encode(random_bytes(32))`) e, se houver proxy/CDN, `TRION_NR_TRUST_PROXY`.
- [ ] **Step 2:** Instalar LearnDash (com progressão linear ligada), WooCommerce, LearnDash WooCommerce Integration, Brazilian Market on WooCommerce (CPF obrigatório), gateway Asaas (PIX, cartão, boleto) e um tema leve. Gerar `trion-nr.zip` com `composer install --no-dev` e instalar.
- [ ] **Step 3:** Páginas: vitrine (lista de produtos-curso), página de cada curso, `/meus-certificados`, Política de Privacidade (LGPD) e Termos, ligados ao checkout do WooCommerce.
- [ ] **Step 4:** Cadastrar o piloto **NR-10 SEP**: instrutores (Frederico A. de Oliveira e Lucas P. Gobbo), metas do curso (40 h, conteúdo programático e observação do PDF de exemplo), vídeos no Bunny e banco de questões gerado e aprovado.
- [ ] **Step 5: Aceite ponta a ponta:** compra com PIX em sandbox → matrícula automática → tentar pular vídeo (bloqueado) → concluir aulas → reprovar e aprovar prova → concluir → aceitar declaração → baixar certificado e log → abrir o QR e ver "válido" → conferir a assinatura no Validador do ITI → aparece 1 na página de Cobrança.
- [ ] **Step 6:** Produção: repetir os Steps 1–4 no domínio final. Importar o CSV de certificados da Formaseg (`wp trion import-legacy`). Mudar o checkout para o modo produção.
- [ ] **Step 7: Commit** de qualquer ajuste e tag `v1.0.0`.
