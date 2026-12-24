---
name: doctorfit
description: Identidade da DoctorFit (academia) para editar vídeos verticais no mesmo padrão de edição já aprovado (tela dividida, legenda, transições leves, final calmo) com o visual editorial da academia, e para criar carrosséis do Instagram (1080x1350) no mesmo estilo. Use quando a pessoa escrever /doctorfit, "DoctorFit", "Doctor Fit", ou mandar um vídeo de academia, treino, musculação ou saúde para editar, ou pedir um carrossel/post para a academia. Junto com esta, siga o processo da skill edicao-video. NÃO use para a PHcont (contabilidade) e nunca use as cores ou a logo da PHcont aqui.
---

# DoctorFit: identidade da academia

**Palavra-chave:** `/doctorfit`.

**O jeito de editar é o mesmo da PHcont**: siga a skill **`edicao-video`** (processo e gerador) e o layout aprovado
descrito na skill **`phcont`** (ela em tela cheia no começo e no convite final, tela dividida no meio, gráfico em tela
cheia, legenda fora do tronco, transições leves, final calmo com a logo).

**O que muda é só a marca**: as cores, a logo e o nome na pílula vêm do `marca.json` desta skill. Nunca use as cores,
a logo nem o nome da PHcont num vídeo da DoctorFit.

Pastas da DoctorFit no repositório: `doctorfit/bruto/`, `doctorfit/trabalho/`, `doctorfit/edicao/`,
`doctorfit/final/`, `doctorfit/estilo/`.

## Identidade (preenchida a partir da logo, do feed e das amostras da cliente)

Material salvo em `doctorfit/estilo/` (logo original, feed, referências e `previa_cores.png`). A logo com fundo
transparente está em `assets/logo_transparente.png`. No projeto, copie para `edicao/assets/logo_doctorfit.png`.

**Visual da marca:** fundo preto/grafite, **verde-limão neon** como destaque, texto branco. Os títulos do feed são em
letra condensada **em itálico** e caixa-alta (branco + palavra-chave em limão), com um tracinho limão embaixo e curvas
limão decorativas. O tom é energético e motivacional ("MotivAÇÃO, DedicAÇÃO…", "ON foco / OFF desculpas").

| Cor | Hex | De onde veio | Uso |
|---|---|---|---|
| Verde-limão | `#CCF200` | feed (logo `#D0EC5C`) | destaque: títulos, caixa da legenda, barras, bordas ativas, barra de progresso |
| Preto | `#0C0C0C` | feed | texto sobre o limão, base dos fundos |
| Branco | `#F8F8F8` | logo | texto principal |
| Verde-escuro | `#447038` | amostra da cliente | cor de apoio da marca (reserva; o fundo editorial atual é grafite) |
| Verde | `#50B434` | amostra da cliente | cor de apoio da marca (reserva) |
| Vermelho | `#D63A3A` | referência ON/OFF | lado negativo das comparações (o "OFF") |

## Feed real da academia (@doctorfitpalhoca) e capas do feed

Print do feed: `doctorfit/estilo/marca/feed_doctorfitpalhoca.png`. O padrão das capas de lá: **foto real de professor ou
aluno** (camiseta DoctorFit) em ambiente da academia com luz verde; título em **condensada itálica pesada maiúscula**
(estilo Anton/Bebas inclinado), branco com palavras-chave em **verde-limão**, às vezes uma palavra numa **caixa limão
com texto preto**, e um **traço limão** sob o título; título no lado esquerdo ou embaixo, sem cobrir o rosto.

Referências de capa que a cliente gosta (`doctorfit/estilo/referencias/capas/ref_01…11.jpg`): tipografia empilhada
(MotivAÇÃO), serifada grande com palavra em caixa colorida, chave ON/OFF, serifada com palavra em itálico misturado,
texto sobre foto de céu/paisagem com "seleção" e cursor, títulos de cinema com letra manuscrita, cartazes de corrida
(condensada fina + itálica + traço vermelho + rodapé técnico), "GYM TIME" com objeto passando por cima do texto,
vidro fosco sobre foto, "MOVIMENTO É SAÚDE" com curvas limão, frase com caixa atrás de parte do texto.

## Visual das telas animadas no vídeo (estrutura igual à PHcont, visual editorial)

