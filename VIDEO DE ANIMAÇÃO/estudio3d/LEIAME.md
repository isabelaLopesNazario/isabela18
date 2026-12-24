# Estúdio 3D: vídeos curtos animados feitos por código

Você escreve **um arquivo de roteiro** (`roteiro.json`) dizendo o que é falado e o que aparece em cada cena. O sistema
faz o resto, sem editor de vídeo:

1. **Voz:** usa o áudio gravado (ou uma voz-guia do computador, para rascunho), corta e padroniza o volume.
2. **Sincronia:** transcreve a voz com Whisper e casa cada palavra do roteiro com o instante em que ela é falada.
   Tudo que você marcar "na palavra X" acontece exatamente quando a palavra X é dita.
3. **Cenas 3D:** monta cenário, personagens (com poses e expressões), objetos (com entradas e saídas animadas) e a câmera
   (com enquadramento automático, que mede a cena e afasta até caber tudo).
4. **Legenda:** palavra por palavra (1–2 por vez), com as palavras marcadas com `*asteriscos*` em destaque, já
   escritas como no roteiro (sem os erros da transcrição).
5. **Som:** gera efeitos sonoros (pop, whoosh, baque, puff, plim, moeda) nos momentos certos e uma **trilha própria**
   (acordes e arpejo gerados por código, sem direitos de terceiros), mixa com a voz a -14 LUFS.
6. **Render:** Three.js desenha cada quadro no Chromium (`motor/render.mjs`, via Playwright), em 4 partes ao mesmo
   tempo, e o ffmpeg junta tudo (1080x1920, 30 fps), com a vinheta final opcional. Um vídeo de 15 s leva cerca de 1 minuto.

**Precisa de:** Python 3 com `numpy`, `faster-whisper` e `piper-tts` (`pip install numpy faster-whisper piper-tts`),
Node 18+ com `playwright` (e o Chromium dele) e `ffmpeg`. A voz grátis Piper (pt-BR) e o modelo do Whisper são baixados
sozinhos na primeira vez. A fonte Poppins e o GSAP já estão em `motor/lib/` (funciona sem internet depois disso).

## Como usar

```bash
python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" <pasta-com-roteiro.json> --previa 2,6,12   # imagens rápidas para conferir
python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" <pasta-com-roteiro.json>                   # vídeo final em <pasta>/saida/
```

Exemplo completo: `VIDEO DE ANIMAÇÃO/estudio3d/exemplos/reforma/roteiro.json` (Reforma Tributária, PHcont).

## Vídeos de curiosidade: estilo `"mundo"`

Mundo 3D low-poly colorido, como nos vídeos de referência (`referencias/mundo/`): personagens de cabeça grande com cabelo
em cuia e olhos saltados (fichas de personagem), cenários com gramado, rio, mata, vila de lajotas e ruas, objetos de
explicação (globo, dinheiro, DNA, carimbo, leis), **título laranja** no alto e **legenda de uma palavra** no meio da tela,
com a palavra de destaque em laranja. Exemplo completo: `exemplos/curiosidade_nelore/` (roteiro, prévia e quadros do vídeo).

```json
{ "estilo": "mundo", "narracao": { "arquivo": "minha_voz.mp4" }, "cenas": [
  { "fala": "Em *1876,* um inglês saiu de Santarém com *70 mil* sementes.",
    "cenario": "porto",
    "camera": { "planos": ["aereo", "rosto", "objeto"] },
    "atores": [ { "tipo": "cavalheiro", "pos": [1.5, 2], "acoes": [ { "em": "inglês", "pose": "aponta" } ] } ],
    "objetos": [ { "tipo": "navio", "pos": [-3, 0, -3], "anim": [ { "tipo": "move", "para": [-12, 0, -3], "dur": 6, "em": "saiu" } ] },
                 { "tipo": "etiqueta", "props": { "texto": "SANTARÉM" }, "pos": [0, 6, -3], "entra": { "modo": "surge", "em": "Santarém" } } ],
    "titulo": { "texto": "70.000 sementes", "sub": "Porto de Santarém, Pará", "em": "70" } } ] }
```

