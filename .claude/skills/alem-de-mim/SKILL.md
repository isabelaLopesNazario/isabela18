---
name: alem-de-mim
description: Identidade do Instagram pessoal da usuária, "Além de Mim" — Reels verticais sobre princípios, valores, disciplina, cultura, comunidade, inteligência, ambição, vida financeira, saúde, conhecimento do corpo e desenvolvimento pessoal, com visual clean em rosa claro, bege e marrom claro. Use quando a pessoa escrever /alem-de-mim, "Além de Mim", "minha conta", "meu Instagram", ou pedir ideias, roteiro ou edição de Reels para a conta pessoal dela. Junto com esta, siga o processo da skill edicao-video. NÃO use a identidade da PHcont, da DoctorFit nem da Mana.
---

# Além de Mim: Instagram pessoal

**Palavra-chave:** `/alem-de-mim`. Pastas: `alem-de-mim/bruto/`, `alem-de-mim/estilo/`, `alem-de-mim/trabalho/`,
`alem-de-mim/edicao_videoN/`, `alem-de-mim/final/`.

**Formato:** só **Reels** (vertical 1080x1920, 30 fps) para o Instagram. Entregue sempre **vídeo + capa + legenda**.
Edição: siga a skill **`edicao-video`** (processo e gerador) com o `marca.json` desta skill.

## Sem rosto (decisão da usuária, 01/12/2026)

No começo ela **não vai mostrar o rosto**. Não use o layout de tela dividida com a pessoa falando embaixo nem capa
com o rosto. Formatos que valem:

| Formato | Como fica |
|---|---|
| **Narração + cenas** | voz dela (ou só texto) sobre cenas sem rosto: mãos escrevendo no caderno, café, livros, caminhada, treino de costas ou só as pernas, céu, cidade, rotina da casa. Cenas trocam a cada 2–4 s, filtro quente e suave |
| **Tela animada** | fundo bege da marca com a tipografia animada (título, lista em cartões, número grande, gráfico simples), sem nenhuma filmagem |
| **Frase única** | uma cena calma de fundo (5–8 s) escurecida/clareada, com uma frase forte no centro e música; bom para "Princípio da semana" |
| **Lista** | "3 hábitos que…", cada item entra num cartão sobre as cenas |

Quando ela mandar só cenas sem narração, o texto da tela conta a história (frases curtas, 1–2 s cada) e a legenda do
post completa. Sobre as cenas, texto sempre numa caixa bege/rosa claro translúcida ou com um véu claro por cima da
cena, para ler bem. Capa: cena bonita + título Cormorant grande, sem rosto.

## Vídeos animados em 3D (pedido da usuária, 23/12/2026)

Ela quer para a Além de Mim vídeos 3D como os da DoctorFit, **mas com cenários únicos e cores intensas**.
Regra dela: "não quero que copie os cenários dos vídeos da Doctor, nada, quero um negócio único". **Nunca use os
cenários `academia`, `sala_casa`, `escada_casa`, `cidade_lp`, `cidade_real`, `sala_noel`, `telhado`, `polo_norte`**
(são da DoctorFit), nem `professor`, `fachada_doctorfit` ou nada com logo/cor da DoctorFit ou da PHcont.

Motor: `VIDEO DE ANIMAÇÃO/estudio3d/` (processo da skill `curiosidades`: roteiro → prévia → aprovação → render).
Cenários e objetos exclusivos ficam em `VIDEO DE ANIMAÇÃO/estudio3d/motor/alem.js` (prefixo `adm_`). Se faltar um
cenário, **crie um novo lá**, no mesmo estilo: mundos estilizados/flutuantes, cores intensas, brilhos (emissive).
Vídeos em `VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_<tema>/`. Modelo: `alem_de_mim_desconforto/roteiro.json`
("O desconforto que te fortalece", 24,6 s, sem narração).

| Cenário | O que é | Bom para |
|---|---|---|
| `adm_mente` | plataforma violeta flutuando num céu magenta, neurônios brilhando ligados por sinapses | cérebro, dopamina, hábitos, pensamentos |
| `adm_conforto` | chão coral, bolha translúcida com sofá e celular brilhando, escada colorida "CRESCIMENTO" saindo dela | zona de conforto, procrastinação, celular |
| `adm_montanha` | montanha em degraus (vinho → magenta → coral → dourado), sol dourado enorme, trilha de pegadas | desconforto, esforço, metas, disciplina |
| `adm_treino` | ilha flutuante com piso rosa, arco de barra fixa magenta, rack violeta, caixas de salto, kettlebells, ilhas ao fundo | treino, corpo, constância |
| `adm_quarto` | quarto rosa intenso ao amanhecer, cama violeta, janela com nascer do sol, celular e livros no criado-mudo | rotina da manhã, sono, leitura, acordar |

Objetos: `adm_cerebro` (com `anim: flutua`), `adm_celular`, `adm_sofa`, `adm_bolha`, `adm_livros`, `adm_barra`,
`adm_kettlebell` (também na mão: `"segura": {"tipo": "adm_kettlebell"}`), `adm_caixa_salto`, `adm_neon` (placa com texto).

