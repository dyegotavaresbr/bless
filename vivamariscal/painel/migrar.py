#!/usr/bin/env python3
"""Monta o banco SQLite do painel a partir das planilhas (uso único ou para recriar do zero).

  PAINEL_FONTE=/caminho/planilhas python3 painel/migrar.py saida.sqlite

O arquivo gerado vai para <domínio>/painel-dados/vivamariscal.sqlite (fora do public_html).
Reservas vindas da planilha ficam com origem "planilha". CPF/RG não entram.
"""
import json, os, sqlite3, sys, uuid, datetime as dt
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import gerar  # reaproveita a limpeza das planilhas

def main(destino):
    cfg = json.loads((AQUI / "casas.json").read_text())
    fonte = Path(os.environ.get("PAINEL_FONTE", AQUI / "fonte"))
    if Path(destino).exists():
        sys.exit(f"{destino} já existe; apague antes para recriar")
    db = sqlite3.connect(destino)
    db.executescript((AQUI / "api" / "schema.sql").read_text())
    agora = dt.datetime.now().astimezone().isoformat(timespec="seconds")
    for i, casa in enumerate(cfg["casas"]):
        reservas, avisos = gerar.ler_reservas(fonte / casa["locacoes"])
        tarifas = gerar.ler_tarifas(fonte / casa["tarifas"]) if casa.get("tarifas") else None
        db.execute("INSERT INTO casas (slug, nome, local, foto, capacidade, tarifas, ordem) VALUES (?,?,?,?,?,?,?)",
                   (casa["slug"], casa["nome"], casa.get("local"), casa.get("foto"), casa.get("capacidade"),
                    json.dumps(tarifas, ensure_ascii=False) if tarifas else None, i))
        for r in reservas:
            db.execute("""INSERT INTO reservas (casa, uid, origem, temporada, nome, telefone, pais, entrada, saida, hora_entrada, hora_saida,
                          caucao, pendente, pax, canal, tipo, roupas, alerta, obs, criado_em, atualizado_em)
                          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                       (casa["slug"], f"planilha-{uuid.uuid4().hex[:16]}@vivamariscal.com.br", "planilha", r["temporada"], r["nome"], r["telefone"], r["pais"],
                        r["entrada"], r["saida"], r["hora_entrada"], r["hora_saida"], r["caucao"], r["pendente"], r["pax"], r["canal"], r["tipo"],
                        int(r["roupas"]), int(r["alerta"]), r["obs"], agora, agora))
        db.execute("INSERT INTO estado (chave, valor) VALUES (?, ?)", (f"avisos_{casa['slug']}", json.dumps(avisos, ensure_ascii=False)))
        db.execute("INSERT INTO eventos (casa, fonte, mensagem, em) VALUES (?,?,?,?)", (casa["slug"], "planilha", f"{len(reservas)} reservas importadas da planilha", agora))
        print(f"{casa['nome']}: {len(reservas)} reservas")
    db.commit()
    db.close()

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "vivamariscal.sqlite")
