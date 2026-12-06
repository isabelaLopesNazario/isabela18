import { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { acaso } from "./curvas";

// Chão escuro levemente brilhante + névoa + cor de fundo.
export const Palco: React.FC<{ fundo?: string; nevoa?: [number, number]; chao?: string }> = ({
  fundo = "#eef0ea",
  nevoa = [9, 24],
  chao = "#f2f3ee",
}) => (
  <>
    <color attach="background" args={[fundo]} />
    <fog attach="fog" args={[fundo, nevoa[0], nevoa[1]]} />
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
      <circleGeometry args={[40, 64]} />
      <meshStandardMaterial color={chao} roughness={0.85} metalness={0} />
    </mesh>
  </>
);

// Feixe de luz volumétrico falso (cone aditivo com degradê), aceso por "forca".
export const Feixe: React.FC<{ forca: number; cor?: string; altura?: number; raio?: number; posicao?: [number, number, number] }> = ({
  forca,
  cor = "#ffffff",
  altura = 7,
  raio = 2.2,
  posicao = [0, 0, 0],
}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { cor: { value: new THREE.Color(cor) }, forca: { value: 0 } },
        vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){ vUv=uv; vN=normalize(normalMatrix*normal);
          vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform vec3 cor; uniform float forca; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){ float borda = pow(abs(dot(vN,vV)), 1.6);
          float a = vUv.y * borda * forca * 0.5; gl_FragColor = vec4(cor, a); }`,
      }),
    [cor],
  );
  mat.uniforms.forca.value = forca;
  return (
    <mesh position={[posicao[0], posicao[1] + altura / 2, posicao[2]]} material={mat}>
      <cylinderGeometry args={[0.05, raio, altura, 48, 1, true]} />
    </mesh>
  );
};

// Poeira flutuando no feixe; posição de cada partícula vem do quadro.
export const Poeira: React.FC<{ n?: number; forca: number; raio?: number; altura?: number }> = ({
  n = 160,
  forca,
  raio = 2,
  altura = 6,
}) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = useMemo(() => new Float32Array(n * 3), [n]);
  for (let i = 0; i < n; i++) {
    const a = acaso(i) * Math.PI * 2 + f * 0.002 * (acaso(i + 7) - 0.5);
    const r = Math.sqrt(acaso(i + 3)) * raio;
    pos[i * 3] = Math.cos(a) * r + Math.sin(f * 0.01 + i) * 0.05;
    pos[i * 3 + 1] = ((acaso(i + 5) * altura + f * 0.004 * (0.5 + acaso(i + 9))) % altura);
    pos[i * 3 + 2] = Math.sin(a) * r;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos.slice(), 3));
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.025} color="#fffbe8" transparent opacity={0.55 * forca} depthWrite={false} sizeAttenuation />
    </points>
  );
};

// Sombra de contato suave (mancha com degradê), barata e estável na renderização.
export const SombraSuave: React.FC<{ posicao?: [number, number, number]; largura?: number; profundidade?: number; forca?: number }> = ({
  posicao = [0, 0.004, 0],
  largura = 2.4,
  profundidade = 1.2,
  forca = 0.5,
}) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(60,66,52,0.8)");
    gr.addColorStop(0.5, "rgba(60,66,52,0.3)");
    gr.addColorStop(1, "rgba(20,24,16,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={posicao}>
      <planeGeometry args={[largura, profundidade]} />
      <meshBasicMaterial map={tex} transparent opacity={forca} depthWrite={false} />
    </mesh>
  );
};
