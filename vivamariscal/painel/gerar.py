#!/usr/bin/env python3
"""Gera painel/dados.enc a partir das planilhas de cada casa.

Uso:
  PAINEL_SENHA='...' python3 painel/gerar.py               # usa painel/casas.json
  PAINEL_SENHA='...' python3 painel/gerar.py --json saida.json   # também grava o JSON aberto (NÃO versionar)

As planilhas ficam fora do repositório (ele é público). Os dados saem
criptografados com AES-256-GCM; a chave vem da senha (PBKDF2-SHA256).
CPF/RG nunca entram no arquivo.
"""
import base64, datetime as dt, json, os, re, sys, unicodedata
from pathlib import Path

import openpyxl
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

AQUI = Path(__file__).resolve().parent
ITERACOES = 310_000

CANAIS = {
    "ABNB": "Airbnb", "AIRBNB": "Airbnb", "IG": "Instagram", "FB": "Facebook",
    "CLIENTE": "Cliente direto", "BOOKING": "Booking", "VRBO": "VRBO",
    "TRIP": "TripAdvisor", "SITE": "Site", "VIVA": "Site", "PLACA": "Placa",
    "WAB": "WhatsApp", "GOOGLE": "Google", "IMOB": "Imobiliária",
    "AT": "Aluguel Temporada", "TL": "Temporada Livre",
}


PAISES = {"ARGENTINA", "URUGUAI", "PARAGUAI", "CHILE", "BOLIVIA", "PERU", "COLOMBIA", "EUA", "PORTUGAL"}


def limpo(v):
    if v is None:
        return None
    if isinstance(v, str):
        v = re.sub(r"\s+", " ", v).strip()
        if v in ("", "-", "x", "X", "?"):
            return None
    return v


def numero(v):
    v = limpo(v)
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return float(v)
    s = str(v).lower()
    if "quit" in s or s == "pago":
        return 0.0
    m = re.search(r"\d[\d.,]*", s)
    if not m:
        return None
    t = m.group().rstrip(".,")
    if "," in t:
        t = t.replace(".", "").replace(",", ".")
    elif re.fullmatch(r"\d{1,3}(\.\d{3})+", t):
        t = t.replace(".", "")
    try:
        return float(t)
    except ValueError:
        return None


def sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def nome_bonito(s):
    s = limpo(s)
    if not s:
        return None
    menores = {"de", "da", "do", "dos", "das", "e"}
    def cap(p):
        if p.lower() in menores:
            return p.lower()
        return re.sub(r"[^\W\d_]", lambda m: m.group().upper(), p.lower(), count=1)
    return " ".join(cap(p) for p in s.split(" "))


def telefone(v):
    v = limpo(v)
    if v is None:
        return None, None
    s = str(v)
    d = re.sub(r"\D", "", s)
    if len(d) >= 10:
        return d, None
    pais = sem_acento(s).strip().upper()
    if pais in PAISES:
        return None, s.strip().title()
    return None, None


def periodo(txt, temporada):
    """'05/09/14 - 09/09/14' -> (date, date, corrigido?) ajustando o ano à temporada (jul..jun)."""
    if isinstance(txt, dt.datetime):
        return None
    datas = re.findall(r"(\d{1,2})/(\d{1,2})[/-](\d{2,4})", str(txt))
    if len(datas) < 2:
        return None
    a0, a1 = temporada

    def mk(d, m, y):
        y = int(y)
        y = y + 2000 if y < 100 else y
        return dt.date(y, int(m), int(d))

    ini, fim = mk(*datas[0]), mk(*datas[1])
    corr = []
    esperado = a0 if ini.month >= 7 else a1
    if ini.year != esperado:
        corr.append(f"ano da entrada {ini.year}→{esperado}")
        ini = ini.replace(year=esperado)
    if fim <= ini or (fim - ini).days > 60:
        novo = fim.replace(year=ini.year)
        if novo <= ini:
            novo = novo.replace(year=ini.year + 1)
        corr.append(f"ano da saída {fim.year}→{novo.year}")
        fim = novo
    return ini, fim, corr


