# Compre na Bless · Estúdio de artes para Instagram

Abra `index.html` no navegador (funciona offline). Escolha uma **ideia de post** ou monte do zero, envie a **foto real** do aparelho e clique em **Baixar PNG** (1080 px).

## Linha Premium (padrão)
Visual de loja de tecnologia de alto padrão: preto fosco, feixes de luz roxa nos cantos, leão e BLESS em prata metálica (fonte Oswald), tipografia limpa.

| Tipo | Para quê |
|---|---|
| **Premium · Vitrine** (padrão) | Estilo "disponível": foto cheia, "iPhone" com o número em caixa metálica, pílulas de vidro (GB, NOVO-LACRADO/SEMINOVO em roxo, cores com bolinha), bateria com ciclos, garantia, preço e botão DISPONÍVEL |
| **Premium · Produto** | Modelo no topo (logo Apple + "iPhone 17" em negrito + "Pro Max" fino), pílula "256GB · Azul", linha pequena com condição/bateria/ciclos/garantia, foto grande que se dissolve no fundo, preço e "Disponível" opcionais, marca e @ no rodapé |
| **Premium · Benefícios** | Lista com ícones finos e linha roxa: originais, garantia, 12x, entrega (editável; ícones: escudo, selo, cartao, caminhao, bateria, caixa, troca, chat, local, relogio) |
| **Premium · Marca** | Leão e BLESS metálicos grandes, MULTIMARCAS e frase |
| **Premium · Ambiente** | Foto da loja com tratamento escuro, título e @ (serve também para curiosidade/TBT) |
| **Premium · Cliente** | Foto do cliente em moldura, nome, produto e frase (peça autorização antes de publicar) |
| **Premium · Lista** | Seminovos de pronta entrega: modelo, GB, bateria e preço, até 7 linhas |
| **Premium · Data** | Datas comemorativas (Natal, Dia das Mães etc.) com leão e título metálicos |

| **Premium · Carrossel** | Conteúdo informativo em vários slides: capa, itens numerados, números em destaque e fechamento com CTA. Uma linha de luz atravessa todos os slides. "Baixar todos os slides" exporta o carrossel inteiro |

### Simulação do perfil
`node simulacao/gerar-simulacao.mjs` gera `simulacao/perfil.png` (grade do perfil com 12 posts) e `simulacao/stories.png` (stories), usando o próprio editor. `node simulacao/gerar-carrossel.mjs` gera os carrosséis de exemplo (bateria e GB): slides individuais, a tira com todos os slides e a visão do post no feed.

Fotos de produto com **fundo escuro** dão o melhor resultado. Cor padrão: Roxo premium.

## Outros estilos
| Tipo | Para quê | Destaques |
|---|---|---|
| **Vitrine** (padrão) | Disponibilidade, no estilo dos posts da loja | Foto cheia (aparelho na mão, caixas), nome do modelo no topo, pílulas de GB e cor, selo NOVO-LACRADO, botão Disponível. No seminovo: painel de baixo com GIGAS, garantia, bateria com ciclos e preço |
| **Espacial** | Lançamentos e destaques com visual moderno | Fundo de espaço (nebulosa, estrelas, planeta com borda neon, órbitas). Foto dentro de um portal circular com brilho (ou flutuando, se for PNG sem fundo). Informações em pílulas pequenas, preço e status opcionais, logo e @ sempre visíveis |
| **Produto** | Anúncio do aparelho | Modelo gigante, cartões de **GB** e **bateria** (barra de 10 segmentos), cor, preço no Pix, parcelado e garantia |
| **Destaque** | Um número que conta a história | "92%" de bateria, "256 GB", "10x", "Troca" em tamanho máximo, com título e texto |
| **Dica** | Educativo / carrossel | Título, subtítulo e lista numerada de 3 a 5 itens |

Formatos: **Feed 4:5** (1080×1350), **Story** e **Capa de Reels** (1080×1920). As guias de zona segura mostram o que o Instagram cobre.

## Fotos reais
- **PNG sem fundo** (recorte): o aparelho flutua sobre o fundo neon, com brilho e número gigante atrás.
- **Foto inteira** (loja, cliente, caixa, unboxing): ocupa a arte toda, com degradê para o texto ficar legível.
- O tipo é detectado sozinho; use Zoom, Horizontal e Vertical para enquadrar.
- Dica para recortar o fundo: Adobe Express, remove.bg ou o recurso "Remover fundo" do próprio iPhone (segurar o dedo sobre o aparelho na foto).
- Os exemplos em `exemplos/` usam fotos gratuitas do Unsplash (`assets/fotos/`, créditos em `CREDITOS.md`). Para os posts oficiais, use fotos dos aparelhos que a loja vai vender.
- Bancos gratuitos para novas fotos: Unsplash e Pexels (uso comercial liberado). Cuidado com fotos de outras lojas ou perfis: não têm licença.

## Ideias de post (painel "Ideias de post")
Cada ideia já preenche o layout, o formato e os textos, e mostra **legenda pronta** e, quando faz sentido, **roteiro de Reels**. Veja também `ideias-de-posts.md`.

## Cores
Leão e destaques em neon rosa, roxo, azul, ciano, verde, laranja, ou branco e dourado.

## Identidade
Fontes: Bricolage Grotesque (títulos e números), Instrument Serif itálico (frases), Inter (texto). O leão da marca é tingido pela cor escolhida.

`index-v1.html` é a versão anterior (estilos Vitrine e Editorial).