Configuração (copie do modelo): `"estilo": "ph"`, `"contorno": false`, `"bonecos": "nossos"`, `"vivo": true`,
`"sem_desfoque": true`. Legenda Nunito 900, 3 palavras, destaque dourado
(`"degrade_destaque": ["#fff8d6","#ffe27a","#ffc233","#ff9a1f","#ffd15c"]`). Títulos dourados `#ffc233` ou brancos.
Personagem: **parecida com a usuária** (ela mandou fotos em 24/12/2026: pele clara, cabelo castanho bem escuro, liso e
bem comprido, olhos castanho-escuros, lábios cheios). Aprovado com ela, ajuste por ajuste:
- **cabelo castanho médio** (`#5a3824`; o castanho-claro ficou claro demais e o quase preto escuro demais) e **rosto oval** (`cabeca_oval`; ela não gostou da cabeça bem redonda),
  com o cabelo rente à cabeça;
- **cabelo numa peça só** com o de cima (`cabelo_junto`), **sem risco no meio** e sem franja (ela não quis);
- **sobrancelha fina** (normal; achou a grossa demais); **delineado minimalista**; lábios cheios rosados;
- **corpo mais fino e com forma** (`fino`: ombros, cintura marcada, braços e pernas finos);
- roupa: **blusa rosa e calça preta** (kimono foi testado e recusado);
- calçado: **Birkenstock** (`"calcado": "birken"`), a preferida dela; Crocs (`"crocs"`) é a alternativa.

```json
"tipo": "menina",
"cores": {"pele": "#f3cdb4", "cabelo": "#5a3824", "cabeca_oval": true, "cabelo_estilo": "longo", "cabelo_comprimento": 1.9, "cabelo_junto": true,
          "iris": "#2b1810", "labios_cheios": true, "boca": "#c4646a", "delineado": true, "fino": true,
          "camisa": "#e0337a", "calca": "#161616", "calcado": "birken", "cor_calcado": "#3a2a20"}
```
Modelo: `VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_personagem/roteiro.json`. É um boneco 3D, não o rosto dela.
Os cenários `adm_*` têm luz de baixo quente (`luzChao`); sem ela a pele fica esverdeada.
Paleta intensa: magenta `#e0337a`, rosa `#ff5fa2`, coral `#ff6b4a`, laranja `#ff9a1f`,
dourado `#ffc233`, violeta `#7b2cbf`, chocolate `#5a2e1e`. Câmera: `"margem"` 1,7–2,4 para o cenário aparecer.

Ideias que ela gostou (conversa por voz de 23/12/2026): mente e hábitos + academia; o que o treino faz com a mente;
buscar o desconforto escolhido; dopamina do celular x dopamina do treino; sair da bolha de conforto.

```bash
python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" "VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_<tema>" --previa 2,7,12,17,22
python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" "VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_<tema>"
```

## Identidade visual (escolhida pela usuária: rosa claro, marrom claro e bege, visual clean)

Prévia aprovável: `alem-de-mim/estilo/previa_identidade.png` (fonte `previa.html`). Logo em texto (transparente):
`assets/logo_alem_de_mim.png`, também em `alem-de-mim/estilo/`. Copie para `edicao/assets/` no projeto.

| Cor | Hex | Uso |
|---|---|---|
| Rosa claro | `#EBCFCB` | caixa da legenda, círculos suaves de fundo |
| Rosa pó | `#D8A7A0` | destaque: traço sob o título, borda do item ativo, subtítulo da logo |
| Bege | `#F5ECE2` | fundo principal (degradê `#FBF5EF` → `#E9DACA`) |
| Areia | `#E6D5C3` | apoio, bordas, fundos secundários |
| Marrom claro | `#B08B6E` | palavra-chave em itálico, etiqueta do topo |
| Café | `#4A3428` | todo o texto |

**Letras:** títulos em **Cormorant Garamond** (serifada elegante, sem caixa-alta) com a palavra-chave em *itálico
marrom claro*; textos, legenda e etiquetas em **Montserrat**.

**Elementos:** fundo claro com granulado leve e círculos rosa desfocados nas bordas; etiqueta no topo
"ALÉM DE MIM · <TEMA>" espaçada; traço rosa curto sob o título; cartões brancos translúcidos com número em itálico
(01, 02…); legenda Montserrat 600 café numa **caixa rosa claro**, palavra-chave em marrom. Nada de neon, sombras
fortes ou cores saturadas: tudo calmo, limpo e feminino. (Isso vale para os Reels editados; nos vídeos 3D valem cores vivas em azul, verde e branco, como na seção de ajustes de 24/12/2026.)

**Atenção:** o gerador da `edicao-video` nasceu com fundo escuro (PHcont). Esta marca é **clara**: no primeiro vídeo,
confira nos snapshots que textos e sombras ficaram legíveis (texto café sobre bege) e ajuste o `css_extra` se preciso.
Sobre o vídeo da pessoa, a legenda vai na caixa rosa claro (nunca texto café solto sobre o vídeo).

