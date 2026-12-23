import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {};
};

export const MyComposition = () => {
  return (
    <Composition
      id="Teste3D"
      component={Teste3D}
      durationInFrames={90}
      fps={30}
      width={1080}
      height={1920}
      calculateMetadata={calculateMetadata}
    />
  );
};

// Teste: cubo arredondado girando, tudo guiado por useCurrentFrame().
export const Teste3D: React.FC<Props> = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const giro = frame * 0.04;
  const sobe = interpolate(frame, [0, 20], [-3, 0], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#d8e8f2" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 1.5, 7], fov: 45 }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 6, 5]} intensity={1.2} />
        <mesh position={[0, sobe, 0]} rotation={[0.3, giro, 0]}>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial color="#1f2b42" />
        </mesh>
        <mesh position={[0, -1.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#e6dcc8" />
        </mesh>
      </ThreeCanvas>
      <div
        style={{
          position: "absolute",
          bottom: 420,
          width: "100%",
          textAlign: "center",
          fontFamily: "sans-serif",
          fontWeight: 800,
          fontSize: 80,
          color: "#fff",
          WebkitTextStroke: "8px #10131a",
          paintOrder: "stroke fill",
        }}
      >
        REMOTION <span style={{ color: "#ffd23f" }}>OK</span>
      </div>
    </AbsoluteFill>
  );
};
