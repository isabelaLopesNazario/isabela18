# Raio X do estilo: vídeos "Dino Desmonta" (3D, como se faz / por que é assim)

Estudo de **linguagem** para fazer vídeos novos parecidos, com personagens, histórias e marca **nossos**.
Não copiar o boneco (homem de camisa e gravata com capacete de dinossauro), as histórias nem o nome do canal.
Os vídeos originais, os quadros e as transcrições **não** ficam neste repositório; ficam só as medidas.

Método: o prompt `raio-x-estilo.md` da skill motor-de-estilos (Felipe Borges, licença MIT), aplicado aos 3 vídeos
que a Isabela mandou em 25/12/2026.

| Vídeo | Duração | Quadros | Tema |
|---|---|---|---|
| V1 "Da ideia ao vídeo 3D pronto, sem programar" | 45,6 s | 1.369 (30 q/s) | propaganda do curso do canal |
| V2 "Do papelão rasgado ao carrinho de rolimã" | 126,5 s | 7.592 (60 q/s) | como se faz |
| V3 "Por que a porta da casinha de cachorro não fica no meio?" | 138,0 s | 4.141 (30 q/s) | por que é assim |

## 1. Ficha do estilo (em números)

### Câmera: nunca para (regra fixa)
- Quadros com câmera parada: **0 % (V1), 2 % (V2), 0 % (V3)**. Em todo quadro a câmera está andando, girando em
  volta do personagem ou aproximando.
- O "corte" quase sempre é a própria câmera viajando: no V2 a câmera dá a volta no personagem e muda de ângulo
  a cada 1 a 2 s **sem corte seco** (só 4 cortes secos em 127 s).
- Cortes secos (medidos por diferença entre quadros): V1 37/min (plano mediano 1,3 s), V3 20/min (plano mediano
  2,1 s), V2 2/min. **Faixa permitida:** de plano-sequência contínuo até 1 corte a cada 1,3 s.
- Zoom perceptível em 7 a 19 % dos quadros; aproxima no objeto que está sendo explicado (rolamento, telhado).
- Enquadramentos: geral do mundo (o personagem pequeno no cenário), médio (corpo inteiro grande, ocupando
  60 a 80 % da altura) e detalhe (o objeto enche a tela, a mão do personagem segurando).
- Ação rápida (descer a ladeira, comemorar, sair voando) ganha **linhas de velocidade brancas radiais** e câmera
  que acompanha de perto.

### Mundo e luz
- Mundo 3D low-poly com textura: asfalto com pedrinhas, madeira com veio, grama, casas coloridas com telhado de
  barro, árvores redondas, poste, calçada. Parece um bairro de brinquedo, não um palco.
- Luz de sol de lado, sombras macias, céu azul. Brilho médio V 111 a 161/255; saturação 59 a 126/255
  (cores vivas, sem estourar).
- V3 escurece levemente as bordas (vinheta) para guiar o olho ao centro (estimativa visual).
- Efeitos no mundo: poeira quando algo cai ou bate, faíscas, gotas de suor, interrogação e exclamação vermelhas
  sobre a cabeça, coraçõezinhos, chuva, calor (fogo saindo).

### Personagens
- Um personagem principal grande, de bloco (cabeça, tronco, braços e pernas de caixas arredondadas), cara simples
  (olhos redondos, óculos, sorriso). Figurantes no fundo (vizinho, mecânico) e um bicho (cachorro) quando o tema pede.
- Ele **faz** tudo o que a voz diz: carrega, senta, martela, cai, comemora de braço para cima. Ação com exagero de
  desenho animado (o bumbum pega fogo, o vaso quebra).

### Narração e roteiro
- Voz masculina, rápida e animada: **188 a 211 palavras por minuto** (V1 188, V2 211, V3 204). Nenhuma pausa longa.
- Segunda pessoa o tempo todo: "Se você...", "Então você...", "Só que...".
- **Planta do roteiro (regra fixa nos 2 vídeos de conteúdo):**
  1. Gancho (0 a 5 s): a solução ingênua, em uma frase ("é só sentar num pedaço de papelão e soltar";
     "corta uma porta no meio de uma caixa").
  2. Funciona... até dar errado de um jeito engraçado (bumbum queima; chove na cara do cachorro).
  3. "Então você..." melhora uma coisa. "Só que..." aparece outro problema. Repete 6 a 10 vezes; cada volta
     ensina um nome técnico (rolamento, eixo, beiral, piso elevado) com etiqueta na tela.
  4. Fecho: "Parabéns! Você construiu um(a) ___!" com comemoração.
  5. Chamada: "Quer aprender a fazer esses vídeos? Digite ___." com cartão do perfil.
