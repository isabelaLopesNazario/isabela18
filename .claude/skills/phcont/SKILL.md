---
name: phcont
description: Identidade visual e padrão de edição aprovado da PHcont, Assessoria e Consultoria Contábil — azul-marinho e dourado, apresentadora em tela cheia no começo e no final, tela dividida com animações em cima, gráfico em tela cheia, legenda com destaque dourado e a logo do vídeo bruto no final. Use quando a pessoa escrever /phcont, "PHcont", "PH Cont", ou mandar um vídeo de contabilidade, impostos, planejamento tributário ou da equipe do escritório para editar. Junto com esta, siga o processo da skill edicao-video. NÃO use para a DoctorFit (academia).
---

# PHcont: identidade e padrão aprovado

O layout descrito aqui é **o padrão de edição de todas as empresas**. A DoctorFit usa o mesmo layout, com as cores
e a logo dela.

**Palavra-chave:** `/phcont`. Siga o processo da skill **`edicao-video`** (baixar, transcrever, cortar, conferir,
entregar). Esta skill diz **como o vídeo da PHcont deve ficar**.

Arquivos:
- `marca.json`: cores, logo e texto da pílula da PHcont. Use com o gerador da skill `edicao-video`
  (`python3 gerar_edicao.py . .claude/skills/phcont/marca.json`). Essa é a paleta de referência do gerador.
- `references/estilo-completo.md`: manual de estilo com o histórico de feedback.
- `assets/logo_branca_sem_texto.png`: **só "PH CONT"**, sem a frase pequena "Assessoria e Consultoria Contábil" (a cliente pediu assim nas capas, porque a frase fica ilegível em tamanho pequeno). Use esta nas capas.
- `assets/logo_branca_transparente.png` (fundo escuro), `assets/logo_marinho_transparente.png` (fundo claro).
  No projeto, a logo branca vai em `edicao/assets/logo_branca.png`.

Pastas da PHcont no repositório: `phcont/bruto/`, `phcont/trabalho/`, `phcont/edicao_videoN/` (um projeto por vídeo), `phcont/final/`, `phcont/estilo/`.

## Animações (pasta própria)

**Elenco (v1, a partir das referências da cliente em `phcont/animacao/referencias/`):** estilo **bloquinho low-poly sem
contorno** (como o elenco que a equipe já tinha feito, `elenco_feito_pela_equipe.jpg`, e as refs IMEPPI): `MeshStandardMaterial`
fosco, cabeça esférica, cabelo cobrindo laterais e nuca com franja de lado, sobrancelhas, olhos ovais brancos, sorriso.
Personagens em `projetos/video1/elenco.js` (`criarBoneco("empresario"|"contador"|"atendente"|"concorrente")`): Empresário
(camisa vermelha), **Contador PH** (terno marinho, camisa branca, **gravata dourada**, óculos redondos), Atendente (verde
com crachá), Concorrente (laranja, cara preocupada). Adereços: `vareta()`, `lupa()`, `quadro()` (poses dos bonecos brancos
de referência: apontar com vareta, mostrar no quadro, olhar pela lupa). Ficha: `referencias/elenco_phcont_v1.png`.
Versão anterior (toon com contorno preto): **Personagem principal: a "Consultora PH" (menina explicando)** — pedido da cliente, porque quem narra é mulher.
`criarBoneco("consultora")`: cabelo castanho comprido com franja, cílios, blazer azul-marinho com gola em V branca, broche
e faixa dourados, sapatos bordô; explica apontando a vareta para o quadro. Imagem: `referencias/consultora_phcont.png`.
Ela conduz as cenas; empresário, atendente e concorrente entram como coadjuvantes.

