---
name: curiosidades
description: Cria vídeos curtos de curiosidade em animação 3D low-poly (Reels/TikTok/Shorts, 1080x1920), tudo por código, com o motor da pasta "VIDEO DE ANIMAÇÃO/estudio3d" no estilo "mundo" (personagens de cabeça grande, cidade, rio, mata, globo, títulos laranja e legenda de uma palavra). Use quando a pessoa escrever /curiosidades, pedir um "vídeo de curiosidade", "vídeo de animação", "animação 3D", ou mandar um áudio/vídeo com a narração e pedir a animação em cima dele. Também quando ela der só um tema ("faz um vídeo sobre por que o céu é azul").
---

# Curiosidades em animação 3D

Motor: `VIDEO DE ANIMAÇÃO/estudio3d/` (leia o `LEIAME.md`, seção **estilo "mundo"**: personagens, cenários, objetos,
títulos e câmera). Exemplo pronto: `exemplos/curiosidade_nelore/`. Referências visuais: `referencias/mundo/`.
Os vídeos de cada trabalho ficam em `VIDEO DE ANIMAÇÃO/curiosidades/<nome-do-video>/` (`roteiro.json`, o áudio/vídeo
da narração, `saida/`).

## Duas entradas

1. **A pessoa mandou a narração (áudio ou vídeo com a voz dela).** Copie para a pasta do vídeo, transcreva
   (`gerar.py` faz isso sozinho, mas para escrever o roteiro rode antes o faster-whisper e leia o texto), e escreva
   `fala` de cada cena **com as palavras exatas que ela fala**, na ordem. `narracao.arquivo` aponta para o arquivo
   (vídeo serve: o som é extraído). Use `inicio`/`fim` para cortar silêncio do começo e do fim.
2. **A pessoa deu só o tema.** Pesquise o fato (fontes confiáveis; não invente números, datas ou leis), escreva o texto
   (gancho com pergunta no começo, resposta no fim, 20 a 45 s, frases curtas) e mostre o texto para aprovação antes de
   montar. Sem `narracao.arquivo`, a voz grátis Piper narra o rascunho.

## Montar o roteiro (estilo "mundo")

- `"estilo": "mundo"` sempre. Uma cena a cada frase ou ideia (2 a 4 s). Troque de cenário quando o assunto muda de lugar.
- Cada cena mostra **o que a frase diz**: lugar → cenário (`porto`, `rio`, `floresta`, `vila`, `cidade_lp`, `campo`),
  dado/número/lei → `palco_azul` com `titulo` e objeto (`dinheiro`, `cartela`, `carimbo`, `bandeira`), mundo/países →
  `espaco` com `globo` e `etiqueta`, pessoa → personagem com pose que combine (`aponta`, `explica`, `pensando`,
  `assustado`, `comemora`).
- **Título** nos números, nomes e datas importantes (`"titulo": {"texto": "70.000 sementes", "sub": "De onde...", "em": "70"}`).
- `*asteriscos*` na fala = palavra em laranja na legenda (números, nomes, a palavra-chave).
- Objetos entram **na palavra** em que são ditos (`"entra": {"modo": "surge", "em": "navio"}`); use `cresce` para
  plantas e prédios, `cai` para coisas pesadas, `move` para navio/carro andando.
- Primeiro plano é sobrevoo (`aereo`); para variar use `"camera": {"planos": ["orbita", "rosto", "objeto"]}`.
- Se faltar um objeto ou personagem, **crie** no `motor/mundo.js` (função + `registrarObjetos`) ou em
  `motor/elenco_mundo.js` (`ELENCO_MUNDO`), no mesmo visual: formas simples, `LP(cor)` facetado, cores da paleta `COR`.

## Bonecos novos do editor

A pessoa monta bonecos no editor (`VIDEO DE ANIMAÇÃO/estudio3d/editor/index.html`, também publicado como artefato
"Editor de bonecos") e cola na conversa um JSON com `novo_boneco` (nome), `base` e os campos. Acrescente em
`ELENCO_MUNDO` (`motor/elenco_mundo.js`) com esse nome e os campos (sem `novo_boneco` e `base`), rode
`node "VIDEO DE ANIMAÇÃO/estudio3d/editor/montar.mjs"`, confira numa prévia e use pelo nome em `"tipo"`.

## Gerar e conferir

```bash
python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" "VIDEO DE ANIMAÇÃO/curiosidades/<video>" --previa 1,4,8,12,16,20
```

Olhe a `saida/previa.jpg` (Read) e confira: personagem e objeto certos em cada fala, nada cortado, título e legenda
sem cobrir rosto, sincronia (`linha_do_tempo.json`). Mostre a prévia à pessoa e só então renderize:

```bash
python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" "VIDEO DE ANIMAÇÃO/curiosidades/<video>"
```

Confira o MP4 final (quadros com ffmpeg + `ffprobe`) e entregue com SendUserFile. Os MP4 não vão para o git (pesados);
o roteiro, a prévia e os quadros vão.

## Regras

- Nunca copiar personagem, logo ou marca de canal de terceiros; as referências são de estilo.
- Fatos conferidos. Se a pessoa narrou, não mude o que ela disse; se algo parecer errado, avise.
- Não use as cores nem a logo da PHcont ou da DoctorFit aqui, a não ser que ela peça um vídeo para essas empresas.
- Para a conta **Além de Mim** (Instagram pessoal), siga a seção "Vídeos animados em 3D" da skill `alem-de-mim`
  (cores rosa/bege/marrom, `cor_academia`, `degrade_destaque`).
