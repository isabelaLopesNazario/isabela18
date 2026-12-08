# (início, fim) aproximados de cada bloco de fala do montar.py, tirados de assets/palavras_fonte.json.
# O montar.py encaixa cada ponta no silêncio medido no áudio. Índice = posição em BLOCOS (0 é a abertura).
FAIXAS = {1: (0.0, 7.55),      # Me chama Natália, eu descobri a DoctorFit no meio do meu tratamento de câncer
          2: (0.0, 18.55),     # descobri esse câncer de uma forma até engraçada... senti um caroço
          3: (25.3, 29.7),     # e aí quando eu senti aquele caroço eu pensei assim: uai, isso aqui é novo, né
          4: (45.1, 51.1),     # fiz todos os exames e no final de contas era realmente um carcinoma
          5: (73.6, 81.3),     # no meu caso é um tratamento pesado, mas hoje existe muita alternativa... de olho no nosso corpo
          6: (52.97, 81.2, 'exato'), # eu estava em busca de um lugar... encontrei aqui na DoctorFit... duas cirurgias, vários processos
          7: (23.3, 48.6),     # nesse processo o professor Renan e o professor Edu... algo muito cuidadoso
          8: (98.3, 114.4),    # todos os momentos que eu vinha treinar eu pensava: eu sou forte... ajudou demais no tratamento
          9: (81.25, 94.5),    # e ter o time da DoctorFit junto comigo... sou muito grata por ter conhecido esse pessoal
          10: (59.3, 63.6)}    # então eles são sensacionais, só venham!