**Mais referências da cliente (`phcont/animacao/referencias/ilustracoes/`):** alerta vermelho sobre planilha, rótulos de
vidro com ícone em volta do monitor (Prefeitura/Código/Cadastro/Regras/Nota Fiscal), nota fiscal com seta bifurcando
para prefeitura e moeda, contador ilustrado no computador com checklist, mapa do Brasil com pinos amarelos, documentos com
ciclo de segurança, três prédios de governo coloridos, e **uma arte da própria PH com bonecos brancos 3D (sem rosto) em
fundo marinho com faixas bordô e fio dourado** (dúvida "?" dourado, notebook com gráfico dourado e checklist dourado,
comércio/fábrica/casa com moedas e seta dourada, aperto de mão com o contador de terno). Vídeo de ref.
`ref_video_nfse_v2.mp4` (outro canal, muro de arrimo): diorama 3D, cortes em corte transversal, setas e pílulas de rótulo,
chuva/partículas, câmera que passeia. Opção de estilo testada: `referencias/elenco_phcont_opcao_branco.png`.
**Bonequinho aprovado como modelo** (`phcont/animacao/referencias/boneco_modelo.png`, código em
`phcont/animacao/projetos/video1/index.html`, Three.js dentro do HyperFrames, desenhado a partir de `hf-seek`): visual
de **desenho animado com contorno preto** (casco invertido em `BackSide`) e **sombreamento chapado** (`MeshToonMaterial`
com gradiente de 3 tons claros 200/235/255), cabeça esférica grande, cabelo em calota + topete, sobrancelhas, olhos
ovais brancos com pupila preta, **boca aberta sorrindo** (meia-lua escura, dentes e língua), pescoço, camisa em bloco
com **crachá branco**, braços longos com mãos redondas, calça escura e sapatos marrons. Luz vinda da frente.

Vídeos de **animação com bonequinhos** ficam separados em `phcont/animacao/` (`bruto/`, `referencias/`, `trabalho/`,
`projetos/`, `final/`). Estilos G e G2 do catálogo. Sempre com **narração + legenda palavra por palavra + efeitos sonoros
+ música de fundo livre de direitos** (pedido da cliente). Reproduzir vídeos da própria PH é permitido; de outras marcas,
só o estilo.

## Entregas aprovadas (para lembrar o padrão)

| Entrega | Arquivo final no repositório | Estilo |
|---|---|---|
| Vídeo 1: Planejamento tributário | `phcont/final/phcont_planejamento_tributario_FINAL.mp4` | A: explicador com cartões |
| Vídeo 2: Regularização | `phcont/final/phcont_regularizacao_FINAL.mp4` (= v8) | C: rascunho + mapa, palavras atrás dela |
| Legenda do vídeo 2 | `phcont/final/phcont_regularizacao_legenda.txt` | gancho em pergunta + emoji 🚨, problema real, lista com ✔️ (fiscal/cadastral/societário), benefício, CTA "Clique no Saiba Mais ou link na bio", 9 hashtags (#PHcont primeiro) |
| Capa do feed: Consciência Negra (1080x1440) | `phcont/final/phcont_consciencia_negra_capa.png`, fonte `phcont/capas/consciencia_negra/` | sem foto: **punho em gravura CC0 (rawpixel) recolorido em dourado** com sol de raios finos, fundo marinho com granulado, logo PHcont pequena no alto, título serifado Libre Caslon ("Dia da Consciência" branco + "*Negra*" itálico dourado), data em dourado espaçada, traço bordô, frase Poppins, faixa geométrica dourada fina no rodapé; legenda em `phcont_consciencia_negra_legenda.txt` |
| Capa do vídeo 2 | `phcont/final/phcont_regularizacao_capa_FINAL.png` | capa editorial, sem etiqueta |

## Carrossel do Instagram (aprovado: Setor Fiscal)

Modelo em `phcont/carrossel/setor_fiscal/` (`carrossel.html` com um slide por `?s=N`, `render.cjs` gera os PNGs em `final/`).
1080x1350 (4:5). Usar **só o texto do roteiro**, sem frases extras, sem letra manuscrita e sem emojis.
- **Capa:** foto dela **inteira na capa, sem desfoque nos lados**, enquadrada da cabeça até as mãos; **pouca sombra
  embaixo** (só o necessário para o título) e **sombreado em volta** (laterais, topo e vinheta). Título um pouco acima do rodapé (bloco a partir de y≈900, não colado embaixo). Rótulo dourado
  espaçado + título Libre Caslon branco com final em itálico dourado + traço bordô. Sem "arraste".
- **Slides internos:** fundo marinho com granulado e moldura fina dourada; numeral em itálico (02, 03…) + fio dourado +
  rótulo; título serifado; listas com ícones de traço dourado em círculo (no lugar dos emojis); siglas como etiquetas;
  alertas em cartões bordô; um slide claro (off-white) para variar; logo PH sem a frase pequena no rodapé + "2 / 7".
- **Último slide:** outra foto dela + frase de fecho.
- Entregar também a legenda do post (`final/<nome>_legenda.txt`).

## Legenda do post

Ao entregar um vídeo, ofereça a legenda no padrão aprovado (veja "Legenda do vídeo 2" acima): português claro,
frases curtas, sem jargão contábil pesado, e salve em `final/<video>_legenda.txt`.

## A empresa

Escritório de contabilidade sério e elegante. Os vídeos são de uma funcionária falando para a câmera, de camiseta
preta com a logo, no escritório, sobre impostos, planejamento tributário e dicas para empresários. O final sempre
convida a agendar uma análise ("link aqui embaixo").

Erros típicos de transcrição: "PH Count" → **PHcont**, "Agente de" → **Agende**.

## Layout aprovado

| Trecho | Layout |
|---|---|
| **Começo** (gancho, primeiras frases) | Ela **em tela cheia**, sem animação. Legenda na altura do cinto (y ≈ 1500). |
| **Meio** | **Tela dividida, com ela como centro da atenção**: faixa animada **menor, no alto** (0–700; conteúdo em y ≈ 200–590), legenda entre as metades (y ≈ 612), ela embaixo a partir de **y = 700** (vídeo deslocado −450 px), ocupando quase 2/3 da tela. No gerador: `SPLIT_TOP = 700`, `SOBE = 0`, `#cam video { top: -450px }`. Pedido da cliente no vídeo 2: "a imagem um pouco mais pra cima e ela mais centro da atenção". |
| **Gráfico principal** (o dado mais forte) | **Tela cheia** de animação, barras num cartão. Legenda em y ≈ 1100. |
| **Convite final** | Ela **em tela cheia**, legenda no cinto. |
| **Fim** | Dissolvência de 0,6 s para a **tela da logo do vídeo bruto** (fundo preto, "Link na bio!"), com a entrada na metade da velocidade e ~2 s parada. |

Divisão entre as metades: **só um sombreado suave** (degradê de ~200 px no topo do vídeo, de 55% a 0%), sem linha.

## Variar o estilo a cada vídeo (pedido da cliente)

A cliente **não quer a mesma receita sempre**: "toda vez que eu te mandar um vídeo, referências diferentes, aplicações
diferentes… tem que sempre ter alguma coisa diferente e que chame a atenção". A estrutura (começo e convite com ela em
tela cheia, meio dividido, logo do bruto no fim) e a identidade (marinho, dourado, logo) ficam. **Mudam o estilo das
telas animadas, os efeitos e os elementos visuais.**

