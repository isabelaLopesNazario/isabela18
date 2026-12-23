import { useCurrentFrame } from "remotion";
import { anima, curvas } from "./curvas";

// Texto que entra palavra por palavra: sobe, perde o desfoque e acende.
// *palavra* sai na cor de destaque.
export const TextoAnimado: React.FC<{
  texto: string;
  inicio: number;
  fim?: number;
  tamanho: number;
  cor?: string;
  destaque?: string;
  fonte?: string;
  peso?: number;
  italico?: boolean;
  passo?: number;
  maiusculas?: boolean;
  estilo?: React.CSSProperties;
  caixa?: boolean;
}> = ({
  texto,
  inicio,
  fim,
  tamanho,
  cor = "#f8f8f8",
  destaque = "#ccf200",
  fonte = "Anton",
  peso = 400,
  italico = false,
  passo = 4,
  maiusculas = true,
  estilo,
  caixa = false,
}) => {
  const f = useCurrentFrame();
  const palavras = texto.split(" ");
  const saida = fim === undefined ? 1 : 1 - anima(f, fim - 12, fim, 0, 1, curvas.sai);
  return (
    <div
      style={{
        fontFamily: fonte,
        fontWeight: peso,
        fontSize: tamanho,
        lineHeight: 1.05,
        fontStyle: italico ? "italic" : "normal",
        textTransform: maiusculas ? "uppercase" : "none",
        color: cor,
        textAlign: "center",
        textShadow: caixa ? undefined : "0 6px 30px rgba(0,0,0,.6)",
        opacity: saida,
        transform: `translateY(${(1 - saida) * -20}px)`,
        ...estilo,
      }}
    >
      {palavras.map((p, i) => {
        const t0 = inicio + i * passo;
        const v = anima(f, t0, t0 + 18, 0, 1, curvas.entra);
        const marcada = p.startsWith("*");
        const limpa = p.replace(/\*/g, "");
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.25em",
              opacity: v,
              transform: `translateY(${(1 - v) * 0.6 * tamanho}px) scale(${0.94 + 0.06 * v})`,
              // desfoque falso (sombra do próprio texto): o filter blur do CSS falha sem placa de vídeo
              color: v < 0.98 ? "transparent" : marcada ? (caixa ? cor : destaque) : cor,
              textShadow: v < 0.98 ? `0 0 ${0.5 + (1 - v) * 14}px ${marcada && !caixa ? destaque : cor}` : undefined,
              background: marcada && caixa ? destaque : undefined,
              padding: marcada && caixa ? "0 0.12em" : undefined,
              transformOrigin: "50% 100%",
            }}
          >
            {limpa}
          </span>
        );
      })}
    </div>
  );
};

// Traço de destaque que se desenha da esquerda para a direita.
export const Traco: React.FC<{ inicio: number; largura: number; cor?: string; altura?: number; fim?: number }> = ({
  inicio,
  largura,
  fim,
  cor = "#ccf200",
  altura = 8,
}) => {
  const f = useCurrentFrame();
  const v = anima(f, inicio, inicio + 20, 0, 1, curvas.cinema) * (fim === undefined ? 1 : 1 - anima(f, fim - 12, fim, 0, 1, curvas.sai));
  return (
    <div style={{ width: largura * v, height: altura, background: cor, borderRadius: altura, margin: "0 auto", boxShadow: `0 0 18px ${cor}` }} />
  );
};
