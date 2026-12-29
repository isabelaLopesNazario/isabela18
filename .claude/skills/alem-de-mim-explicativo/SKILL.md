---
name: alem-de-mim-explicativo
description: Tudo da Além de Mim feito em HTML (ideias, roteiro, cenários, objetos e o próprio vídeo, em páginas HTML com Three.js) e sempre a mesma boneca 3D da conta (pele clara, cabelo castanho longo, blusa rosa, calça preta, Birkenstock), renderizado no estúdio 3D. Estrutura que a usuária aprovou em 25/12/2026, no vídeo "comer bem sem sofrer". Use quando ela pedir um vídeo que explique algo (regras, passos, hábitos, "como fazer"), disser "roteiro em HTML", "bem explicado como o da marmita" ou pedir um vídeo novo para a Além de Mim sobre um tema.
---

# Além de Mim · tudo em HTML, com a mesma boneca

A usuária pediu em 25/12/2026: "pode fazer tudo como HTML: ideias, roteiro, cenários, tudo, só deixando a mesma boneca".
Ela também pediu para deixar isso salvo como skill.

## Tudo é HTML

| Etapa | Arquivo HTML | Como fazer |
|---|---|---|
| Ideias | `alem-de-mim/trabalho/ideias.html` | uma página com um cartão por ideia: gancho, tema e as regras ou passos que o vídeo vai explicar (mesmo visual do `roteiro.html`) |
| Roteiro | `curiosidades/<pasta>/roteiro.html` | `python3 estudio3d/roteiro_html.py curiosidades/<pasta> [--quadros]` |
| Cenários e objetos | `estudio3d/motor/*.js` | Three.js carregado pela página do vídeo: cenários em `alem.js`, comida em `comida_adm.js`, tudo com o prefixo `adm_` |
| O vídeo | `curiosidades/<pasta>/projeto/index.html` | o `gerar.py` monta a página com a boneca, os cenários, a legenda e as etiquetas |

A página do vídeo é determinística:
- `window.renderFrame(t)` desenha o instante `t`, em segundos, e `window.DURATION` dá a duração total.
- Para assistir no navegador com som:
  - rode `cd curiosidades/<pasta>/projeto && python3 -m http.server 8000`;
  - abra `http://localhost:8000/?assistir` e clique na tela.
- O MP4 para postar sai dessa mesma página, quadro a quadro, com o render do `gerar.py`.

Siga junto a skill `alem-de-mim` (identidade, cores, legenda, calendário) e o fluxo da equipe do `CLAUDE.md`
(pesquisa → supervisor → programador → juiz → entrega).

## Personagem: boneca do estúdio ou HTML puro

Em 29/12/2026 a usuária liberou: "não precisa usar a mesma boneca, pode ser feita em HTML também". Há dois caminhos:
1. **A boneca do estúdio** (`"bonecos": "nossos"`, `"tipo": "menina"`, bloco `cores` copiado de `curiosidades/alem_de_mim_marmita_v2/roteiro.json`), renderizada pelo `gerar.py`.
2. **Tudo num arquivo HTML** com Three.js (modelo: `curiosidades/alem_de_mim_marmita_html/marmita.html`), com personagens e cenários desenhados no próprio arquivo, `window.renderFrame(t)` e `window.DURATION`.
   - No primeiro teste desse tipo (marmita) ela aprovou as explicações, mas achou a boneca simples demais. Nesse caminho, capriche no personagem (rosto expressivo, cabelo, roupa, proporções bonitas) e mostre uma prévia antes do vídeo inteiro.

## Como estruturar a explicação (o que a deixou "bem explicado")

1. **O erro:** o que todo mundo tenta fazer, com os objetos do erro na tela e um X vermelho em cada um.
2. **O resultado:** o erro dando errado, encenado. Exemplo: ela no sofá com a pizza, com "DIA 3".
3. **Regras numeradas.** Cada regra é uma cena própria, com:
   - a etiqueta `REGRA N · NOME CURTO` no topo, como marca `pilula` com `dur` 3.2;
   - a fala começando com "Regra N:";
   - **a boneca fazendo a ação**: segurando o objeto, apontando, trocando uma coisa pela outra;
   - **o objeto grande, ao lado dela**, entrando com `surge` ou, se forem vários itens, com `anim` `enche`.
4. **Final:** "Parabéns", a frase que resume o que a pessoa aprendeu e "Salva e manda pra amiga que…".

Uma ideia por cena. Nada de lista de itens numa sala só.

## Passo a passo

1. **Roteiro em JSON.** Pasta nova `VIDEO DE ANIMAÇÃO/curiosidades/alem_de_mim_<tema>/roteiro.json`:
   - parta das chaves gerais (tudo menos `cenas`) de `alem_de_mim_marmita_v2/roteiro.json`;
   - escreva as cenas na estrutura acima.
