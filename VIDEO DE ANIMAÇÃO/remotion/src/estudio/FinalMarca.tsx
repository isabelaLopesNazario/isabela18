import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { anima, curvas } from "./curvas";
import { Marca } from "../marcas/doctorfit";

// Encerramento: logo entra de longe com desfoque, traço se desenha, frase sobe.
export const FinalMarca: React.FC<{ marca: Marca; chamada?: string; claro?: boolean }> = ({ marca, chamada, claro = true }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const base = Math.min(width, height);
  const v = anima(f, 0, 28, 0, 1, curvas.entra);
  const linha = anima(f, 14, 40, 0, 1, curvas.cinema);
  const txt = anima(f, 22, 46, 0, 1, curvas.entra);
  const cta = anima(f, 34, 56, 0, 1, curvas.mola);
  const lw = base * 0.62;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        background: claro
          ? `radial-gradient(ellipse 80% 50% at 50% 45%, #ffffff 0%, ${marca.claro} 55%, ${marca.claroFundo} 100%)`
          : `radial-gradient(ellipse 70% 45% at 50% 50%, #1b2014 0%, ${marca.escuro} 75%)`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: base * 0.035 }}>
        <Img
          src={claro ? marca.logoEscura : marca.logo}
          style={{
            width: lw,
            opacity: v,
            transform: `scale(${0.82 + 0.18 * v})`,
            filter: `blur(${(1 - v) * 16}px) drop-shadow(0 8px ${18 * v}px rgba(0,0,0,.12))`,
          }}
        />
        <div style={{ width: lw * linha, height: 6, background: marca.destaque, borderRadius: 6 }} />
        <div
          style={{
            fontFamily: marca.fonteTexto,
            fontWeight: 700,
            fontSize: base * 0.04,
            color: claro ? marca.tinta : marca.texto,
            opacity: txt,
            transform: `translateY(${(1 - txt) * 30}px)`,
            textAlign: "center",
            maxWidth: base * 0.8,
          }}
        >
          {marca.frase}
        </div>
        {chamada ? (
          <div
            style={{
              marginTop: base * 0.02,
              fontFamily: marca.fonteTexto,
              fontWeight: 800,
              fontSize: base * 0.036,
              background: marca.destaque,
              color: "#0c0c0c",
              padding: `${base * 0.016}px ${base * 0.04}px`,
              borderRadius: 999,
              opacity: cta,
              transform: `scale(${0.8 + 0.2 * cta})`,
            }}
          >
            {chamada}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
