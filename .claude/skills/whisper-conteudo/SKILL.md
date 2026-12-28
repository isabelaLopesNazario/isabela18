---
name: whisper-conteudo
description: Transcrição com o OpenAI Whisper oficial (github.com/openai/whisper) transformada em ferramenta de produção de conteúdo para a DoctorFit — transcrição fiel com tempos, melhores cortes para Reels/TikTok/Shorts, ganchos de 3 s, pausas e repetições para remover, histórias de identificação, legendas e títulos. Use SEMPRE que a pessoa mandar um vídeo ou áudio (entrevista, depoimento, fala) ou pedir transcrição/análise/cortes.
---
# Whisper → conteúdo estratégico

## 1. Transcrever (sempre primeiro, sempre de verdade)
```
python3 ferramentas/whisper_transcrever.py <video> --modelo turbo --saida <projeto>/trabalho/whisper_oficial
```
- Ferramenta: pacote oficial `openai-whisper` (instalar se faltar: `pip install torch --index-url https://download.pytorch.org/whl/cpu && pip install openai-whisper`; precisa do ffmpeg).
- Modelo: `turbo` (large-v3-turbo) = melhor custo-benefício em português. `medium` se faltar memória; `large-v3` para áudio muito difícil (bem mais lento em CPU).
- Parâmetros usados e por quê: `language='pt'` (não perder tempo detectando), `word_timestamps=True` (tempo de cada palavra para corte exato), `fp16=False` (CPU), `initial_prompt` com nomes/marcas ("DoctorFit", nomes das pessoas) para grafar certo, `condition_on_previous_text=False` (evita repetição/alucinação em falas longas).
- Saídas: `.json` (segmentos + palavras com tempo e probabilidade), `.srt`, `.txt` com [mm:ss], `_pausas.json` (silêncios > 0,7 s).
- Honestidade: só dizer "usei o Whisper" se o script rodou. Informar o modelo e o tempo. Se não rodar (sem internet para baixar o modelo, sem memória), explicar e oferecer alternativa (`faster-whisper`, mesmos modelos do Whisper em CTranslate2, mais rápido em CPU) — sempre dizendo qual foi usada.
- Limitações a avisar: o Whisper não separa quem fala (identificar pelo vídeo/voz e dizer como foi feito); às vezes marca o início da frase 0,1–0,4 s atrasado (recuar inícios e conferir ouvindo/pelo silêncio real com `silencedetect`); palavras com probabilidade < 0,5 devem ser conferidas; barulho de fundo pede `silencedetect` em −25 dB.

## 2. Fidelidade
Nunca inventar, completar ou "melhorar" falas. Legenda = o que foi dito (só corrigir grafia de nomes). Trechos com dúvida vão marcados como [inaudível] ou [conferir].

## 3. Entrega padrão (sempre nesta ordem) — `trabalho/analise.md`
1. **Transcrição completa** com [mm:ss] e quem fala.
2. **Resumo**: tema, pessoas, duração, ideias principais.
3. **Ganchos (0–3 s)**: 3–5 frases de impacto com tempo exato e fala literal.
4. **Melhores cortes** (Reels/TikTok/Shorts, 20–60 s): para cada um → título, início/fim no bruto, fala exata, por que funciona, sugestão de edição (zoom, título na tela, efeito, legenda), título da capa, descrição e pergunta para os comentários.
5. **Histórias e identificação**: depoimentos de mudança, medo, superação, rotina.
6. **O que remover**: pausas longas, repetições, falsos começos, trechos fora do assunto (com tempos).
7. **Plano de postagem**.
Depois disso, seguir para a edição com os agentes (`cortes-entrevista`, `criativo-engajamento`, `enquadramento`, `html-motion`, `editor-efeitos`, `revisor-qualidade`).
