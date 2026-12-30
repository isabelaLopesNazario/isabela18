# DoctorFit · dia a dia (Reels 9:16) · roteiro

118 bpm (1 batida = 0.508 s) · **45.8 s** (90 batidas) · 30 fps · sem whoosh · zoom discreto

## Gancho (0-3 s)

- **A** (escolhido, ajustado ao enquadramento): IMG_6801 6,55-8,07 (cumprimento + porta abrindo) + 9,70-11,23 (entrando no salão vazio); o 8,1-9,6 tem desfoque/braço, com 'O QUE ACONTECE ANTES DE *você chegar?*' (curiosidade verdadeira: o vídeo inteiro responde)
- **B**: IMG_6664: chegada por fora com 'UM DIA NA *DoctorFit*' (claro, mas a imagem é parada e o prédio tem a marca de outra empresa)
- **C**: contraste porta fechada x aula cheia: 6801 (1,5 s) + 6754 (1,5 s) com 'DA PORTA *fechada*... À AULA *cheia*' (forte, mas entrega o final e são 2 cortes secos em 3 s)

Por quê: A tem movimento real no 1o quadro, mostra a marca por dentro e cria a pergunta que só se responde assistindo; é honesto (é exatamente o que o vídeo mostra).

## Capítulos (textos)

Estilo: rótulo `// 0X` em Poppins limão pequeno + título Anton itálico branco + palavra em Playfair itálico limão + traço limão. Entra 1 batida depois do corte, fica 3 batidas, sai com fade de 0,3 s.

- **gancho**: `// DOCTORFIT · BASTIDORES` O QUE ACONTECE ANTES DE *você chegar?* · posição: alto, y 280-640 (ele está de costas, cabeça em y~600-750 no fim do take); alinhado à esquerda
- **01**: `// 01` ABRINDO A *casa* · posição: embaixo, y 1380-1640 (rosto dele fica no terço de cima, à esquerda)
- **02**: `// 02` SISTEMA E *equipe* · posição: embaixo, y 1500-1720, sobre o balcão (rosto no topo da tela)
- **03**: `// 03` CUIDANDO DE CADA *detalhe* · posição: alto à esquerda, y 260-560, sobre a parede/TV (rosto dele entra pela direita no meio)
- **04**: `// 04` HORA DA *aula* · posição: embaixo, y 1420-1700, sobre o piso verde (rostos ficam no meio da tela)

Sem horário ("06:00") na tela: não sabemos a hora real de cada cena. Se a cliente informar o horário de abertura, dá para trocar o rótulo `// 01` por `// 06:00`.

## Ordem final (bate com TRECHOS do montar.py)