- **Narração:** `narracao.arquivo` aceita áudio ou **vídeo** (o som é extraído). Sem arquivo, usa a voz grátis Piper.
- **Título** (`"titulo"`, na cena): `texto`, `sub` (linha menor), `em`/`ate` (palavras ou segundos), `cor`, `topo` (px). `"fixo": true` (opcional) = o título já aparece inteiro, sem a entrada com zoom; use no gancho da cena 1 para ele estar legível no quadro 0 (e repita na cena final de loop).
  Pode ser uma lista de títulos.
- **Personagens** (`motor/elenco_mundo.js`): `laboratorio` (camisa creme, gravata laranja), `atendimento` (azul, crachá),
  `emissor` (bordô), `cadastro` (laranja-claro), `fiscal` (quepe), `cavalheiro` (cartola e bigode), `explorador`,
  `seringueiro` (chapéu de palha), `cientista` (jaleco e óculos), `menina`, `vovo`, `crianca`, `trabalhador` (boné).
  Troque cores com `"cores": {"camisa": "#...", "pele": "negra"}` (pele: `clara`, `media`, `morena`, `negra` ou cor).
  Corpo proporcional como na ficha (cabeça ≈ 1/4 da altura), com tronco, braços, pernas e sapatos arredondados (`RB`);
  `tronco`, `pernas`, `cabeca` e `olho` (1 = normal) mudam as proporções; penteados com `cabelo_estilo`: `topete_lado`
  (padrão, topete baixo de lado), `natural` (curto e de lado), `topete` (baixo), `topete_texturizado`, `topete_classico`, `cuia`, `longo` (liso, até os ombros),
  `rabo`, `coque`, `black`, `espetado`, `careca`; `barba`. Com `chapeu`, o cabelo é sempre `cuia`. Roupa de escritório com `roupa`: `social` (camisa social com
  botões, cinto e vinco na calça), `blazer`, `terno`; mais `gravata`, `casaco`, `saia`, `lenco` (cores ou `false`).
  Bases prontas de escritório: `executivo`, `executiva`, `analista`, `gerente`.
- **Editor de bonecos** (`editor/index.html`, abre no navegador): escolhe a base, cores, penteado, roupa, acessórios,
  proporções e expressão, gira o boneco e copia o código para o Claude acrescentar em `ELENCO_MUNDO`. Depois de mudar
  `motor/elenco_mundo.js`, rode `node editor/montar.mjs` para o editor usar o boneco novo.
- **Cenários** (`motor/mundo.js`): `vila`, `cidade_lp`, `floresta`, `rio`, `campo`, `porto`, `palco_azul` (fundo
  azul-marinho com anel dourado, para dados e leis), `por_do_sol`, `espaco`. O céu pode ser trocado com `"ceu": ["#alto", "#horizonte"]`.
- **Objetos do kit:** natureza (`arvore_lp`, `pinheiro`, `palmeira`, `seringueira`, `arvore_alta`, `pedra`, `nuvem`,
  `broto`, `semente`, `sol`), terreno (`bloco` com tipo gramado/elevado/margem/agua, `piso` com tipo rua/calcada/faixa/praca/caminho,
  `plantacao` com `brotos`), mobiliário (`banco`, `lixeira`, `vaso`, `poste_luz`, `placa_direcional`, `cerca`, `mesa`),
  construções (`casa`, `templo`, `loja`, `predio_lp`, `teatro`, todas com `nome` na fachada), veículos (`navio`,
  `canoa`, `carro_lp`), animais (`vaca`, `vaca_malhada`, `boi`, `cavalo`, `elefante`, `cachorro`, `passaro`, `arara`),
  explicação (`globo` com `brasil`, `plataforma`, `ilha` flutuante, `dinheiro`, `livro`, `bequer` copo/frasco, `dna`,
  `carimbo`, `bandeira`, `cartela` (lei, documento), `seta3d`, `fumaca`, `etiqueta` (pílula "• AMAZÔNIA") e `proibido`).
- **Entradas novas:** `cresce` (brota do chão) e `desce`. **Animações novas:** `move` (vai até `para` em `dur` s),
  `balanca`, `carimba`.
- **Câmera:** além de `geral`, `medio`, `rosto` e `objeto`, há `aereo` (sobrevoo do alto) e `orbita` (gira em volta).
  O primeiro plano do vídeo abre com sobrevoo (`"camera": {"semAbertura": true}` desliga).

## O roteiro

