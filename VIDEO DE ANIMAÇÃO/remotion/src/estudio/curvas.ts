// Curvas de velocidade do estúdio. Tudo é função do quadro: nada anima sozinho.
import gsap from "gsap";
import { interpolate } from "remotion";

export type Curva = (t: number) => number;

// Presets com nomes em português; por baixo são as curvas do GSAP.
export const curvas = {
  suave: gsap.parseEase("power2.inOut") as Curva,
  entra: gsap.parseEase("power3.out") as Curva,
  sai: gsap.parseEase("power3.in") as Curva,
  cinema: gsap.parseEase("expo.inOut") as Curva,
  macia: gsap.parseEase("sine.inOut") as Curva,
  mola: gsap.parseEase("back.out(1.4)") as Curva,
  linear: ((t: number) => t) as Curva,
};

// Valor animado entre dois quadros, com curva e sem passar dos limites.
export const anima = (
  frame: number,
  de: number,
  ate: number,
  v0: number,
  v1: number,
  curva: Curva = curvas.suave,
) =>
  interpolate(frame, [de, ate], [v0, v1], {
    easing: curva,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// Progresso 0..1 entre dois quadros.
export const prog = (frame: number, de: number, ate: number, curva: Curva = curvas.suave) =>
  anima(frame, de, ate, 0, 1, curva);

// Ruído determinístico (para poeira, granulado etc.).
export const acaso = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
