# Plataforma de Cursos de NR – Trion Treinamentos

**Data:** 28/11/2026
**Cliente:** Trion Treinamentos e Serviços (Mossoró/RN)
**Desenvolvedor:** Bless Tecnologia
**Status:** rascunho para aprovação

Legenda: itens marcados **[decisão Bless]** são propostas do desenvolvedor, ainda não validadas com a Trion. Itens marcados **[confirmar com Trion]** dependem de resposta do cliente.

---

## 1. Por que este projeto existe

A Trion vende cursos de Normas Regulamentadoras (NR-10, NR-10 SEP, NR-06, NR-35, Combate a Incêndio, Primeiros Socorros etc.) a distância. Hoje os cursos rodam na **Formaseg**, que hospeda e emite os certificados, cobrando **R$ 200/mês + R$ 30 por certificado**. Com ~50 certificados/mês, isso dá **~R$ 1.700/mês (~R$ 20.400/ano)**.

O conteúdo (vídeos, aulas, provas) **pertence à Trion**. O objetivo é ter uma plataforma própria que faça o mesmo que a Formaseg faz hoje, com custo bem menor, e acrescente a geração de provas com IA.

**Sucesso =** a Trion vende, entrega e certifica seus cursos em plataforma própria, com certificado e relatório de log válidos perante a NR-1, pagando menos da metade do custo atual.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- Vitrine pública com todos os cursos, cada um com preço e página de venda próprios.
- Compra online (PIX, cartão, boleto) com matrícula automática após o pagamento.
- Área do aluno com cursos em módulos e aulas em vídeo, com progresso.
- Bloqueio de avanço sem assistir ao vídeo completo, e registro de tempo/atividade.
- Avaliação ao fim de cada módulo, com questões geradas por IA e **revisadas/aprovadas pelo tutor** antes de irem ao ar.
- Ao concluir o curso: **relatório de log** em PDF (modelo atual) e **certificado** em PDF com dados do aluno, assinaturas e QR Code de validação.
- Página pública de validação de certificados.
- Painel administrativo para cursos, alunos, instrutores, vendas e contagem de certificados emitidos.

**Não-objetivos (fora da v1)**
- App mobile nativo (o site deve ser responsivo, mas sem app).
- Produção ou edição dos vídeos.
- Fórum, chat ao vivo ou aulas ao vivo.
- Venda da plataforma a outras escolas (multi-empresa).
- Transcrição automática dos vídeos para a IA (pode vir depois; ver seção 6.4).

**Anti-objetivos (seria fracasso mesmo funcionando)**
- Custo mensal total igual ou maior que o da Formaseg.
- Certificado que não atenda à NR-1 (Anexo II), ou que possa ser emitido sem o aluno ter cumprido aulas e provas.
- Prova publicada pela IA sem revisão humana do tutor.
- Trion dependente do desenvolvedor para tarefas do dia a dia (cadastrar curso, aula, preço, matricular aluno).

## 3. Restrições

- **Custo de infraestrutura:** alvo de **~R$ 300/mês**, pago diretamente pela Trion, em contas no nome dela. **[decisão Bless]**
- **Normativo:** NR-1, Anexo II (capacitação em EaD/semipresencial). Os requisitos exatos do certificado, do registro de acesso e da avaliação devem ser validados com o responsável técnico da Trion (Eng. Lucas P. Gobbo). **[confirmar com Trion]**
- **LGPD:** a plataforma guarda CPF, e-mail, IP e histórico do aluno. Precisa de política de privacidade, termo de aceite no cadastro e acesso restrito aos dados.
- **Prazo:** ~8 a 10 semanas até o piloto (seção 9).
- **Orçamento de desenvolvimento:** R$ 6.000 (modelo comercial na seção 10).

## 4. Abordagens consideradas

| Abordagem | Custo dev. | Infra/mês | Retorno p/ Trion (50 cert./mês) | Situação |
|---|---|---|---|---|
| **A. WordPress + LearnDash + plugin próprio** | baixo | ~R$ 300 | ~7,5 meses | **Escolhida** |
| B. Plataforma própria do zero | R$ 40–90 mil | ~R$ 300–900 | vários anos | Descartada: não se paga nesse volume |
| C. Plataforma pronta (Hotmart, Curseduca etc.) | baixo | mensalidade + taxa | — | Descartada: troca uma mensalidade por outra e não oferece log/certificado no padrão nem prova com IA |

