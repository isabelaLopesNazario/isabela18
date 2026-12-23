import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";

// Câmera posicionada a cada quadro (órbita em volta de um alvo).
// angulo em radianos, raio = distância, altura = y da câmera.
export const CameraOrbita: React.FC<{
  angulo: number;
  raio: number;
  altura: number;
  alvo?: [number, number, number];
  fov?: number;
  rolagem?: number;
}> = ({ angulo, raio, altura, alvo = [0, 1, 0], fov = 35, rolagem = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(alvo[0] + Math.sin(angulo) * raio, altura, alvo[2] + Math.cos(angulo) * raio);
    camera.lookAt(alvo[0], alvo[1], alvo[2]);
    camera.rotateZ(rolagem);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
};

// Câmera livre: posição e alvo explícitos (para travellings).
export const CameraLivre: React.FC<{ pos: [number, number, number]; alvo: [number, number, number]; fov?: number }> = ({
  pos,
  alvo,
  fov = 35,
}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.lookAt(...alvo);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
};
