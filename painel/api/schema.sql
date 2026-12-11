CREATE TABLE IF NOT EXISTS casas (
  slug TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  local TEXT,
  foto TEXT,
  capacidade INTEGER,
  tarifas TEXT,
  airbnb_ics TEXT,
  ordem INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reservas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  casa TEXT NOT NULL REFERENCES casas(slug),
  uid TEXT NOT NULL UNIQUE,
  origem TEXT NOT NULL DEFAULT 'painel',
  temporada TEXT,
  nome TEXT NOT NULL,
  telefone TEXT, pais TEXT,
  entrada TEXT NOT NULL, saida TEXT NOT NULL,
  hora_entrada TEXT, hora_saida TEXT,
  caucao REAL, pendente REAL, valor REAL, pax INTEGER,
  canal TEXT, tipo TEXT,
  roupas INTEGER DEFAULT 0, alerta INTEGER DEFAULT 0,
  obs TEXT,
  cancelada INTEGER NOT NULL DEFAULT 0,
  google_id TEXT,
  criado_em TEXT, atualizado_em TEXT
);
CREATE INDEX IF NOT EXISTS reservas_casa_datas ON reservas (casa, entrada, saida);
CREATE TABLE IF NOT EXISTS eventos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  casa TEXT, fonte TEXT, mensagem TEXT, em TEXT
);
CREATE TABLE IF NOT EXISTS estado (
  chave TEXT PRIMARY KEY,
  valor TEXT
);