**Por que A:** é a que elimina mais rápido o custo da Formaseg. O LearnDash já tem cursos, módulos, aulas, questionários e progresso prontos, e o relatório de log atual da Trion segue exatamente o padrão dele, então alunos e fiscalização reconhecem o formato. O desenvolvimento se concentra no que é específico da Trion. Se no futuro o volume crescer muito, os dados podem ser migrados para uma plataforma própria.

## 5. Arquitetura (pilha técnica)

| Peça | Escolha | Observação |
|---|---|---|
| Hospedagem | Hostinger (plano WordPress/Business ou Cloud) **[decisão Bless]** | Conta da Trion |
| CMS | WordPress | |
| Cursos (LMS) | LearnDash (licença anual) | |
| Loja/checkout | WooCommerce + integração LearnDash | Cada curso = 1 produto |
| Pagamento | Asaas (PIX, cartão, boleto) **[decisão Bless]** | Alternativa: Mercado Pago |
| Vídeo | Panda Video ou Bunny Stream, com proteção contra download e API de eventos do player | Escolha final na implementação, por preço e API |
| IA das provas | API da Anthropic (Claude) | Custo estimado R$ 20–100/mês |
| PDFs | Geração no servidor (PHP) | Log e certificado |
| Assinatura dos instrutores | Certificado digital ICP-Brasil **A1** de cada instrutor, assinatura automática do PDF (PAdES) | Ver risco na seção 11 |
| Código próprio | **Plugin `trion-nr`** (WordPress), versionado neste repositório | Tudo que é específico da Trion fica nele |

**Estimativa de infraestrutura mensal:** hospedagem R$ 30–80 · LearnDash ~R$ 90 (licença anual diluída) · vídeo R$ 50–150 · IA R$ 20–100 · A1 dos instrutores ~R$ 35 (diluído) · taxas do Asaas por venda (variável, cobradas na transação). **Total ≈ R$ 250–450/mês**, a confirmar com cotações.

## 6. Funcionalidades

### 6.1 Vitrine e venda
- Página inicial com a lista de cursos: nome, NR, carga horária, preço e botão de compra.
- Página de cada curso: descrição, conteúdo programático, carga horária, instrutores e responsáveis técnicos, preço, botão "Comprar".
- Checkout com cadastro: nome completo, **CPF (obrigatório e validado)**, e-mail, telefone, senha e aceite dos termos e da política de privacidade.
- Pagamento aprovado → matrícula automática + e-mail de boas-vindas com o acesso.
- Cupons de desconto (nativo do WooCommerce).
- O admin pode **matricular alunos manualmente**, para vendas feitas fora do site (por exemplo, empresa que compra para funcionários). **[decisão Bless]**

### 6.2 Área do aluno
- "Meus cursos" com o progresso (%) de cada curso.
- Curso → módulos → aulas (vídeo + material de apoio opcional em PDF) → avaliação do módulo.
- **Ordem obrigatória:** a aula seguinte só libera quando a anterior é concluída. A avaliação do módulo só libera quando todas as aulas do módulo estão concluídas.
- Ao concluir, botões para baixar o **certificado** e o **relatório de log**.

### 6.3 Player e controle de presença
- O vídeo não pode ser adiantado além do ponto mais distante já assistido (bloqueio de "pular").
- A aula só é marcada como concluída quando ≥ 95% do vídeo foi assistido. **[decisão Bless]**
- Registrar por aula: início, conclusão, tempo efetivamente assistido e IP.
- Pausar a contagem quando a aba fica oculta. **[decisão Bless]**
- O tempo total registrado aparece no log como evidência de cumprimento da carga horária.

