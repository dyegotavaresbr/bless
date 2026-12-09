/**
 * Vivamariscal · sincronização do painel com o Google Agenda
 *
 * Como instalar (uma vez só, na conta Google que vai ver as reservas):
 * 1. Abra https://script.google.com e crie um projeto novo chamado "Vivamariscal Agenda".
 * 2. Apague o conteúdo do arquivo Código.gs e cole este script inteiro
 *    (o painel, em Conexões › Google Agenda, copia o script já com o seu link).
 * 3. Escolha a função "instalar" no menu de cima e clique em Executar. Autorize o acesso à Agenda.
 * Pronto: a cada 5 minutos o script cria uma agenda "Vivamariscal · <casa>" por casa e mantém
 * as duas pontas iguais.
 *
 * O que acontece em cada sentido:
 * - Reserva criada, alterada ou cancelada no painel (ou vinda do Airbnb) → aparece, muda ou some na agenda.
 * - Evento de dia inteiro criado na agenda da casa → vira reserva no painel (canal "Google Agenda").
 * - Evento arrastado para outras datas na agenda → muda as datas da reserva no painel (se não houver conflito).
 * - Evento apagado na agenda → cancela a reserva no painel (reservas do Airbnb só se cancelam no Airbnb).
 */

const PAINEL_URL = 'COLE_AQUI_O_LINK_DO_PAINEL'; // preenchido pelo botão "Copiar script" do painel
const FUSO = 'America/Sao_Paulo';
const DIAS_PASSADO = 60;

function instalar() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sincronizar').timeBased().everyMinutes(5).create();
  sincronizar();
}

function desinstalar() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
}

function sincronizar() {
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(20000)) return;
  try {
    const dados = chamar('get');
    dados.casas.forEach(sincronizarCasa);
  } finally {
    trava.releaseLock();
  }
}

// ---------- uma casa
function sincronizarCasa(casa) {
  const agenda = agendaDaCasa(casa);
  const inicio = somaDias(hoje(), -DIAS_PASSADO);
  const fim = somaDias(hoje(), 365 * 3);
  const eventos = agenda.getEvents(inicio, fim).filter((e) => e.isAllDayEvent());
  const porId = {};
  eventos.forEach((e) => { porId[e.getId()] = e; });
  const vinculadas = casa.reservas.filter((r) => r.google_id);

  // trava de segurança: se a agenda voltou vazia mas o painel tem eventos vinculados, não apaga nada
  const sumiram = vinculadas.filter((r) => !r.cancelada && !porId[r.google_id] && r.saida >= iso(inicio));
  if (sumiram.length > 5 && sumiram.length > vinculadas.length / 2) {
    console.warn(casa.slug + ': ' + sumiram.length + ' eventos sumiram de uma vez; nada foi cancelado.');
    return;
  }

  const usados = {};
  casa.reservas.forEach((r) => {
    const ev = r.google_id ? porId[r.google_id] : null;
    if (ev) usados[ev.getId()] = true;

    if (r.cancelada) { // cancelada no painel: tira da agenda
      if (ev) ev.deleteEvent();
      chamar('post', { casa: casa.slug, acao: 'esquecer', id: r.id });
      return;
    }
    if (r.google_id && !ev) { // apagada na agenda: cancela no painel
      if (r.saida >= iso(inicio)) chamar('post', { casa: casa.slug, acao: 'cancelar', google_id: r.google_id });
      return;
    }
    if (!ev) { // reserva nova no painel: cria o evento
      const novo = agenda.createAllDayEvent(titulo(r), data(r.entrada), data(r.saida), { description: descricao(r) });
      marcar(novo, r);
      chamar('post', { casa: casa.slug, acao: 'vincular', id: r.id, google_id: novo.getId() });
      return;
    }
    // os dois existem: quem mudou?
    const evEnt = iso(ev.getAllDayStartDate()), evSai = iso(ev.getAllDayEndDate());
    const marcadoEnt = ev.getTag('vm_entrada'), marcadoSai = ev.getTag('vm_saida');
    const mexeuNaAgenda = (evEnt !== marcadoEnt || evSai !== marcadoSai);
    if (mexeuNaAgenda && (r.entrada === marcadoEnt && r.saida === marcadoSai) && r.origem !== 'airbnb') {
      const resp = chamar('post', { casa: casa.slug, acao: 'alterar', google_id: ev.getId(), entrada: evEnt, saida: evSai }, true);
      if (resp && resp.reserva) { r = resp.reserva; }
    }
    // painel manda: alinha datas, título e descrição
    if (iso(ev.getAllDayStartDate()) !== r.entrada || iso(ev.getAllDayEndDate()) !== r.saida) ev.setAllDayDates(data(r.entrada), data(r.saida));
    if (ev.getTitle() !== titulo(r)) ev.setTitle(titulo(r));
    if (ev.getDescription() !== descricao(r)) ev.setDescription(descricao(r));
    marcar(ev, r);
  });

  // eventos criados direto na agenda viram reservas
  eventos.forEach((ev) => {
    if (usados[ev.getId()] || ev.getTag('vm_id')) return;
    if (iso(ev.getAllDayEndDate()) < iso(hoje())) return;
    const resp = chamar('post', {
      casa: casa.slug, acao: 'criar', google_id: ev.getId(), nome: ev.getTitle() || 'Reserva (Google Agenda)',
      entrada: iso(ev.getAllDayStartDate()), saida: iso(ev.getAllDayEndDate()), obs: ev.getDescription() || null,
    }, true);
    if (resp && resp.reserva) {
      marcar(ev, resp.reserva);
      ev.setTitle(titulo(resp.reserva));
    } else if (resp && resp.erro) {
      ev.setTitle('⚠ ' + ev.getTitle().replace(/^⚠ /, ''));
      ev.setDescription('Não entrou no painel: ' + resp.erro + '\n\n' + (ev.getDescription() || '').replace(/^Não entrou no painel:.*\n\n/, ''));
    }
  });
}