```json
{
  "nome_saida": "meu_video.mp4",
  "narracao": { "arquivo": "voz.mp3", "inicio": 0, "fim": 28.0 },      // sem "arquivo": voz-guia do computador
  "final":    { "video": "bruto.mov", "inicio": 29.4, "fim": 31.8 },    // opcional: vinheta da logo no fim
  "legenda":  { "palavras": 2, "topo": 1560, "cor_destaque": "#ffd45a" },
  "musica": true, "musica_lufs": -31,
  "cenas": [
    {
      "fala": "*ICMS,* *ISS,* *PIS* e *COFINS* vão *acabar.*",       // texto exato da fala desta cena
      "cenario": "praca",                                            // praca | cidade | escritorio | estudio
      "camera": { "ang0": -0.12, "ang1": 0.08 },                     // giro; distância é automática
      "atores": [
        { "tipo": "consultora", "pos": [-1.6, 2.6], "rot": 0.25,
          "segura": { "tipo": "vareta", "mao": "D" },
          "acoes": [ { "em": "ICMS", "pose": "aponta" }, { "em": "acabar", "pose": "explica" } ],
          "andar": [ { "em": "atravessar", "para": [3, 0], "dur": 2.5 } ] }
      ],
      "objetos": [
        { "tipo": "placa", "props": { "texto": "ICMS" }, "pos": [-2.4, 0, -2],
          "entra": { "modo": "surge", "em": "ICMS" }, "sai": { "modo": "cai", "em": "acabar" } }
      ]
    }
  ]
}
```

**Quando (`em`)**: uma palavra da fala da cena (`"ICMS"`), segundos depois do início da cena (`1.2`), `"inicio"` ou
`"fim"`. `"mais": 0.2` adianta ou atrasa. Uma cena com `"fala": ""` e `"dur": 2` entra depois da narração (fecho visual).

**Personagens** (`motor/elenco.js`): `consultora` (menina explicando, blazer PH), `contador` (terno, gravata dourada,
óculos), `empresario`, `atendente`, `concorrente`, `cliente`. Cores trocáveis com `"cores": {"camisa": "#..."}`.

**Poses**: `parado`, `aponta`, `explica`, `acena`, `assustado`, `pensando`, `comemora`, `triste`, `segura`, `confuso`.
Transição suave, piscada e respiração automáticas; boca abre e fecha nas poses de fala.

**Objetos** (`motor/objetos.js`): `predio` (nome, cor, telhado, colunas, bandeira), `placa`, `moeda`, `documento`
(titulo, alerta), `quadro` (linhas), `gangorra` (anim `inclina`), `escada` (rotulos), `ponte`, `lupa`, `vareta`,
`celular`, `seta`, `calendario`, `grafico` (valores), `arvore`, `rotulo` (pílula de texto), `icone` (?, !, ✓, $),
`balao` (WhatsApp etc.).

**Entradas**: `surge`, `cai`, `sobe`, `desliza`. **Saídas**: `some` (com poeira), `cai`.
**Animações**: `flutua`, `gira`, `pulsa`, `inclina`.

## Estilo visual

**Padrão (`"estilo": "ph"`)**: idêntico ao vídeo de referência da PHCont (`phcont/animacao/referencias/ref_estilo_phcont_nfse_*.jpg`):
boneco de blocos com contorno escuro fino, cabeça redonda bem grande, olhos grandes com aro, crachá branco no peito
(terno com gravata dourada para contador/consultora), luz suave, céu em degradê azul-claro, árvores low-poly, fundo desfocado,
legenda branca no meio-baixo da tela com destaque amarelo (`motor/elenco_ph.js`).

Outros estilos: `"palito"` (boneco palito cel-shaded, luz em 3 faixas + borda clara) e `"bloco"` (o primeiro).

### Estilo palito (opcional)

- **Boneco palito** (`motor/elenco_palito.js`): cabeça grande, membros finos, olhos e bocas grandes, sobrancelhas que
  mudam com a pose. `"estilo": "bloco"` no roteiro volta ao boneco antigo.
- **Luz em 3 faixas** (toon) + **borda clara na silhueta** (contraluz do alto à direita). Ajuste com
  `"borda": {"cor": "#ffffff", "forca": 0.8}`.
- **Fundo desfocado**: o cenário é desenhado em baixa resolução e desfocado; personagens e objetos ficam nítidos por cima.
  Objetos de fundo (prédio distante) levam `"fundo": true` (ou `"fora": true`).
