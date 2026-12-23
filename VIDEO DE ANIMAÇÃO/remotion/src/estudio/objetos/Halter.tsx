import { useMemo } from "react";
import * as THREE from "three";

// Textura de recartilhado (pegada do halter), gerada uma vez.
const texturaRecartilhado = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#3a3a3a";
  g.lineWidth = 3;
  for (let i = -128; i < 256; i += 12) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke();
    g.beginPath(); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 2);
  return t;
};

// Perfil de anilha com borda arredondada (girado em torno do eixo).
const perfilAnilha = (raio: number, esp: number, furo: number) => {
  const p: THREE.Vector2[] = [];
  const b = esp * 0.35;
  p.push(new THREE.Vector2(furo, -esp / 2));
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * Math.PI;
    p.push(new THREE.Vector2(raio - b + Math.cos(a) * b, Math.sin(a) * (esp / 2 - 0.0) * 1));
  }
  p.push(new THREE.Vector2(furo, esp / 2));
  return p;
};

// Halter de academia: pegada recartilhada, anilhas emborrachadas com anel de cor, travas cromadas.
export const Halter: React.FC<{ cor?: string; brilho?: number } & React.JSX.IntrinsicElements["group"]> = ({
  cor = "#ccf200",
  brilho = 1,
  ...props
}) => {
  const rec = useMemo(texturaRecartilhado, []);
  const geoAnilha = useMemo(() => new THREE.LatheGeometry(perfilAnilha(0.46, 0.2, 0.08), 64), []);
  const geoAnilhaP = useMemo(() => new THREE.LatheGeometry(perfilAnilha(0.36, 0.14, 0.08), 64), []);
  const cromo = <meshStandardMaterial color="#d9dde2" metalness={1} roughness={0.18} />;
  const borracha = <meshStandardMaterial color="#3b3f39" metalness={0.05} roughness={0.6} />;
  const corAnilha = <meshStandardMaterial color={cor} metalness={0.05} roughness={0.5} />;
  const lados = [-1, 1];
  return (
    <group {...props}>
      {/* pegada */}
      <mesh rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.92, 32]} />
        <meshStandardMaterial color="#c7cbd0" metalness={1} roughness={0.32} bumpMap={rec} bumpScale={1.5} />
      </mesh>
      {lados.map((s) => (
        <group key={s} position={[s * 0.5, 0, 0]} rotation-z={(s * Math.PI) / 2}>
          {/* trava */}
          <mesh position={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.07, 32]} />
            {cromo}
          </mesh>
          {/* anilha grande */}
          <mesh geometry={geoAnilha} position={[0, -s * 0.15, 0]} castShadow>
            {corAnilha}
          </mesh>
          {/* anel de cor na face externa */}
          <mesh position={[0, -s * 0.152, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.3, 0.012, 12, 96]} />
            <meshStandardMaterial color="#2c3028" />
          </mesh>
          {/* anilha menor */}
          <mesh geometry={geoAnilhaP} position={[0, -s * 0.33, 0]} castShadow>
            {borracha}
          </mesh>
          {/* ponteira cromada */}
          <mesh position={[0, -s * 0.43, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.09, 0.06, 32]} />
            {cromo}
          </mesh>
        </group>
      ))}
    </group>
  );
};
