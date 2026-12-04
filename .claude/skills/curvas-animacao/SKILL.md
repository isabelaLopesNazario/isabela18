---
name: curvas-animacao
description: Regras de curvas de velocidade (Easy Ease, Ease In, Ease Out, influência %, Linear, Hold, Bézier) para as animações dos vídeos e carrosséis animados, no jeito do gráfico de velocidade do After Effects, traduzidas para GSAP no HyperFrames. Use junto com a skill edicao-video sempre que criar ou ajustar animações (palavras entrando, cartão encolhendo, gráficos crescendo, transições), ou quando a pessoa falar em "easy ease", "curva", "suavizar", "mais elástico", "keyframe", "velocidade da animação" ou "ficou duro/robótico".
---

# Curvas de animação (Easy Ease no código)

Toda animação tem duas chaves (keyframes): **saída** (onde começa) e **entrada** (onde chega). O que dá a sensação de
"profissional" é a **velocidade** entre elas, não só a posição. Esta skill traduz os controles do editor de curvas
(After Effects / gráfico de velocidade) para o GSAP que usamos no HyperFrames.

## Os conceitos (iguais aos do editor de curvas)

| No editor | O que faz | Sensação |
|---|---|---|
| **Linear** | velocidade constante, sem acelerar nem frear | mecânico, robótico (só para coisas que crescem sem parar, como barra de progresso) |
| **Easy Ease** (F9) | sai devagar, acelera no meio, chega devagar | natural, calmo (padrão) |
| **Ease Out** (Ctrl+Shift+F9 no AE) | **sai** devagar da chave | arranque suave |
| **Ease In** (Shift+F9) | **chega** devagar na chave | pouso suave (o mais usado em entrada de texto) |
| **Influência %** | quanto tempo a curva gasta freando/acelerando (33% padrão; 60–90% = bem mais suave e "premium") | quanto maior, mais "manteiga" |
| **Velocidade %/s** | velocidade exata na chave (0 = parado na chave) | 0 nas duas pontas = começa e termina parado |
| **Hold** | não interpola: pula de valor | corte seco (evitar, a cliente não gosta) |
| **Auto Bézier / alças separadas** | curvas diferentes na entrada e na saída da mesma chave | movimento contínuo entre várias chaves |

## Tradução para GSAP

Com velocidade 0 nas pontas, a curva do editor vira uma **cubic-bezier**:

```
saída com influência o (0–1) e entrada com influência i (0–1)  →  cubic-bezier(o, 0, 1 - i, 1)
lado linear (sem ease)                                          →  use ~0.33 no x e no y daquele lado
```

Carregue o plugin e crie as curvas uma vez no topo do script:

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/CustomEase.min.js"></script>
<script>
gsap.registerPlugin(CustomEase);
// curva(o, i) = Easy Ease com influência de saída o e de entrada i
const curva = (nome, o, i) => CustomEase.create(nome, `M0,0 C${o},0 ${1 - i},1 1,1`);
curva("ee33", .33, .33);   // Easy Ease padrão do After Effects
curva("ee80", .80, .80);   // Easy Ease forte: transições de tela, cartão encolhendo/crescendo
curva("pouso", .33, .85);  // Ease In forte: chega bem devagar (palavras, cartões, selos)
curva("arranque", .85, .33); // Ease Out forte: sai devagar e acelera (saída de texto para cima)
</script>
```

Depois é só usar o nome: `tl.to("#cardbox", {..., ease:"ee80"}, t)`.

Equivalências rápidas quando não quiser o plugin (curvas prontas do GSAP):

| Curva do editor | GSAP pronto |
|---|---|
| Easy Ease 33% | `"sine.inOut"` / `"power1.inOut"` |
| Easy Ease 70–80% | `"power3.inOut"` / `"expo.inOut"` (mais forte) |
| Ease In forte (pouso) | `"power3.out"` / `"expo.out"` |
| Ease Out forte (arranque) | `"power2.in"` / `"power3.in"` |
| Linear | `"none"` |
| Overshoot leve (passa um pouco e volta) | `"back.out(1.4)"`. Use pouco: a cliente prefere calmo |

Atenção: no GSAP `.out` = **termina** devagar (Ease **In** do After Effects, que é a chave de chegada) e `.in` =
**começa** devagar. Os nomes são ao contrário, então confira pelo efeito, não pelo nome.

## Receita por tipo de elemento (de acordo com as preferências das clientes)

| Elemento | Duração | Curva | Observação |
|---|---|---|---|
| Letra por letra das palavras grandes | 0,5 s por letra, stagger 0,045 | `pouso` (ou `power2.out`) | entra exatamente quando a palavra é falada |
| Saída dos textos (sobem e somem) | 0,45 s | `arranque` (ou `power2.in`) | todos juntos, sincronizados com a troca de tela |
| Tela cheia → cartão e cartão → tela cheia | 0,8–1,0 s | `ee80` (ou `power3.inOut`) | sem zoom e sem "vai e vem" |
| Cartões, selos, ícones | 0,5–0,7 s | `pouso` | no máximo `back.out(1.4)` para um selo de destaque |
| Gráficos e barras crescendo | do início até a próxima troca de tela | `"sine.out"` ou `"none"` | **nunca parar no meio**: o gráfico cresce até a tela sair (a cliente reclamou de gráfico "travado") |
| Contadores (2026 → 2033) | 1,2–1,8 s | `"power1.inOut"` | número arredondado no onUpdate |
| Legenda | 0,3 s | `"power2.out"` | só aparecer, sem pular |
| Logo final | 0,6–0,9 s | `"sine.inOut"` | dissolvência calma |

Regras gerais:
- **Nunca Hold** (corte seco no valor) em texto ou tela: sempre alguma curva.
- **Linear só** para o que cresce sem parar (barra de progresso, linha do tempo, gráfico que acompanha a fala).
- Movimento grande pede **mais influência** (curva mais forte) e mais tempo; movimento pequeno, menos.
- Tudo que entra junto usa a mesma curva, para parecer um único movimento.
- Se a cliente disser "ficou duro/robótico": aumente a influência (troque por `ee80`/`pouso`) e alongue 0,2–0,3 s.
  Se disser "ficou lento/mole": diminua a duração antes de mexer na curva.

## Conferir

Faça um snapshot no meio da animação (por exemplo a 40% e a 80% do tempo dela). Com Easy Ease forte, a 40% o elemento
ainda está perto do começo e a 80% já está quase no lugar. Se estiver no meio do caminho nos dois, a curva está linear
demais.