| # | cap. | arquivo | início | fim | bat. | timeline | motivo |
|---|---|---|---|---|---|---|---|
| 1 | gancho | IMG_6801.mp4 | 6.547 | 8.072 | 3 | 0.00-1.53 | cumprimento da equipe e a porta de vidro se abrindo (começa 5 quadros depois de 6,38: 1o quadro mole; termina 8,07, antes do desfoque de 8,1 s) |
| 2 | gancho | IMG_6801.mp4 | 9.700 | 11.225 | 3 | 1.53-3.07 | entrando no salão vazio com a parede 'Seja mais forte' (continua o movimento da porta) |
| 3 | 01 | IMG_6664.mov | 0.000 | 2.034 | 4 | 3.07-5.10 | chegando por fora (corta antes de sair do quadro, 2,2 s) |
| 4 | 01 | IMG_6665.mov | 1.000 | 2.525 | 3 | 5.10-6.60 | subindo a escada, rosto aparece (corta antes de a cabeça sair pelo topo) |
| 5 | 01 | IMG_6801.mp4 | 0.000 | 2.034 | 4 | 6.60-8.63 | caminhando até a porta (corta antes do braço entrar) |
| 6 | 01 | IMG_6771.mp4 | 0.900 | 3.951 | 6 | 8.63-11.70 | ligando a tomada (0,9-4,0) |
| 7 | 02 | IMG_6782.mov | 0.300 | 3.859 | 7 | 11.70-15.27 | conferindo o sistema no tablet, por cima do ombro |
| 8 | 02 | IMG_6722.mp4 | 3.100 | 5.642 | 5 | 15.27-17.80 | close com a logo no peito; colega chega ao fundo e ele vira para falar |
| 9 | 02 | IMG_6778.mov | 0.100 | 1.625 | 3 | 17.80-19.33 | passando pela cabine de vidro (leva para a manutenção) |
| 10 | 03 | IMG_6790.mp4 | 2.800 | 6.359 | 7 | 19.33-22.87 | limpando o banco (2,8-6,4: rosto inteiro) |
| 11 | 03 | IMG_6773.mov | 0.000 | 2.034 | 4 | 22.87-24.90 | close do WD-40 sendo preparado (antes do tremido de 2,45 s) |
| 12 | 03 | IMG_6774.mp4 | 0.000 | 1.017 | 2 | 24.90-25.93 | spray na guia da máquina (só o 1o segundo) |
| 13 | 03 | IMG_6784.mp4 | 1.370 | 2.895 | 3 | 25.93-27.47 | guardando os halteres, abaixado (1,37-2,90: corta antes de ele levantar e a cabeça sair pelo topo) |
| 14 | 03 | IMG_6788.mov | 0.330 | 2.364 | 4 | 27.47-29.50 | pausa para a água (depois do tranco inicial) |
| 15 | 04 | IMG_6727.mp4 | 0.200 | 4.268 | 8 | 29.50-33.57 | professor vindo pela academia com a aluna ao fundo (até 4,3 s) |
| 16 | 04 | IMG_6732.mp4 | 0.500 | 5.076 | 9 | 33.57-38.13 | aula em grupo, professor trazendo o banco (0,5-5,08; depois do tranco de 0-0,45) |
| 17 | 04 | IMG_6754.mov | 1.900 | 6.476 | 9 | 38.13-42.70 | supino em 1o plano e a aula cheia ao fundo (depois do solavanco 1,45-1,8) |
| fim | - | fim.png | - | - | 8 | 41.70-45.77 | dissolvência de 2 batidas sobre o fim do 6754, zoom 1,00->1,02; acorde final no tempo forte em 42.70 s, trilha desce nas últimas 4 batidas |

Ordem pedida pela cliente: abrindo, equipe, aula, manutenção. Troquei manutenção e aula de lugar: a manutenção acontece antes de os alunos chegarem (a história fica lógica) e a aula cheia é o momento com mais gente e energia, por isso fecha o vídeo. Se ela quiser a ordem literal, basta mover o bloco 03 para depois do 04.

Fora do corte: IMG_6785 inteiro (nunca mostra o rosto inteiro, só cabelo/meia cara na borda), IMG_6784 depois de 2,9 s (cabeça sai pelo topo), IMG_6774 de 1,0 s em diante (braço na lente, câmera balançando), IMG_6801 de 2,0 a 6,55 s e 8,1-9,7 s, finais de 6665/6771/6785/6727/6732 (câmera abaixando ou virando).

## Retenção
- Push lento 1,00->1,02 (1,04 no 6773/6788/6732) em todo take (nada fica parado); transição de capítulo = zoom 1,05 de saída e de entrada em 0,25 s, **sem som**.
- Dentro do capítulo: corte seco no tempo forte (com direção: o movimento de um take continua no outro, p.ex. 6778 andando -> 6790).
- Som ambiente a 20% só na aula; sem efeito sonoro. Títulos todos na base (y ~1225-1505, x 80-940), sem cobrir rosto.

## Capa
- **Título:** UM DIA NA *DoctorFit* (rótulo // BASTIDORES)
- **Quadro:** IMG_6788 1,733 s (fonte 4K, de frente, olhos abertos; o 6727 720p tinha borrão no rosto). Recorte 3:4 central, logo no alto à esquerda, título embaixo, nada sobre o rosto.

## Legenda do Instagram
```
Antes de você chegar, a gente já chegou. 💪
Abrir a casa, conferir o sistema, cuidar de cada máquina e aí sim: hora da aula!
Você imaginava tudo isso por trás do seu treino? Conta aqui 👇
Agende sua aula experimental pelo link do perfil!
#DoctorFit #Palhoça #AcademiaPalhoça #Bastidores #DiaADia #Musculação
```

## Engajamento
- Comentários: Você imaginava tudo isso por trás do seu treino?
- Stories do dia: enquete "Você treina de manhã ou à noite?" + caixinha "O que você quer ver nos bastidores?"