Regras:
1. Antes de montar, leia o **histórico** abaixo e escolha um estilo **diferente dos 2 últimos vídeos**.
2. Traga **pelo menos 1 elemento novo** que ainda não apareceu (um efeito, um tipo de gráfico, um ícone, uma transição).
   Fontes de ideias: o catálogo do HyperFrames (`hyperframes catalog --json`, com cerca de 450 blocos de títulos, transições,
   overlays, gráficos e tipografia cinética; veja a skill `hyperframes-registry`), as referências em `phcont/estilo/referencias/`
   e elementos desenhados por você (ícones SVG de traço fino).
3. Escolha elementos que **tenham a ver com o que ela fala** (lupa para diagnóstico, documento para certidão, gráfico
   para números…). Não é enfeite solto.
4. Ao entregar, conte em uma linha o que é novo neste vídeo e **anote no histórico**.

### Catálogo de estilos (dentro da identidade PHcont)

| Estilo | Visual | Usado em |
|---|---|---|
| **A: Explicador com cartões** | fundo marinho com grade em perspectiva, estrelas e vidros; títulos Oswald maiúsculos com palavra dourada; cartões de vidro; lista numerada; "VS"; pílula "● PHCONT" | vídeo 1 (Planejamento tributário) |
| **B: Editorial com ícones** | sem pílula, grade nem vidros; **feixe de luz dourado** atravessando o fundo; títulos em **Playfair Display** com palavra em itálico dourado, entrando **palavra por palavra**; **ícones de traço dourado que se desenham** (lupa, documento, prédio, escudo); etiquetas em linha ("chips") com ✓; numerais grandes em itálico (01, 02, 03) com linhas finas | vídeo 2 (Regularização) |
| **C: Rascunho à mão + mapa** (ref. 7, `phcont/estilo/referencias/ref7_rascunho_mapa.mp4`) | fundo **papel quadriculado** escuro; **rabiscos de traço branco que se desenham** (documento com carimbo, prédio, calendário, setas); **anotações manuscritas em dourado** (fonte Caveat em `assets/fonts/`); **texto gigante ATRÁS dela** no gancho (ela recortada na frente); **mapa de ideias** com ela num círculo no centro e ramos dourados até os temas; itens riscados com rabisco bordô | vídeo 2 v3 (Regularização), **a cliente adorou o mapa e o recorte** |
| **G: Animação de bonequinhos** (ref. da cliente feita por ela: `phcont/estilo/referencias/bonecos/ref_chat.mp4`, NFS-e padrão nacional) | cena 3D low-poly estilo "cartoon de brinquedo": bonecos de cabeça redonda grande, olhos grandes, corpo de bloco, prédios de prefeitura coloridos com placas (São José, Florianópolis, Palhoça), prédio "PHcont" azul-marinho, funcionário PHcont de terno marinho e gravata dourada; documento NFS-e em close, mapa com pinos e ✓, moeda dourada "ISS"; câmera que caminha entre cenas; **narração** contínua + **legenda de 1–2 palavras em maiúsculas branca com a palavra-chave em amarelo**; ~26 s, cortes a cada ~1,5 s, cada cena ilustra literalmente a palavra dita | vídeo 3 (em andamento) |
| **G2: Diorama 3D narrado** (refs `bonecos/ref_drive1.mp4` "vaca de 20 milhões", 77 s, e `ref_drive2.mp4` "semente da seringueira / biopirataria", 105 s; de outra marca, só estilo) | **storytelling**: gancho curioso em 1 frase ("A vaca mais valiosa do mundo é brasileira…"), história real com números, virada ("hoje isso tem nome…"), a regra/lei com multa, o erro comum das empresas, a solução ("então, você faz X antes"), fecho que retoma o gancho, logo no fim. Visual: **diorama 3D low-poly sobre uma base redonda** (mundo em miniatura: planeta, ilha, porto, laboratório) com objetos que entram exatamente na palavra (hélice de DNA, tubo de ensaio, placa "LEI 15.021", carimbo, navio, moeda), bonequinhos de chapéu, céu azul liso; **legenda de 1 palavra** em branco com contorno, rótulos-placa curtos em laranja/amarelo ("MULTA ATÉ R$ 1,5 MI"); narração calma e contínua, 75–105 s | — |
| **H: Infográfico + ela num card** (ref. 8 da cliente, `phcont/estilo/referencias/ref8_infografico_card.mp4`, quadros em `ref8_infografico_card_quadros.jpg`; de outro canal, só o estilo) | **fundo escuro liso com grade de pontinhos** e brilho suave atrás do elemento principal; **ela recortada num card de cantos arredondados** (≈ 65% da largura, metade de baixo da tela, com borda fina) e o **infográfico em cima**, montando item a item junto com a fala: rótulo "— PONTO 1 —" espaçado, **título condensado maiúsculo** (Anton/Oswald) com a palavra-chave na cor de destaque; **linhas em caixas de contorno fino** (item ativo com borda de destaque), ícone "−" vermelho para o que sai da conta, pílula vermelha inclinada ("alíquota: ?"); **mapa radial** com um círculo central (raios finos) e nós-etiqueta ligados por curvas; **linha do tempo** com barra de progresso e marcos; **número gigante** em cima dela em tela cheia ("11,3%") nos momentos de impacto; **tela de virada "PONTO 2"** grande; **legenda pequena em minúsculas** (Poppins bold branca, 1–3 palavras, palavra-chave colorida) **entre o infográfico e o card**; **final com ela desfocada** e a pergunta grande no centro. Alterna: ela em tela cheia (gancho, números) ↔ card + infográfico (explicação). Na PH: fundo marinho escuro em vez de preto, destaque **dourado**, negativo em **bordô**. | — |
| D: Dados e contadores (ideia) | números grandes contando, anéis de progresso, linha do tempo; tipografia mono para rótulos | — |
| E: Tipografia cinética (ideia) | frase-chave gigante ocupando a faixa, palavras trocando no ritmo da fala, máscara revelando o texto | — |
| F: Documento/papel (ideia) | fundo off-white com textura, "carimbo" dourado, cartões como fichas e notas fiscais estilizadas | — |

