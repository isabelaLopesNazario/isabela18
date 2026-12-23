import { Environment, Lightformer } from "@react-three/drei";

// Iluminação de estúdio: luz principal, preenchimento, recorte colorido
// e um ambiente de "softboxes" para os reflexos de metal (renderizado uma vez).
export const LuzesEstudio: React.FC<{ recorte?: string; intensidade?: number }> = ({
  recorte = "#ccf200",
  intensidade = 1,
}) => (
  <>
    <hemisphereLight args={["#ffffff", "#cfd4c6", 1.1 * intensidade]} />
    <ambientLight intensity={0.25 * intensidade} />
    <directionalLight position={[3, 6, 4]} intensity={2.4 * intensidade} color="#fff8ee" />
    <directionalLight position={[-4, 2, 2]} intensity={0.45 * intensidade} color="#cfd8ff" />
    <pointLight position={[-2.5, 1.5, -2.5]} intensity={2.5 * intensidade} distance={5} color={recorte} />
    <pointLight position={[2.8, 0.6, -2]} intensity={1.5 * intensidade} distance={5} color={recorte} />
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[6, 2, 1]} />
      <Lightformer form="rect" intensity={1.2} position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[4, 1, 1]} />
      <Lightformer form="rect" intensity={0.6} color={recorte} position={[5, 1, -2]} rotation-y={-Math.PI / 2} scale={[3, 0.4, 1]} />
      <Lightformer form="ring" intensity={0.8} position={[0, 2, -6]} scale={3} />
    </Environment>
  </>
);
