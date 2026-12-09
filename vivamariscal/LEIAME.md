# Site Vivamariscal

Site estático (HTML/CSS/JS), pronto para subir em qualquer hospedagem (ex.: Hostinger, pasta public_html).

- `index.html` — home com vídeo, casas, destaque Airbnb, praias e contato
- `casas/*.html` — página de cada casa com fundo em movimento, galeria e reserva
- Reserva: botão "Reservar" abre a gaveta com o toggle **Direto com a gente** (monta o pedido e abre o WhatsApp) / **Pelo Airbnb** (abre o anúncio já com datas e hóspedes)

## Editar conteúdo
Altere `data.py` (textos, fotos, notas) e rode `python3 build.py` para regenerar as páginas.

## Vídeos
- `assets/video/hero.mp4` e `casa-cristal*.mp4` vêm do vídeo enviado (comprimido de 96 MB para 13 MB / 6 MB no celular).
- Para dar vídeo a outra casa: salve `assets/video/<slug>.mp4` e `<slug>-mobile.mp4` e preencha `"video"` da casa em `data.py`. Sem vídeo, a página da casa usa transição de fotos em alta resolução (c1–c4 e t1–t4).

## Atenção
As fotos estão em `assets/fotos/` em WebP: original (capas 1600px, tour 1920px), `l/` 1200px e `m/` 720px. O navegador escolhe o tamanho pela tela (srcset); no fundo das casas sem vídeo só a primeira foto carrega com a página.

## Painel (/painel)
Painel interno das casas: calendário, reservas, financeiro e clientes. Precisa de PHP 8 com pdo_sqlite (Hostinger).
- Login por senha no servidor (`painel/api/index.php`), sessão por cookie. Os dados ficam num SQLite **fora do public_html**,
  em `../painel-dados/` (`vivamariscal.sqlite` + `config.php` com o hash da senha e as chaves do iCal e do Google). Nada disso vai para o repositório, que é público.
- Reservas são criadas, editadas e canceladas no próprio painel; o servidor recusa datas sobrepostas.
- Airbnb → painel: link de exportação iCal do Airbnb, colado em Conexões. Lido a cada 10 min de uso.
- Painel → Airbnb: `painel/api/ical.php?casa=<slug>&t=<chave>` importado no Airbnb (só "Reservado", sem dados de hóspede).
- Google Agenda: `painel/google-agenda.gs` roda na conta Google (Apps Script, a cada 5 min) e sincroniza nos dois sentidos via `painel/api/google.php`.
- Carga inicial a partir das planilhas: `PAINEL_FONTE=/caminho python3 painel/migrar.py` (usa `gerar.py` para limpar; CPF/RG não entram).
- Nova casa: entrada em `painel/casas.json` + planilhas, e rode o `migrar.py`.
