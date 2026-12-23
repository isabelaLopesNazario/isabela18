# Estúdio 3D (Remotion + Three.js + React Three Fiber + Drei + GSAP)

Peças reutilizáveis para vídeos 3D. Toda animação vem de `useCurrentFrame()`.

- `curvas.ts`: curvas de velocidade (`anima`, `prog`, presets `suave`, `entra`, `sai`, `cinema`, `mola`), via GSAP.
- `Palco.tsx`: fundo claro de estúdio, chão, `SombraSuave`, `Feixe` e `Poeira`.
- `Luzes.tsx`: iluminação de estúdio + ambiente de softboxes para reflexos.
- `Camera.tsx`: `CameraOrbita` e `CameraLivre`.
- `TextoAnimado.tsx`: entrada por palavra (`*palavra*` = destaque; `caixa` põe a palavra numa caixa limão) e `Traco`.
- `Transicao.tsx`: `Profundidade` (entra de longe / avança para a câmera).
- `FinalMarca.tsx`: encerramento com logo, frase e chamada.
- `Granulado.tsx`: granulado de filme e vinheta.
- `objetos/`: modelos 3D feitos em código (Halter).

Cuidados nesta máquina (sem placa de vídeo):
- Renderize com `./render.sh <Composicao> <saida.mp4> [partes]`: cada parte usa um navegador próprio.
  Vários quadros no mesmo navegador (`--concurrency` > 1) corrompem o 3D.
- Não use `filter: blur()` em texto (falha sem placa de vídeo); o `TextoAnimado` usa sombra de texto.
- Não use `ContactShadows` do Drei (sai uma placa preta); use `SombraSuave`.
- Confira com `python3 checa.py <video>` (saltos e quadros repetidos).