### Histórico

| Vídeo | Estilo | Elementos novos |
|---|---|---|
| 1. Planejamento tributário | A | gráfico de barras faturamento × caixa, VS, lista numerada |
| 2. Regularização (v2) | B | ícones que se desenham, feixe de luz, títulos palavra por palavra, chips com ✓, numerais em itálico; layout novo (faixa animada menor) |
| 2. Regularização (v3–v6, **aprovado na v6**) | C | texto atrás dela (marinho, só a cabeça na frente), mapa com o prédio "sua empresa" no centro, rabiscos que se desenham, letra manuscrita |
| 3. Reforma Tributária (v1, `phcont/edicao_video3/gerar.py`) | H | ela num cartão de cantos arredondados + infográfico em cima (mapa radial IBS+CBS, linhas mais/menos, linha do tempo com etapas, com plano × sem plano com pílula bordô), tributos grandes riscados em tela cheia, final com ela desfocada e a chamada no centro, legenda pequena em minúsculas |

## Capas do Reels (pedido da cliente: seguir as capas do feed)

Diferente dos vídeos, nas **capas** a cliente quer o estilo do feed (`phcont/estilo/marca/feed_instagram_capas.jpg`): foto real dela
(sem recorte nem sombra azul em volta, só vinheta leve), título **embaixo**, dentro do recorte 3:4 (y 240–1680). Dois
modelos em `capas/` desta skill (põem a foto `foto_capa.jpg` ao lado do HTML e geram o PNG com `modelos/capa/foto.cjs` da `edicao-video`):
- `capa_caixas.html`: Poppins Bold branco em **caixas retas**, a 1ª linha marinho `#1F2B42` e a 2ª bordô `#7A2A33`, deslocada.
- `capa_editorial.html` (**a escolhida pela cliente**, sem etiqueta pequena acima do título): degradê marinho embaixo, título **serifado** (Libre Caslon)
  branco com o final em **itálico dourado** e um traço bordô curto.

