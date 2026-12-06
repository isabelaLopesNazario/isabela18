import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

const FONTES: [string, string, string][] = [
  ["Anton", "df/Anton-Regular.ttf", "400"],
  ["Poppins", "df/Poppins-Bold.ttf", "700"],
  ["Poppins", "df/Poppins-ExtraBold.ttf", "800"],
];

// Carrega as fontes locais antes do primeiro quadro (sem fonte de internet).
export const useFontes = () => {
  const [h] = useState(() => delayRender("fontes"));
  useEffect(() => {
    Promise.all(
      FONTES.map(([fam, arq, peso]) => {
        const f = new FontFace(fam, `url(${staticFile(arq)})`, { weight: peso });
        return f.load().then((x) => document.fonts.add(x));
      }),
    ).then(() => continueRender(h));
  }, [h]);
};