### 6.4 Avaliações com IA (diferencial)
**Fluxo do tutor:**
1. No painel, o tutor abre o módulo e envia o material de base: texto da apostila, PDF ou anotações. **[decisão Bless: a v1 usa material enviado pelo tutor, sem transcrição dos vídeos]**
2. Escolhe a quantidade de questões (ex.: 10) e o nível.
3. A IA gera **questões de múltipla escolha** (4 alternativas, 1 correta, com justificativa) baseadas apenas nesse material.
4. O tutor revisa: edita, exclui, gera mais ou cria manualmente.
5. Só depois da aprovação do tutor as questões entram no banco do módulo.

**Regras da prova (padrões propostos, configuráveis por curso):** **[confirmar com Trion]**
- Sorteio de N questões do banco do módulo, com ordem embaralhada.
- Nota mínima de **70%**.
- Até **3 tentativas**. Se esgotar, o tutor pode liberar novas tentativas.
- Tempo de referência de 3 minutos por questão (texto já usado no log atual).
- Registro de cada tentativa: data/hora, nota, IP.
- Nota final do curso = média das avaliações.

### 6.5 Relatório de log (PDF)
Segue o modelo atual da Trion (`Log_Aluno_NR-10-Complementar-SEP`):
- Cabeçalho: nome e e-mail do aluno e nome do curso.
- Cards: data de inscrição, status, última atividade, progresso (%), nota (%).
- Tabela com **todas** as aulas e avaliações: nome, questionário, nota, data/hora de conclusão.
- **Acréscimos [decisão Bless]:** tempo assistido por aula, IP e total de horas registradas.
- Bloco de assinatura digital do responsável técnico.
- Texto final de responsabilidade (o mesmo do modelo atual).
- Pode ser gerado a qualquer momento pelo admin, e pelo aluno ao concluir o curso.

### 6.6 Certificado (PDF)
Segue o modelo atual (2 páginas, paisagem):
- **Página 1:** "CERTIFICADO", dados da Trion (razão social, CNPJ, endereço, logo), nome e CPF do aluno, nome completo do curso, data de matrícula, data de conclusão, carga horária. Assinaturas: instrutores/responsáveis técnicos (nome, formação, registro CREA/COREN) com carimbo de assinatura digital ICP-Brasil, e aluno com assinatura eletrônica (nome + IP + data/hora).
- **Página 2:** conteúdo programático do curso, observação normativa (ex.: parte prática presencial da NR-10 SEP), texto de conformidade com a NR-1, Anexo II, e **QR Code** que leva à página de validação.
- **Assinatura do aluno:** ao concluir o curso, o aluno confirma seus dados e aceita uma declaração de que assistiu ao curso. O sistema registra nome, IP e data/hora. **[decisão Bless]**
- Cada certificado recebe um **código único**. Depois de emitido, os dados ficam congelados. Para corrigir um erro, o admin reemite e a versão anterior fica registrada.
- Instrutores, carga horária, conteúdo programático e observação são configurados **por curso** no admin.

### 6.7 Validação pública
- Página `/validar` com campo para o código. O QR Code abre `/validar/<código>` direto.
- Mostra: nome do aluno, CPF mascarado (`079.***.***-03`), curso, carga horária, datas e situação (válido/reemitido).

### 6.8 Painel administrativo (Trion)
- Cursos, módulos, aulas, preços: via LearnDash/WooCommerce.
- Instrutores/responsáveis técnicos: nome, formação, registro, certificado A1.
- Alunos: busca, matrícula manual, progresso, liberação de tentativas, geração de log e certificado.
- Banco de questões com o gerador por IA (6.4).
- **Relatório mensal de certificados emitidos**, que serve de base para a cobrança da Bless (seção 10).
- Relatório de vendas (nativo do WooCommerce).

## 7. Dados registrados por aluno
CPF, nome, e-mail, telefone, data de matrícula, origem da matrícula (compra ou manual), eventos de aula (início, fim, segundos assistidos, IP), tentativas de prova (data, nota, IP), data de conclusão, código do certificado, aceite dos termos (data e IP).

