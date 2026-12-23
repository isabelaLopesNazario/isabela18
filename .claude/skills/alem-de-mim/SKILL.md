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

Ela quer fazer para a Além de Mim os mesmos vídeos 3D da DoctorFit. Use o motor `VIDEO DE ANIMAÇÃO/estudio3d/`
(leia o `LEIAME.md`) e a skill `curiosidades` para o processo (roteiro → prévia → aprovação → render). Os vídeos ficam em
`VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_<tema>/`. Modelo pronto: `curiosidades/alem_de_mim_disciplina/roteiro.json`
("Disciplina vence a motivação", 17,6 s, sem narração).

Configuração da marca no roteiro (copie do modelo):
- `"estilo": "ph"`, `"contorno": false`, `"bonecos": "nossos"`, `"grama": "lisa"`, `"sem_desfoque": true`, fundo claro.
- `"cor_academia": "#d8a7a0"`: a academia e os halteres em **rosa pó** (sem isso eles saem no verde-limão da DoctorFit).
- Legenda: `"cor_destaque": "#e2aaa0"`, `"degrade_destaque": ["#fff4f1","#f8d9d3","#eebcb3","#e2aaa0","#f3c7bf"]`,
  `"brilho": true`, Nunito 900, 3 palavras por vez.
- Títulos: `"cor": "#b08b6e"` (marrom claro).
- Personagem principal: `"tipo": "menina"`, `"cores": {"camisa": "#d8a7a0", "calca": "#b08b6e", "cabelo": "#4a3428"}`.
  É um boneco, então combina com o "sem rosto" (não é o rosto dela).
- Nunca use `professor`, `fachada_doctorfit`, `chamine_doctorfit` nem nada com a logo ou as cores da DoctorFit/PHcont.
- Cenários que combinam: `sala_casa`, `academia` (com `cor_academia`), `cidade_lp`, `cidade_real`, `escada_casa`.
  Objetos: `vaso_planta`, `poltrona`, `banco_praca`, `prato`, `musculo`, `grafico_pro`, `etiqueta`.
- Cada dificuldade ou hábito vira uma cena própria com a personagem vivendo a situação, câmera perto
  (como no vídeo de sarcopenia da DoctorFit).

```bash
python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" "VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_<tema>" --previa 1,5,9,13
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
fortes ou cores saturadas: tudo calmo, limpo e feminino.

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

## Legenda do post

1 frase de abertura forte, 2–3 linhas com a ideia, 1 pergunta para engajar, 5–6 hashtags
(sempre #alemdemim + as do tema, ex.: #disciplina #desenvolvimentopessoal #educacaofinanceira).

## Variar a cada Reels

Mantenha cores, letras e logo, mas mude a composição (palavra gigante, lista em cartões, frase única centralizada,
texto atrás da pessoa). Anote cada entrega no histórico.

## Histórico de entregas

| Entrega | Arquivo | Estilo |
|---|---|---|
| Teste 3D "Disciplina vence a motivação" (23/12/2026) | `VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_disciplina/` | motor 3D com a menina de rosa, academia rosa, legenda rosa; 4 cenas, sem narração — aguardando opinião |
| Identidade criada (01/12/2026) | `alem-de-mim/estilo/previa_identidade.png` | paleta, letras, logo em texto e prévia de Reels — **APROVADA** pela usuária ("gostei dessas cores") |

## Preferências da usuária

- **Sem mostrar o rosto** no início (ver seção "Sem rosto").
- Cores e letras da prévia aprovadas como estão.
