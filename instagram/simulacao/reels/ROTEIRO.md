# Reels de unboxing · roteiro (15 s, 1080×1920, 30 fps)

| Tempo | Cena | Na tela | Gravação real |
|---|---|---|---|
| 0–3 s | Gancho | Selo **UNBOXING** + "Chegou na BLESS" | Close da caixa lacrada sobre superfície preta, câmera se aproximando |
| 3–6 s | Lacre | Pílula **NOVO-LACRADO** + "Caixa original · lacre de fábrica" | Mão segurando as caixas, girando para mostrar o lacre |
| 6–9,5 s | Produto | Logo Apple + modelo, pílula "256GB · cor", "Novo · lacrado · 1 ano de garantia Apple" | Aparelho saindo da caixa, traseira de frente para a câmera |
| 9,5–12 s | Detalhe | "Detalhe por detalhe" + destaque do acabamento | Zoom lento nas câmeras e na lateral |
| 12–15 s | Fechamento | Leão e BLESS metálicos, botão **DISPONÍVEL**, @compreinabless | Pode ser só a arte final |

- Transições: feixe de luz roxa entre as cenas.
- Todo texto fica fora das áreas cobertas pela interface do Reels (topo, lateral direita e legenda).
- Áudio: escolher um áudio em alta no próprio Instagram (o vídeo sai sem som).
- Capa do Reels: `capa.png`.

Gerar de novo: `node simulacao/gerar-reels.mjs` (Playwright + ffmpeg). Para trocar fotos e textos, edite `simulacao/reels/reels.html`.

---

# Reels de lançamento · iPhone 18 Pro Max 256 GB (15 s)

Arquivo: `reels-iphone18promax.html` → `iphone18promax-reels.mp4` (capa: `capa-iphone18promax-reels.png`).

| Tempo | Cena | Na tela | Gravação real |
|---|---|---|---|
| 0–2,9 s | Teaser | Um "18" gigante em metal revelado por um feixe de luz roxa; "Lançamento · Chegou na Bless." | Pode ser só a arte |
| 2,9–6 s | Unboxing | Selo UNBOXING + logo Apple "iPhone 18 / Pro Max" | Caixa do 18 Pro Max sobre superfície preta, câmera se aproximando |
| 6–8,9 s | Lacre | "Caixa original · lacre de fábrica", NOVO-LACRADO, "Aberto só por você." | Mão girando a caixa e mostrando o lacre |
| 8,9–12 s | Especificações | Pílulas: 256GB · 1 ano de garantia Apple · Nota fiscal · Até 12x | Aparelho fora da caixa, traseira para a câmera |
| 12–15 s | Fechamento | Leão e BLESS metálicos, "iPhone 18 Pro Max · 256GB", RESERVE O SEU, @compreinabless | Arte final |

Gerar de novo: `node simulacao/gerar-reels.mjs reels-iphone18promax.html iphone18promax-reels "legenda"`.
As fotos desta simulação são de outros modelos (Unsplash e a foto da loja); troque pelas imagens reais do iPhone 18 Pro Max.
