import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { acaso } from "./curvas";

// Granulado de filme que muda a cada quadro (posição sorteada pelo quadro).
export const Granulado: React.FC<{ forca?: number }> = ({ forca = 0.07 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile("df/grao.png")})`,
        backgroundPosition: `${Math.floor(acaso(f) * 512)}px ${Math.floor(acaso(f + 99) * 512)}px`,
        opacity: forca,
        mixBlendMode: "overlay",
        pointerEvents: "none",
      }}
    />
  );
};

// Vinheta escura nas bordas.
export const Vinheta: React.FC<{ forca?: number }> = ({ forca = 0.75 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${forca}) 100%)`,
      pointerEvents: "none",
    }}
  />
);