- **Planos de no máximo 2 s**: cada cena é dividida em planos (geral, médio, rosto, objeto) e a câmera está sempre em
  movimento (aproxima e gira). Rosto sempre no terço de cima, longe da legenda. Plano de objeto inclui quem o usa.
  Para forçar: `"camera": {"planos": ["geral", "rosto", "objeto"]}`.
- **Legenda**: no máximo 3 palavras por vez.
- **Voz grátis**: sem `narracao.arquivo`, o sistema usa a voz neural grátis Piper (pt-BR), para aprovar o vídeo antes de
  gastar crédito de voz paga. `"narracao": {"velocidade": 0.92}` ajusta o ritmo.
- **Regras de roteiro**: a pergunta abre o vídeo e a resposta fecha; evite pausas maiores que 1 s.

### Qualidade de imagem (opcional, chaves no topo do roteiro)

Sem estas chaves nada muda (PHcont e DoctorFit continuam como estão). Ligadas no `alem_de_mim_disciplina_real`.

- `"qualidade": "ultra"`: como `"alta"` (3D em 2x), e mais: o **fundo** também em 2x com antisserrilhado (no `"alta"` ele
  ficava em 1x e serrilhado) e a página inteira (3D, legenda, títulos) desenhada em 2x e reduzida com **lanczos** no ffmpeg
  (`render.mjs --escala 2`). Custa mais tempo de render.
- `"liso": true`: personagem sem facetas: mais segmentos nas peças arredondadas (`RB` em `elenco_mundo.js`) e normais
  suaves (`suavizar`), inclusive no cabelo comprido. As quinas de verdade (tampa de cilindro, sola) continuam.
- `"material": "brinquedo"`: acabamento de brinquedo de vinil na personagem (verniz leve, rugosidade ~0,4) e sem o véu
  branco de borda do padrão: cor mais cheia. Não muda tom de cor nem liga ambiente de estúdio.
- `"sombra_suave": true`: sombra do sol macia (PCF com raio, mapa 4096) e uma **sombra de contato** macia sob os pés de
  cada ator (`"sem_sombra": true` no ator tira a de contato).
- `"desfoque": 0.5` (com `"sem_desfoque": false`): desfoque do fundo com metade da força padrão, cara de câmera sem
  borrar a personagem.
- `"acabamento": true`: correção leve em cada quadro no ffmpeg: saturação +10%, contraste +4%, vinheta bem leve,
  nitidez leve. Ajuste fino: `"acabamento": {"saturacao": 1.1, "contraste": 1.04, "vinheta": 0.25, "nitidez": 0.35}`
  (0 desliga a parte). Vale também na prévia.
- Prévia maior para conferir detalhes: `--previa 10,15 --largura-previa 1080`.
- Dica: no plano `"rosto"` a cabeça enche a tela e mostra os defeitos; prefira `"medio"`.

## Para crescer

- Novo personagem: acrescente as cores em `PERSONAGENS` (`elenco.js`).
- Novo objeto: uma função em `CATALOGO` (`objetos.js`).
- Nova pose: uma linha em `POSES` (`elenco.js`).
- Voz natural paga (ElevenLabs): basta gravar o MP3 e apontar em `narracao.arquivo`.

## Cores de marca

- `"cor_academia": "#..."` (raiz do roteiro): troca o verde-limão da academia e dos halteres pela cor da marca.
- `"legenda": {"degrade_destaque": [5 cores]}`: troca o degradê da palavra em destaque quando `"brilho": true`.
- Cenários e objetos exclusivos da Além de Mim: `motor/alem.js` (`adm_mente`, `adm_conforto`, `adm_montanha`, `adm_treino`, `adm_quarto`). Exemplo: `curiosidades/alem_de_mim_desconforto/roteiro.json`.
- Bonecos (`elenco_mundo.js`), opções novas: `fino` (corpo fino com cintura), `cabeca_oval`, `cabelo_junto` (cabelo `longo` numa peça só
  com o topo), `risca_meio`, `sobrancelha_grossa`, `delineado` (true ou cor), `labios_cheios`, `boca` (cor),
  `roupa: "kimono"` (com `kimono`, `faixa`), `calcado: "birken"` (sandália de duas tiras com fivela) ou `"crocs"`, `cor_calcado`.
- Cenário com `userData.luzChao`: cor da luz que vem de baixo (o padrão do modo `vivo` é verde e esverdeia a pele em céus coloridos).