**Estilo do feed (ref. `phcont/estilo/referencias/feed_instagram_2026-11.jpg`)**, pedido no vídeo 3: foto clara e **sem sombra/escurecimento**,
título no **alto**, alinhado à esquerda, **Poppins 800 azul-marinho** e a parte-chave numa **caixa bordô com texto branco**
(como "Café primeiro. / Depois, os números."). Modelo: `phcont/capas/video3/capa_feed.html`. **Gerar com `phcont/capas/planejamento/sobrepor.cjs <capa.html> <foto> <saída>`**: renderiza só o título e cola sobre a foto original (rosto com diferença 0; o Chromium reamostrava a foto e a cliente reclamou "mexeu muito no rosto"). **Não mexer na foto** (nem luz,
nem cor, nem nitidez): usar a original no tamanho nativo (`foto_nativa.cjs` com escala = largura da foto / 1080), sem reduzir nem recomprimir.

**Padrão atual de títulos das capas (pedido em dez/2026, ref. `phcont/estilo/referencias/feed_instagram_2026-12.jpg`):** "quero legendas
nesse padrão". Cada linha do título numa **caixa reta**: as primeiras em **marinho `#1F2B42` com texto branco**, a parte-chave em
**bordô `#7A2A33`** deslocada um pouco para a direita (como "Conheça a / PHcont", "Lucro no papel e / caixa vazio?"); Poppins 700,
no alto à esquerda, dentro do recorte 3:4. **Nada do título em cima do rosto/cabeça dela** (pedido da cliente): título compacto em 2 linhas,
ou embaixo do rosto cobrindo o microfone de lapela (pedido no Departamento Pessoal). Modelo: `phcont/capas/video4/capa_feed_final.html` (Departamento Pessoal).

## Telas animadas (estilo A, o primeiro aprovado)

Estilo das referências 5 e 6 (`phcont/estilo/referencias/ref5_explicador_cartoes.mp4`, `ref6_explicador_lista.mp4`):

- Fundo azul-marinho com brilho no centro, grade em perspectiva embaixo, pontinhos de luz e "vidros" translúcidos andando devagar.
- Título centralizado em **Oswald 700 maiúsculo**, branco com a palavra-chave em **dourado**.
- Cartões escuros translúcidos com cantos arredondados. O item ativo ganha borda dourada com brilho. Listas numeradas
  com quadradinho dourado. Comparação com selo **"VS"** dourado, e o lado negativo em bordô com texto riscado.
- Uma tela por ideia, trocando junto com a fala.

## Legenda

Maiúsculas, Poppins 800, branca com sombra, 2–3 palavras por vez, palavra-chave numa **caixa dourada com texto
azul-marinho**.

## Paleta e fontes