// ---------- apoio
function agendaDaCasa(casa) {
  const props = PropertiesService.getScriptProperties();
  const chave = 'agenda_' + casa.slug;
  let id = props.getProperty(chave);
  let agenda = id ? CalendarApp.getCalendarById(id) : null;
  if (!agenda) {
    agenda = CalendarApp.createCalendar('Vivamariscal · ' + casa.nome, { color: CalendarApp.Color.YELLOW, timeZone: FUSO });
    props.setProperty(chave, agenda.getId());
  }
  return agenda;
}

function marcar(ev, r) {
  ev.setTag('vm_id', String(r.id));
  ev.setTag('vm_entrada', r.entrada);
  ev.setTag('vm_saida', r.saida);
}

function titulo(r) {
  const noites = Math.round((data(r.saida) - data(r.entrada)) / 864e5);
  return (r.origem === 'airbnb' ? 'Airbnb · ' : '') + r.nome + ' · ' + noites + (noites === 1 ? ' noite' : ' noites');
}

function descricao(r) {
  const l = [];
  if (r.telefone) l.push('Telefone: ' + r.telefone);
  if (r.pax) l.push('Pessoas: ' + r.pax);
  if (r.canal) l.push('Canal: ' + r.canal);
  if (r.hora_entrada || r.hora_saida) l.push('Horário: ' + (r.hora_entrada || '?') + ' → ' + (r.hora_saida || '?'));
  if (Number(r.roupas)) l.push('Com roupas de cama e banho');
  if (Number(r.pendente)) l.push('Saldo a receber: R$ ' + Number(r.pendente).toLocaleString('pt-BR'));
  if (r.obs) l.push('', r.obs);
  l.push('', 'Reserva #' + r.id + ' no painel Vivamariscal. Para mudar telefone, valores e observações, use o painel.');
  return l.join('\n');
}

function chamar(metodo, corpo, tolerante) {
  const op = { method: metodo, muteHttpExceptions: true, contentType: 'application/json' };
  if (corpo) op.payload = JSON.stringify(corpo);
  const r = UrlFetchApp.fetch(PAINEL_URL, op);
  const j = JSON.parse(r.getContentText() || '{}');
  if (r.getResponseCode() >= 400 && !tolerante) throw new Error('Painel respondeu ' + r.getResponseCode() + ': ' + (j.erro || ''));
  return j;
}

function hoje() { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function somaDias(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function iso(d) { return Utilities.formatDate(d, FUSO, 'yyyy-MM-dd'); }
function data(s) { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