def ler_reservas(caminho):
    wb = openpyxl.load_workbook(caminho, data_only=True)
    reservas, avisos = [], []
    for ws in wb:
        m = re.match(r"(\d{2})-(\d{2})", ws.title)
        if not m:
            continue
        temporada = (2000 + int(m.group(1)), 2000 + int(m.group(2)))
        linhas = list(ws.iter_rows(values_only=True))
        cab_i = next((i for i, r in enumerate(linhas) if any(str(c).strip().upper() == "NOME" for c in r if c)), None)
        if cab_i is None:
            continue
        cab = [sem_acento(str(c).strip().upper()) if c else None for c in linhas[cab_i]]
        col = lambda *nomes: next((i for i, c in enumerate(cab) if c and any(c.startswith(n) for n in nomes)), None)
        c = dict(nome=col("NOME"), tel=col("TELEFONE"), per=col("PERIODO"), cin=col("CHECK-IN"), cout=col("CHECK-OUT"),
                 cau=col("CAUCAO"), pen=col("PGTOS PENDENTES", "PAGAMENTOS"), pax=col("PAX"), obs=col("OBSERVA"),
                 canal=col("SITE"), lim=col("LIMPEZA"), rou=col("ROUPA"))
        conhecidas = {v for v in c.values() if v is not None} | {col("CPF")} | {0 if cab[0] is None else -1}
        for r in linhas[cab_i + 1:]:
            g = lambda k: r[c[k]] if c[k] is not None and c[k] < len(r) else None
            nome = limpo(g("nome"))
            if not nome or g("per") is None:
                continue
            p = periodo(g("per"), temporada)
            if not p:
                avisos.append(f"{ws.title}: período ilegível para {nome}: {g('per')!r}")
                continue
            ini, fim, corr = p
            tel, pais = telefone(g("tel"))
            obs = [limpo(g("obs"))] if limpo(g("obs")) else []
            tipo = None
            for i, v in enumerate(r):
                if i in conhecidas or limpo(v) is None:
                    continue
                sv = str(v).strip().upper()
                if sv in ("PF", "PJ"):
                    tipo = sv
                elif cab[i] is None and i > (c["canal"] or 0):
                    obs.append(str(v).strip())
            canal_raw = limpo(g("canal"))
            canal = CANAIS.get(str(canal_raw).upper(), str(canal_raw).upper()) if canal_raw else None
            pax = g("pax")
            pax_n = int(re.sub(r"\D", "", str(pax))) if pax is not None and re.search(r"\d", str(pax)) else None
            if pax_n is None:
                mp = re.search(r"(\d{2}) pessoas", " ".join(obs))
                pax_n = int(mp.group(1)) if mp else None
            txt_obs = " · ".join(obs)
            low = sem_acento(txt_obs.lower())
            reservas.append({
                "temporada": ws.title,
                "nome": nome_bonito(nome),
                "telefone": tel,
                "pais": pais,
                "entrada": ini.isoformat(),
                "saida": fim.isoformat(),
                "noites": (fim - ini).days,
                "hora_entrada": limpo(g("cin")),
                "hora_saida": limpo(g("cout")),
                "caucao": numero(g("cau")),
                "pendente": numero(g("pen")),
                "pax": pax_n,
                "canal": canal,
                "tipo": tipo,
                "roupas": bool(re.search(r"roupa", low)) or (numero(g("rou")) or 0) > 0,
                "alerta": bool(re.search(r"nao alugar", low)),
                "obs": txt_obs or None,
            })
            if corr:
                avisos.append(f"{ws.title}: {nome} {g('per')} — corrigido: {', '.join(corr)}")
    reservas.sort(key=lambda x: x["entrada"])
    for a, b in zip(reservas, reservas[1:]):
        if b["entrada"] < a["saida"]:
            avisos.append(f"sobreposição: {a['nome']} ({a['entrada']}→{a['saida']}) e {b['nome']} ({b['entrada']}→{b['saida']})")
    return reservas, avisos