## Conteúdo: 4 pilares

| Pilar | Temas |
|---|---|
| Caráter | princípios, valores, disciplina |
| Mente | inteligência, conhecimento, cultura |
| Corpo | saúde, conhecimento do corpo |
| Construção | ambição, vida financeira, comunidade |

Séries fixas sugeridas: "Princípio da semana", "Disciplina > motivação", "Livro em 1 minuto", "Seu corpo explica",
"Dinheiro sem drama", "Cultura em 60s". Ritmo sugerido: 3–4 Reels por semana, stories todos os dias.
Cada Reels: **gancho nos 2 primeiros segundos** (frase forte na tela), 1 ideia só, fechamento com pergunta ou
convite para salvar/seguir. Use a etiqueta do topo com o nome do pilar ou da série.
Nos vídeos 3D, o título do gancho usa `"fixo": true` (já legível no quadro 0, sem entrada com zoom); para loop,
a última cena curtinha repete o cenário, o enquadramento e o título da cena 1, sem `"transicao"` (corte seco).

## Legenda do post

1 frase de abertura forte, 2–3 linhas com a ideia, 1 pergunta para engajar, 5–6 hashtags
(sempre #alemdemim + as do tema, ex.: #disciplina #desenvolvimentopessoal #educacaofinanceira).

## Variar a cada Reels

Mantenha cores, letras e logo, mas mude a composição (palavra gigante, lista em cartões, frase única centralizada,
texto atrás da pessoa). Anote cada entrega no histórico.

## Histórico de entregas

| Entrega | Arquivo | Estilo |
|---|---|---|
| 3D "O desconforto que te fortalece" (24/12/2026) | `VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_desconforto/` | narrado (voz feminina), 5 cenários `adm_*` em azul/verde/branco, legenda clean azul-bebê; capa e descrição em `curiosidades/alem_de_mim_capa/saida/` (capa: cena 3D + título grande com etiqueta azul-bebê e "ALÉM DE MIM" numa pílula branca, tudo dentro do recorte 4:5) |
| Identidade criada (01/12/2026) | `alem-de-mim/estilo/previa_identidade.png` | paleta, letras, logo em texto e prévia de Reels — **APROVADA** pela usuária ("gostei dessas cores") |

## Preferências da usuária

- **Sem mostrar o rosto** no início (ver seção "Sem rosto").
- Cores e letras da prévia aprovadas como estão (Reels editados).
- **Vídeos 3D: cenários únicos (nunca os da DoctorFit) e cores intensas** (23/12/2026).

### Ajustes aprovados em 24/12/2026 (vídeo "O desconforto que te fortalece")
- **Cores:** menos rosa. Cenários em azul, verde e branco, com cores vivas e saturadas. A usuária reprovou o visual pálido
  ("claridão"): não usar `"luz": "estudio"` (o motor tem a opção, mas ela deixou a imagem lavada).
- **Legenda clean:** `"legenda": {"clean": true, "cor_destaque": "#a9d8f5", "cor_texto_destaque": "#14324f", "caixa": "normal", "palavras": 4}`.
  Letra branca com contorno azul-marinho, **sem fundo branco atrás** (ela não quis) e destaque numa etiqueta azul-bebê
  (o laranja e o rosa foram reprovados). Fonte Montserrat ExtraBold.
- **Paredes com informação** e nada muito reto: cartazes tortinhos com texto (função `cartaz` em `alem.js`).
- **Cenários:** `adm_sala` (sala clean, parede branca, sofá rosa), `adm_academia` (academia clean, verde e madeira, espelho,
  gaiola, halteres, esteiras, cartazes), `adm_montanha` (azul, sem faixas: as faixas coloridas pareciam bandeira),
  `adm_quarto` (azul e branco, quadro de metas), `adm_mente` (azul-marinho, cérebro detalhado).
- **Narração:** voz feminina grátis `pt-BR-FranciscaNeural`, gerada com
  `python3 estudio3d/voz_edge.py curiosidades/<pasta>` (grava narracao.mp3 + palavras.json e aponta o roteiro). Precisa de internet.

- **Qualidade de imagem (padrão a partir de 24/12/2026):** nos roteiros da Além de Mim usar
  `"qualidade": "ultra", "liso": true, "material": "brinquedo", "sombra_suave": true, "sem_desfoque": false, "desfoque": 0.5, "acabamento": true`
- Som (25/12/2026): a usuária achou os efeitos das transições altos demais ("vai dar susto nas pessoas"). Sempre usar `"volume_efeitos": 0.2` e `"musica_lufs": -24`. Para só refazer o som sem renderizar de novo: `python3 estudio3d/gerar.py curiosidades/<pasta> --so-audio`.
  e evitar o plano `"rosto"` (mostra os defeitos do modelo); usar `"medio"`. A usuária achou a qualidade anterior "horrível".
- **Mensagem:** não fazer piada que diminua quem vai à academia (ela não gostou de "3 fotos e zero séries"). Humor leve, que a pessoa se identifique sem ser julgada.