## 8. Migração da Formaseg
1. Trion obtém os **arquivos originais dos vídeos** e os materiais de cada curso. **[confirmar com Trion: os vídeos estão disponíveis fora da Formaseg?]**
2. Cadastro dos cursos na nova plataforma, começando por um **curso piloto: NR-10 SEP**.
3. Novas vendas passam para a plataforma nova. Alunos em andamento terminam na Formaseg, que é mantida só até eles concluírem.
4. **Certificados antigos:** os QR Codes já emitidos apontam para a Formaseg. Pedir à Formaseg a exportação da lista de certificados, para importar na página de validação nova, e verificar por quanto tempo a validação antiga continua no ar depois do cancelamento. **[confirmar com Trion]**

## 9. Etapas e prazos (estimativa)

| Semana | Entrega |
|---|---|
| 1–2 | Hospedagem, WordPress, LearnDash, WooCommerce + Asaas, tema e vitrine |
| 3–4 | Player com bloqueio e registro de presença; curso piloto NR-10 SEP cadastrado |
| 5–6 | Gerador de provas com IA e regras das avaliações |
| 6–7 | Relatório de log, certificado com assinaturas e página de validação |
| 8 | Testes completos com aluno real (compra → curso → certificado) |
| 9–10 | Ajustes, cadastro dos demais cursos pela Trion (com apoio), virada |

## 10. Modelo comercial (modelo 2: por certificado)
- **Desenvolvimento:** R$ 6.000 (sugestão: 50% na assinatura do contrato, 50% na entrega do piloto). **[decisão Bless]**
- **Recorrente:** **R$ 12 por certificado emitido**, apurado pelo relatório mensal do painel e faturado mensalmente.
- **Incluído no recorrente:** manutenção, atualizações de WordPress/plugins, backups, correção de erros, suporte em horário comercial e gestão da hospedagem.
- **Não incluído:** funcionalidades novas (orçadas à parte) e custos de infraestrutura (pagos direto pela Trion).
- **Sugestões de contrato [decisão Bless]:** fidelidade de 12 meses e um **mínimo mensal** (ex.: R$ 300), para cobrir a manutenção em meses de baixa venda.
- **Conta para a Trion (50 certificados/mês):** hoje R$ 1.700/mês → nova ~R$ 900/mês (R$ 600 Bless + ~R$ 300 infra) → **economia de ~R$ 800/mês**, retorno dos R$ 6.000 em ~7,5 meses.

## 11. Riscos
| Risco | Mitigação |
|---|---|
| Vídeos presos na Formaseg | Confirmar acesso aos arquivos antes de assinar |
| Assinatura PAdES automática com A1 não validar no Validador do ITI | Testar no início da etapa 6–7. Plano B: serviço de assinatura com API (custo por documento) |
| A1 dos instrutores guardado no servidor | Autorização formal de cada instrutor, armazenamento cifrado e acesso só pelo plugin |
| Requisitos da NR-1 Anexo II não cobertos | Validar o documento com o responsável técnico antes do desenvolvimento |
| QR Codes de certificados antigos pararem de funcionar | Exportar e importar os certificados antigos (seção 8) |
| Infra acima de R$ 300/mês | Cotar vídeo e hospedagem na etapa 1, antes de fechar a pilha |

## 12. Deixado para o desenvolvedor
- Escolha final entre Panda Video e Bunny Stream, e entre Asaas e Mercado Pago, com base em preço e API.
- Tema visual (seguindo a identidade da Trion: azul-marinho, logo atual).
- Modelo de IA específico e prompt de geração das questões.
- Biblioteca de geração e assinatura de PDF.
- Estrutura interna do plugin `trion-nr` e das tabelas de log.

## 13. Perguntas para a Trion
1. Os arquivos originais dos vídeos estão com vocês ou só na Formaseg?
2. Vendem para empresas (vários funcionários numa compra só)? Na v1 isso fica como matrícula manual pelo admin.
3. Quantos cursos e quantas horas de vídeo, no total?
4. Existe apostila ou material escrito por módulo (base para a IA gerar as provas)?
5. Nota mínima e número de tentativas desejados?
6. Os instrutores concordam com assinatura automática usando o certificado A1 deles?
7. Qual domínio será usado (ex.: `cursos.triontreinamentos.com.br`)?
