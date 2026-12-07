# Site Viva Mariscal

Site estático (HTML/CSS/JS), pronto para subir em qualquer hospedagem (ex.: Hostinger, pasta public_html).

- `index.html` — home com vídeo, casas, destaque Airbnb, praias e contato
- `casas/*.html` — página de cada casa com fundo em movimento, galeria e reserva
- Reserva: botão "Reservar" abre a gaveta com o toggle **Direto com a gente** (monta o pedido e abre o WhatsApp) / **Pelo Airbnb** (abre o anúncio já com datas e hóspedes)

## Editar conteúdo
Altere `data.py` (textos, fotos, notas) e rode `python3 build.py` para regenerar as páginas.

## Vídeos
- `assets/video/hero.mp4` e `casa-cristal*.mp4` vêm do vídeo enviado (comprimido de 96 MB para 13 MB / 6 MB no celular).
- Para dar vídeo a outra casa: salve `assets/video/<slug>.mp4` e `<slug>-mobile.mp4`, um poster em `assets/img/`, e preencha `"video"` e `"poster"` da casa em `data.py`. Sem vídeo, a casa usa as fotos em sequência com zoom lento.

## Atenção
As fotos são carregadas direto do CDN do Airbnb (a0.muscache.com). Para não depender dele, baixe as fotos para `assets/img/` e troque as URLs em `data.py`.
