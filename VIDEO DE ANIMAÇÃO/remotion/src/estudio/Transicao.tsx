import { AbsoluteFill, useCurrentFrame } from "remotion";
import { anima, curvas } from "./curvas";

// Envolve uma cena e aplica a transição com profundidade:
// na entrada vem de longe (escala menor, desfocada) e na saída avança para a câmera.
export const Profundidade: React.FC<{
  duracao: number;
  entrada?: number;
  saida?: number;
  children: React.ReactNode;
}> = ({ duracao, entrada = 0, saida = 0, children }) => {
  const f = useCurrentFrame();
  const e = entrada ? anima(f, 0, entrada, 0, 1, curvas.entra) : 1;
  const s = saida ? anima(f, duracao - saida, duracao, 0, 1, curvas.sai) : 0;
  const escala = (0.9 + 0.1 * e) * (1 + 0.35 * s);
  const desfoque = (1 - e) * 18 + s * 22;
  const opac = e * (1 - s);
  return (
    <AbsoluteFill style={{ transform: `scale(${escala})`, filter: `blur(${desfoque}px)`, opacity: opac }}>
      {children}
    </AbsoluteFill>
  );
};