2. **Roteiro em HTML:** `python3 estudio3d/roteiro_html.py curiosidades/alem_de_mim_<tema>` gera `roteiro.html`.
   - Cada cena vira um cartão com a etiqueta, a fala, o que a boneca faz e o que aparece na tela.
   - Mande o `roteiro.html` para a usuária ler e aprovar antes de gastar tempo com render.
3. **Narração:** `cd estudio3d && python3 voz_edge.py ../curiosidades/<pasta> --ritmo +16% --tom +6Hz`.
4. **Prévia:** `python3 estudio3d/gerar.py curiosidades/<pasta> --previa t1,t2,...`, um tempo por cena.
   - Confira se a boneca aparece inteira e se o objeto está grande e não cortado.
   - Rode `python3 estudio3d/roteiro_html.py curiosidades/<pasta> --quadros`: tira um quadro de cada cena e põe nos cartões.
5. **Render completo** em segundo plano. Depois confira duração, loudness (cerca de −14 LUFS) e um quadro por cena.
6. **Juiz** (`CLAUDE.md`) antes de entregar. Depois commit e push no branch de trabalho.

## Câmera no ritmo do vídeo da corrida (a usuária pediu em 25/12/2026)

- A marmita v1 deu tontura: 4 planos por cena (troca a cada ~1,2 s) com a câmera aberta varrendo a cozinha.
- A usuária aprovou o movimento do vídeo da corrida (`alem_de_mim_5km`): "no momento certo, sincronização muito boa".
- Use o mesmo: `giro` 1.0, `voo` true, `max_plano` 2.5 e um plano a cada ~2,5 s (cena de 5 s: `["geral","geral"]`; de 6 a 7,5 s: três), nunca 4 trocas numa cena curta.
  - A lista precisa ter `ceil(duração/2.5)` planos: o que faltar vira close no rosto e esconde o objeto.
- `camera_suave` (motor) fica disponível se ela pedir câmera mais parada.

- **Nada de letras em cima da cabeça dela** (a usuária pediu em 29/12/2026): placas, balões e carimbos ficam ao lado dela, no objeto (celular, balcão, parede) ou embaixo, nunca acima nem sobre a cabeça ou o rosto.

## Enquadramento (aprendido na marmita)

- Em cena com objeto, use `"camera": {"planos": ["geral","geral"], "margem": 1.16}`, com `max_plano` 2.5.
  - Com `max_plano` menor, liste um plano para cada trecho: o que não estiver na lista vira close no rosto e esconde o objeto.
- Em cena só com a boneca segurando algo, use `["medio","medio"]`.
- Posições na cozinha (`adm_cozinha`):
  - boneca em (−3.5, −6), `rot` 0.2;
  - bancada e objetos em x ≈ −0.9, z ≈ −6.4, `escala` 0.55 a 0.75;
  - itens em cima da bancada em y ≈ 1.42.
- Sala: boneca em (−1, −4), objeto em x ≈ 1.0. Parque e montanha: boneca em (0, 2.5), `rot` 0.
- Quarto (`adm_quarto`): a cama ocupa x de −9.2 a −2.8 e z de −10.5 a −2.5. Boneca em (−0.8, −4.6), objeto em x ≈ 1.8. Nunca x < −2.5 no quarto: ela fica dentro da cama.
- Objetos que flutuam acima da cabeça, como pratos ou ícones: y ≈ 7.6 no parque.

## Objetos prontos

- **Comida:** em `estudio3d/motor/comida_adm.js`:
  - avulsos: `adm_rosquinha`, `adm_pao`, `adm_lata`, `adm_copo_limao`, `adm_fatia_pizza`, `adm_potinho`, `adm_x`;
  - conjuntos: `adm_caixa_pizza`, `adm_ilha`, `adm_armario_miojo`, `adm_marmitas`, `adm_prato_grande`, `adm_temperos`, `adm_pratos_8020`.
- **Gerais:** em `estudio3d/motor/alem.js`.
- **Objeto na mão:** `"segura": {"tipo": ..., "mao": "D", "escala": 1.1, "de": {"em": "palavra"}, "ate": {"em": "palavra"}}`.
  - Para trocar uma coisa pela outra, use uma lista com dois `segura`.
- **Objeto novo:** se o tema pedir, crie-o em `comida_adm.js` ou num arquivo novo importado em `runtime.js`, com o prefixo `adm_`.
  - Se ele tiver vários itens, coloque-os em `userData.itens` para o `enche` funcionar.
  - O aumento de cada item fica num grupo interno, porque o `enche` mexe na escala do grupo de fora.