A cliente escolheu **a mesma estrutura da PHcont** (tela dividida com a animação em cima e ela embaixo, gráfico em tela
cheia etc.), mas com o visual das referências editoriais em `doctorfit/estilo/referencias/ed_*.jpg`:

- **Fundo:** grafite com brilho suave, **granulado de filme** e **curvas grossas em verde-limão** saindo das bordas.
  Sem grade, sem estrelas e sem vidros flutuando, que eram coisa da PHcont.
- **Etiqueta do topo:** microtexto editorial "**//** DOCTORFIT", com as barras em limão. Não é pílula.
- **Títulos:** condensados retos em caixa-alta (Oswald 700) com a **palavra-chave em serifada itálica limão**
  (Playfair Display), como em "NÃO É SÓ *correr*" e "A arte de *recalcular*".
- **Cartões de vidro fosco** (translúcidos com desfoque), borda limão no item ativo.
- **Legenda:** caixa limão com texto preto.

Tudo isso já está no `css_extra` do `marca.json`. O gerador da `edicao-video` aplica sozinho.
Prévia aprovável: `doctorfit/estilo/previa_cores.png` (versão 1) e a prévia editorial gerada a partir deste `marca.json`.

## Carrossel do Instagram

Gerador: `scripts/gerar_carrossel.py <roteiro.json> <pasta de saída>`. Ele cria PNGs 1080x1350 prontos para postar. O
formato do roteiro está no topo do script. Tipos de slide:

| Tipo | Uso | Visual |
|---|---|---|
| `capa` | 1º slide, o gancho | foto em tela cheia, título enorme (150 px), rótulo "// TEMA", tracinho limão, rodapé editorial com 3 palavras separadas por linhas finas |
| `texto` | slides do meio | foto mais escurecida (ou fundo grafite), título médio e texto; `"vidro": true` põe o bloco num cartão de vidro fosco |
| `cta` | último slide | título e botão limão "AGENDE SUA AULA EXPERIMENTAL! ›" |

Marcação no texto: `*palavra*` = serifada itálica limão; `!palavra!` = condensada limão; `**palavra**` = negrito limão
no texto corrido. Todo slide leva a logo no canto superior esquerdo, a numeração "01/08" à direita e uma curva limão.

Fluxo: peça à pessoa o **tema ou o texto** e as **fotos reais da academia** (alunos, professores, equipamentos). Não
use fotos de banco nem as imagens de referência num post de verdade. Escreva o roteiro (6–8 slides: capa → problema →
explicação → prova/benefício → CTA), mostre os textos para aprovar e só depois gere. Entregue as imagens com
`SendUserFile` e salve em `doctorfit/final/carrosseis/<tema>/`.

Referências de carrossel: o feed da academia (`doctorfit/estilo/marca/feed_instagram.png`) e as `ed_*.jpg`.

**Final do vídeo e chamada (confirmado pela cliente):** chamada padrão "**Agende sua aula experimental!**". Os vídeos brutos
da DoctorFit **já terminam com a tela da logo**: use essa tela (extraia à parte, desacelere a entrada e segure ~2 s,
com dissolvência suave, como na PHcont). Não crie vinheta nova. Entregue sempre **vídeo + capa + legenda**.

## Variar a cada vídeo e carrossel

Como na PHcont, a cliente não quer a mesma receita sempre. Mantenha a identidade (preto, verde-limão, logo, títulos
editoriais) e **mude o estilo das telas e dos slides a cada entrega**: varie a composição (texto atrás da pessoa, vidro
fosco, palavra gigante, tipografia empilhada como "MotivAÇÃO", chave ON/OFF), os efeitos e as curvas. Anote cada entrega
num histórico nesta seção (data, tema, estilo, o que foi novo).

## Histórico de entregas

