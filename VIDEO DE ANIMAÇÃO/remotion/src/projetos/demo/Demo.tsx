import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { anima, curvas } from "../../estudio/curvas";
import { useFontes } from "../../estudio/Fontes";
import { Granulado, Vinheta } from "../../estudio/Granulado";
import { LuzesEstudio } from "../../estudio/Luzes";
import { Palco, SombraSuave } from "../../estudio/Palco";
import { CameraOrbita } from "../../estudio/Camera";
import { TextoAnimado, Traco } from "../../estudio/TextoAnimado";
import { Profundidade } from "../../estudio/Transicao";
import { FinalMarca } from "../../estudio/FinalMarca";
import { Halter } from "../../estudio/objetos/Halter";
import { doctorfit } from "../../marcas/doctorfit";

export const DEMO_DURACAO = 300; // 10 s a 30 fps
const CENA_FIM = 240;
const FINAL_INICIO = 222;

const Cena3D: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const luz = anima(f, 0, 40, 0.55, 1, curvas.suave);
  // o halter sobe devagar do escuro e gira um pouco
  const sobe = anima(f, 24, 120, 0, 1, curvas.cinema);
  const y = 0.35 + 0.9 * sobe + Math.sin(f / 30) * 0.02 * sobe;
  const giro = -0.9 + f * 0.006 + 0.6 * sobe;
  // câmera: meia volta e depois mergulho na transição
  const ang = anima(f, 30, 215, -0.75, 1.35, curvas.suave);
  const mergulho = anima(f, 196, CENA_FIM, 0, 1, curvas.sai);
  const raio = (vertical ? 6.6 : 4.6) - 1.0 * anima(f, 30, 196, 0, 1, curvas.suave) - 3.6 * mergulho;
  const altura = 1.9 - 0.4 * anima(f, 30, 196, 0, 1) - 0.3 * mergulho;
  return (
    <ThreeCanvas width={width} height={height} shadows>
      <Palco fundo={doctorfit.claro} />
      <LuzesEstudio recorte={doctorfit.destaque} intensidade={luz} />
      <Halter position={[0, y, 0]} rotation={[0.18, giro, -0.12]} brilho={luz} />
      <SombraSuave largura={2.6 - 0.8 * sobe} profundidade={1.3 - 0.4 * sobe} forca={0.35 - 0.2 * sobe} />
      <CameraOrbita angulo={ang} raio={raio} altura={altura} alvo={[0, (vertical ? 1.1 : 1.45) + 0.15 * mergulho, 0]} fov={vertical ? 38 : 30} />
    </ThreeCanvas>
  );
};

export const Demo: React.FC = () => {
  useFontes();
  const { width, height } = useVideoConfig();
  const base = Math.min(width, height);
  const vertical = height > width;
  return (
    <AbsoluteFill style={{ background: doctorfit.claro }}>
      <Sequence durationInFrames={CENA_FIM}>
        <Profundidade duracao={CENA_FIM} saida={36}>
          <Cena3D />
          <AbsoluteFill style={{ alignItems: "center", paddingTop: vertical ? height * 0.13 : height * 0.08 }}>
            <TextoAnimado texto="Força em *todas* as idades" inicio={92} fim={196} tamanho={base * (vertical ? 0.11 : 0.095)} italico caixa cor={doctorfit.tinta} estilo={{ maxWidth: vertical ? width * 0.84 : width * 0.6 }} />
            <div style={{ height: base * 0.02 }} />
            <TextoAnimado texto="Treino de força protege seus músculos" inicio={122} fim={196} passo={2} tamanho={base * 0.042} fonte="Poppins" peso={700} maiusculas={false} cor={doctorfit.tinta} caixa estilo={{ maxWidth: width * 0.92 }} />
            <div style={{ height: base * 0.03 }} />
            <Traco inicio={118} fim={196} largura={base * 0.28} />
          </AbsoluteFill>
        </Profundidade>
      </Sequence>
      <Sequence from={FINAL_INICIO}>
        <Profundidade duracao={DEMO_DURACAO - FINAL_INICIO} entrada={26}>
          <FinalMarca marca={doctorfit} chamada="AGENDE SUA AULA EXPERIMENTAL!" />
        </Profundidade>
      </Sequence>
      <Vinheta forca={0.18} />
      <Granulado forca={0.04} />
      <Html5Audio src={staticFile("df/demo_som.wav")} />
    </AbsoluteFill>
  );
};
