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
Painel interno de ocupação, financeiro e clientes de cada casa, protegido por senha.
- Os dados saem das planilhas de cada casa e ficam em `painel/dados.enc`, criptografados (AES-256-GCM, chave derivada da senha). O navegador só abre com a senha; CPF/RG não entram.
- As planilhas **nunca** vão para o repositório (ele é público). Guarde-as fora dele e aponte com `PAINEL_FONTE`.
- Atualizar ou adicionar casa: inclua a casa em `painel/casas.json` (slug, nome, nomes dos arquivos) e rode
  `PAINEL_FONTE=/caminho/das/planilhas PAINEL_SENHA='senha' python3 painel/gerar.py`
- Para trocar a senha, rode o mesmo comando com a senha nova.