| Entrega | Arquivo | Estilo |
|---|---|---|
| Capa do feed: Novembro Azul (1080x1440, 3:4) — **APROVADA** | `doctorfit/final/doctorfit_novembro_azul_capa.png`, fonte `doctorfit/capas/novembro_azul/capa2.html` | **modelo da própria cliente** (`estilo/referencias/capas/ref_novembro_azul_cliente.png`): logo no alto à esquerda, título Anton inclinado em 2 linhas (branco + verde-limão), traço limão, subtítulo Poppins itálico, **laço 3D recortado da referência** (`laco_final.png`) colado ao título, curvas limão nos cantos, foto inteira com o alto escurecido, frase de fechamento centralizada no pé com degradê |
| Capa do feed: Consciência Negra (1080x1440) | `doctorfit/final/doctorfit_consciencia_negra_capa.png`, fonte `doctorfit/capas/consciencia_negra/capa_df.html` | 1ª versão em marrom/dourado (refs) foi **recusada: a cliente quer sempre a estética DoctorFit** (preto, verde-limão, branco). Final: logo no alto à esquerda, título Anton inclinado (branco + "NEGRA" limão), data em caixa limão, frase Poppins itálico, **punho em gravura CC0 recolorido em branco** com sol de raios limão, faixa de padrão africano em limão/branco/verde-escuro à direita, curva limão no canto |
| Capa do feed: Consciência Negra **com foto real** (1080x1440) | `doctorfit/final/doctorfit_consciencia_negra_capa_foto.png`, fonte `capa_foto.html` | foto da aluna treinando com kettlebell (enviada pela cliente); topo escurecido com logo + título Anton inclinado ("DIA DA CONSCIÊNCIA" branco, "NEGRA" limão) + traço; data em caixa limão e frase alinhadas à direita sobre os tatames escuros; curva limão no canto. Também foram geradas 3 opções sem foto (`opcao_a/b/c`) |

| Vídeo: Treino na melhor idade (v5, 47 s) | `doctorfit/final/doctorfit_treino_melhor_idade_v5.mp4`, projeto `doctorfit/edicao_idoso/` (`montar_base.py` corta os trechos, `gerar.py` monta, `trilha.py` põe a música) + capa `doctorfit_treino_melhor_idade_capa.png` + legenda | vídeo **sem fala** (montagem dos exercícios): trechos de ~6 s com dissolvência suave, título "TREINO NA *melhor idade*", **cartão por exercício centralizado no meio-baixo da tela** (número limão + nome + benefício), **final com o abraço em câmera lenta e parado no fim, "Nunca é tarde para *começar.*" por ~5 s** (a cliente adorou), logo do bruto + botão "AGENDE SUA AULA EXPERIMENTAL!". **Som: só trilha calma de piano gerada por código, sem o som de fundo original** (pedido da cliente). Tema delicado → tudo lento e limpo. |