| Cor | Hex | Uso |
|---|---|---|
| Azul-marinho | `#1F2B42`; fundo `#0F1C3A`→`#070D1C` | fundos |
| Bordô | `#7A2A33` (claro `#A33A46`; linha da logo `#831C17`) | lado negativo, etiqueta, ponto da pílula |
| Dourado | `#C9AD6E` (marca `#BBA372`) | destaque de título, legenda, barras, bordas ativas |
| Branco | `#F7F5F6` | texto |
| Texto sobre dourado | `#0B1426` | |

Fontes: Oswald (títulos), Poppins (legenda e cartões).

## O que a cliente aprovou e recusou

1. **Não copiar as capas do feed do Instagram.** Do feed vêm só as cores e a logo. O visual segue as referências de vídeo.
2. **Título centralizado e mais baixo**, nunca colado no topo.
3. **Legenda fora do tronco dela**: entre as metades na tela dividida, no cinto quando ela está em tela cheia.
4. **Ela é a principal** no começo e no convite final. Animação por cima nesses trechos incomoda.
5. **Mostrar mais dela** na tela dividida, não só o rosto. A partir do vídeo 2: faixa animada menor e mais alta (`SPLIT_TOP = 700`).
9. **Sem barra de progresso** (a barra dourada de tempo no topo foi recusada).
10. **Divisão entre as metades só com sombreado suave**, sem linha dourada e sem sombra forte.
12. **Sem rótulos pequenos** ("— PONTO 1 —", letrinhas espaçadas com tracinho dos lados, subtítulos miúdos nas caixas): só as palavras principais (vídeo 3).
13. **Frases grandes em tela cheia entram palavra por palavra**, cada uma no instante em que ela fala (vídeo 3).
14. **O sombreado azul-marinho atrás do texto só aparece junto com as palavras**; sem texto em cima, sem sombreado (vídeo 3).
15. **Toda palavra escrita na tela entra quando ela fala**, com animação letra por letra (nada parado esperando); títulos só com palavras que ela diz.
16. **Texto equilibrado:** títulos curtos (2–4 palavras), nem muito nem pouco. Siglas sozinhas, sem "e".
17. **Positivo em dourado, negativo em vermelho** (ex.: "paga mais" dourado, "paga menos" vermelho); setas apontando do centro para o que muda.
18. **Sem movimento de vai e vem contínuo e sem zoom em todo corte** (recusado no vídeo 3).
19. **Trocas de tela sincronizadas:** a tela cheia encolhe para dentro do cartão (e no fim o cartão cresce de volta), e os textos da tela que sai sobem e somem juntos enquanto os da próxima entram. Modelo: `phcont/edicao_video3/gerar.py` (cartão por x/y + largura/altura; **não usar clip-path em cima de vídeo**, que some no render).
20. **Sem zoom nenhum nela** (nem leve, nem nos cortes, nem nas palavras importantes): pedido da cliente no vídeo 3.
21. **Tempo para ler:** cada tela de infográfico fica até perto da próxima coisa que entra (não corta junto com a emenda da fala); letras entram em ~0,5 s, caixas em ~0,8 s, o cartão encolhe em 1 s e cresce em 0,8 s; nada some logo depois de aparecer.
22. **Etapas viram gráfico de barras douradas subindo** (uma barra por etapa, começando na palavra e **subindo sem parar até a tela sair**, nada de barra que pula e trava), em vez de linha do tempo.
23. **Final sem desfoque e sem texto grande:** a chamada ("Chame a gente no WhatsApp") fica só na legenda, **dourada**, com uma **sombra leve só atrás do texto** (não na tela toda).
11. **Mapa grande e centralizado** na tela cheia (no centro um desenho do tema, como o prédio "SUA EMPRESA"; o rosto dela no círculo foi recusado, temas em círculos de ~220 px), com a legenda **mais baixa** (y ≈ 1640) para não cobrir o mapa. As anotações ficam para fora, onde as linhas não passam.
8. **Nunca a mesma coisa sempre:** varie o estilo e traga elementos novos a cada vídeo (veja "Variar o estilo").
6. **Vibe leve, gráficos subindo devagar, final calmo e sem travadas nos cortes**: veja as boas práticas da `edicao-video`.
7. **Áudio sem trilha** por padrão (só a voz, a -14 LUFS). Pergunte antes de colocar música. **Efeitos sonoros: só whoosh nas trocas de tela** (vídeo 3, v15, `phcont/edicao_video3/efeitos.py`): ar filtrado suave quando a tela cheia vira cartão, quando o cartão volta e na entrada da logo, ~10–15 dB abaixo da voz. **Recusado:** bipes/tics nas palavras, risco, sininho, batida e som em cada elemento.