- Duração dos de conteúdo: **126 a 138 s**. A propaganda tem 46 s.

### Legenda (regra fixa)
- **Uma palavra por vez**, trocando a cada ~0,25 s (duração média de palavra medida: 0,25 a 0,27 s).
- Branca, fonte arredondada bem grossa (tipo Poppins/Montserrat ExtraBold), **contorno preto de ~6 px**, centro em
  **y ≈ 1.335 de 1.920 (70 % da altura)**, letra com ~70 px de altura. Medido no V2, 17,3 s.
- Palavra-chave às vezes em amarelo (ROLAMENTOS, BEIRAL, CASINHA DE CACHORRO).

### Textos dentro do mundo
- **Etiquetas em pílula:** fundo branco, borda colorida (vermelha, azul ou verde), bolinha da mesma cor, texto
  preto em CAIXA ALTA, ~36 px ("• RASPA NO CHÃO", "• NÃO VIRA!", "• GIRA SOLTO"). Aparecem perto do objeto e
  ficam 1 a 3 s.
- **Nome técnico em amarelo inclinado** com contorno escuro, preso no objeto (BASE, EIXOS, PINO CENTRAL, BEIRAL).
- **Onomatopeias** em amarelo/laranja, grandes, tortas: RAAASC!, CRÁS!, POU!, TUNC!, TUM!, BUM!
- Notificação de "se inscreve" deslizando no topo no meio do vídeo (V2, 63 s) e cartão de perfil com botão
  "Seguindo" no fim.

### Som (estimativa: não medido com instrumento)
- Trilha leve e constante por baixo da voz; um efeito para cada ação (pancada, raspão, vidro quebrando, whoosh nas
  linhas de velocidade, "ding" nas etiquetas).

## 2. As 5 regras sem as quais o estilo deixa de ser reconhecível
1. **Câmera sempre andando** dentro de um mundo 3D de brinquedo detalhado e ensolarado.
2. **O personagem faz, com exagero, tudo o que a voz conta.**
3. **Roteiro em escada:** solução ingênua → dá errado de um jeito engraçado → "então você..." → "só que..." → até
   "Parabéns, você construiu!".
4. **Legenda de uma palavra**, branca com contorno preto, a 70 % da altura.
5. **Etiquetas em pílula e nomes técnicos em amarelo** presos aos objetos, mais onomatopeias nas trapalhadas.

## 3. Receita para um vídeo novo nesse estilo
1. Tema "como se faz" ou "por que é assim" com uma escada de 6 a 10 problemas (ex.: "Por que a garrafa de água
   tem o fundo ondulado?", "Do pão duro à rabanada perfeita").
2. Roteiro de 120 a 140 s na planta acima, segunda pessoa, ~200 palavras por minuto.
3. Narração animada: a pessoa grava, ou voz sintética rápida.
4. Cenário 3D por etapa (rua, oficina, quintal), personagem nosso fazendo cada ação.
5. Câmera: um movimento contínuo por frase (orbitar, aproximar, acompanhar); detalhe no objeto quando aparece o nome
   técnico; linhas de velocidade nas ações rápidas.
6. Legenda de uma palavra; etiquetas em pílula e nomes técnicos nos momentos de explicação; onomatopeia em cada
   trapalhada.
7. Fecho com "Parabéns!" e chamada com cartão do perfil.
8. **Prévia de 15 s antes do vídeo inteiro.**

## 4. Cobertura
- **Passada de medição:** todos os quadros dos três vídeos (1.369 + 7.592 + 4.141), cada um comparado com o anterior
  (diferença, histograma de cor, fluxo óptico para movimento e zoom, brilho e saturação).
- **Passada de olho:** folhas de contato com 1 quadro por segundo de cada vídeo (46 + 127 + 138 quadros) e trechos
  quadro a quadro em transições (V2 de 2,6 s a 4,2 s, 15 q/s). **Não** foram vistos todos os quadros a olho;
  as regras de movimento vêm da medição.
- **Fala:** transcrição com tempo de cada palavra (faster-whisper, modelo small) dos três vídeos.
- O que está marcado como estimativa não foi medido com instrumento.