def ler_tarifas(caminho):
    wb = openpyxl.load_workbook(caminho, data_only=True)
    ws = wb.active
    ano, periodos, taxas = None, [], {}
    for r in ws.iter_rows(values_only=True):
        b = r[1] if len(r) > 1 else None
        if isinstance(b, (int, float)) and 2000 < b < 2100:
            ano = int(b)
            continue
        if not isinstance(b, str):
            continue
        m = re.match(r"(.+?)\s*-\s*(\d{2})/(\d{2}) a (\d{2})/(\d{2}) \((\d+) noites?\)", b.strip())
        if m and ano:
            nome, d0, m0, d1, m1, minimo = m.groups()
            ini = dt.date(ano, int(m0), int(d0))
            fim = dt.date(ano, int(m1), int(d1))
            if fim < ini:
                fim = fim.replace(year=ano + 1)
            semana, fds = numero(r[2]), numero(r[3])
            periodos.append({"nome": nome.strip(), "inicio": ini.isoformat(), "fim": fim.isoformat(), "minimo": int(minimo),
                             "semana": semana, "fds": fds if fds else semana,
                             "feriado": fds is None and not re.match(r"(janeiro|fevereiro|mar|abril|maio|junho|setembro|outubro|novembro|dezembro)", sem_acento(nome.lower()))})
            continue
        t = re.match(r"(Taxa de limpeza|Roupas de cama e banho):\s*R\$\s*([\d.,]+)", b)
        if t:
            taxas["limpeza" if "limpeza" in t.group(1) else "roupas"] = numero(t.group(2))
    return {"periodos": periodos, "taxas": taxas, "regra_fds": "sexta e sábado à noite"}


def cifrar(payload, senha):
    sal, iv = os.urandom(16), os.urandom(12)
    chave = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sal, iterations=ITERACOES).derive(senha.encode())
    ct = AESGCM(chave).encrypt(iv, json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode(), None)
    b64 = lambda x: base64.b64encode(x).decode()
    return {"v": 1, "kdf": "PBKDF2-SHA256", "iter": ITERACOES, "sal": b64(sal), "iv": b64(iv), "dados": b64(ct)}


def main():
    cfg = json.loads((AQUI / "casas.json").read_text())
    fonte = Path(os.environ.get("PAINEL_FONTE", AQUI / "fonte"))
    casas = []
    so = set(filter(None, os.environ.get("PAINEL_CASAS", "").split(",")))  # ex.: PAINEL_CASAS=casa-cristal,casa-agua-marinha
    for casa in cfg["casas"]:
        if so and casa["slug"] not in so:
            continue
        reservas, avisos = ler_reservas(fonte / casa["locacoes"])
        tarifas = ler_tarifas(fonte / casa["tarifas"]) if casa.get("tarifas") else None
        casas.append({k: casa[k] for k in ("slug", "nome", "local", "capacidade", "foto") if k in casa}
                     | {"reservas": reservas, "tarifas": tarifas, "avisos": avisos})
        print(f"{casa['nome']}: {len(reservas)} reservas, {len(tarifas['periodos']) if tarifas else 0} períodos de tarifa")
        for a in avisos:
            print("  ·", a)
    payload = {"gerado_em": dt.datetime.now().isoformat(timespec="minutes"), "casas": casas}
    if "--json" in sys.argv:
        Path(sys.argv[sys.argv.index("--json") + 1]).write_text(json.dumps(payload, ensure_ascii=False, indent=1))
    senha = os.environ.get("PAINEL_SENHA")
    if not senha:
        sys.exit("Defina PAINEL_SENHA para gerar painel/dados.enc")
    (AQUI / "dados.enc").write_text(json.dumps(cifrar(payload, senha)))
    print("painel/dados.enc gerado")


if __name__ == "__main__":
    main()