| Carrossel: Treino na terceira idade (8 slides) — **APROVADO** | `doctorfit/carrossel/terceira_idade/final/`, fonte `gerar.py` + `render.cjs` | **mesmo estilo editorial do carrossel aprovado da PH** nas cores DoctorFit: moldura fina limão, numeral itálico + fio + rótulo, título Oswald com parte em Playfair itálico limão, lista com ícones em círculo e linhas finas, cartões, 1 slide claro, rodapé logo + "2 / 8". **Foto só na capa, no slide do tema que combina (senhora no equilíbrio) e no último**; o resto com fundo preto. Recusados nesse carrossel: "foto em todo slide", "cara de artigo" com muito texto, frases soltas nos cantos, slides só com 1 frase. |
| Carrossel: Por que treinar com peso livre? (7 slides) — **APROVADO** (capa: foto de corpo inteiro, subida e com leve zoom 1.15 nela, título embaixo; slides 2 a 6 em versão CLARA e LIMPA a pedido da cliente: fundo off-white #f7f7f2 com MOLDURA PRETA de 2,5 px (a cliente achou "muito branco" sem ela), sem fio e sem granulado, destaques em marca-texto limão; slide final com a FOTO DA MÁQUINA DE PLACAS que a cliente mandou (recusados: halteres recortados, foto inteira da academia; a versão sem foto foi substituída), texto e botão limão embaixo; 1ª versão "Por que não usamos máquinas?" foi RECUSADA: a academia TEM máquinas, nunca dizer que não usa; mostrar os benefícios do peso livre como complemento) | `doctorfit/carrossel/sem_maquinas/final/doctorfit_peso_livre_*`, fonte `gerar.py` + `render.cjs` | mesma família do carrossel aprovado da terceira idade, variando a composição: capa com a aluna no agachamento, slide de comparação neutra **MÁQUINA (branco) x PESO LIVRE (limão)** + "os dois se completam", slide claro com aspas grandes, cartões 2x2 numerados, **número gigante "45 MIN"**, final com halteres (foto da academia **recortada para não aparecer máquina**) + "Comenta LIVRE" + botão. Cuidado: a classe `.on` já é usada para mostrar o slide; não use `.on`/`.off` em elementos internos. |

| Vídeo: Maior aprendizado de 2026 + presentes de Natal da equipe (v1, 87 s) | `doctorfit/final/doctorfit_aprendizados_2026_v1.mp4`, projeto `doctorfit/edicao_cestas/` (`transcrever.py`, `montar.py` corta/junta, `sobrepor.cjs` gera legenda/nomes/títulos, `final.py` cola e normaliza) + capa `doctorfit_aprendizados_2026_capa.png` + legenda | 26 vídeos curtos de celular: **gancho** com a melhor frase ("Esse ano eu vi o quanto eu sou capaz") e o título "QUAL FOI O SEU / MAIOR APRENDIZADO?" no alto; depoimentos curtos de alunos com etiqueta "// NOME · ALUNA"; passagem "E QUEM FAZ ISSO ACONTECER... ganhou um presente de Natal" sobre o professor andando na academia; entregas das caixas para a equipe; tela final "FELIZ NATAL / e que venha 2027!" + logo. Legenda no padrão aprovado (Poppins 500, caixa limão 75% e cantos retos). Equipe = camiseta preta DoctorFit. Trecho com -ss + `setpts=PTS-STARTPTS,fps=30:round=near` (sem quadro repetido no começo de cada corte). |

## Legenda do post (DoctorFit)

A cliente prefere legenda **simples e curta**: 1 frase de abertura com emoji, 1 frase com a mensagem, 1 pergunta para
engajar, 5–6 hashtags (#DoctorFit e #Palhoça sempre). Modelo aprovado: `doctorfit/final/doctorfit_novembro_azul_legenda.txt`.

## Imagens de terceiros

Quando não houver foto da academia: use só imagens com licença livre para uso comercial (CC0/domínio público), encontradas
pela API do **Openverse** (`api.openverse.org/v1/images/?q=...&license_type=commercial,modification`); Unsplash/Pexels bloqueiam acesso
automático. Guarde o crédito num `CREDITOS.txt` ao lado da capa. Nunca use as fotos das referências (outras marcas, fotos de imprensa).

## Preferências da cliente para a DoctorFit

- **Legenda queimada no vídeo (aprovada):** letra limpa Poppins 500 ~44 px, caixa limão meio transparente (75%), cantos retos, na altura da cintura/bermuda (y ~1330 de 1920); não legendar o que já está escrito na tela; manter a qualidade original do vídeo enviado.
- **Sempre a estética da DoctorFit**, mesmo em datas comemorativas: fundo preto/grafite, títulos em verde-limão e branco, título Anton inclinado. Cores do tema (azul do Novembro Azul, marrom/dourado etc.) entram só como detalhe, nunca como paleta principal.

## Vídeo de prova/conquista de aluno (aprovado: Katiara MTB v13, `doctorfit/edicao_mtb`)

- Cortes secos no ritmo, só trechos bons: cortar antes de a câmera abaixar ou virar (nada de "câmera descendo" no fim do take).
- **Zoom leve que acompanha a aluna** (`enquadrar.py`): ela sempre em destaque, zoom 1,3–1,6 (vídeos de celular 720p não aguentam mais).
- **Sem sombra preta forte embaixo**: gradiente leve (máx. ~0,38) e contorno suave no texto. Cartão dos números pequeno, fundo escuro transparente **sem desfoque** (o blur vira retângulo borrado na troca de cena).
- Foto do pódio no lugar natural, título centralizado embaixo podendo sobrepor a foto. Títulos das fotos com professores centralizados embaixo.
- Ela preferiu **sem música** (a trilha gerada ficou repetitiva). Visual "clean" demais foi recusado: manter limão itálico + rótulos "//".
- Transições: **nada de fundo desfocado** atrás de foto (vira "retângulo borrado"); foto que não preenche a tela vai sobre preto. **Sem piscada preta**: a 1ª foto fica inteira antes de o vídeo acabar, e a última fica embaixo até a logo cobrir tudo.
- Estabilização: `vidstabtransform smoothing=12:optzoom=2` (zoom automático). Com `optzoom=0` a borda vira uma faixa esticada/borrada quando a câmera vira rápido.
