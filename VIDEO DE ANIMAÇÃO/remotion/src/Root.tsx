import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Demo, DEMO_DURACAO } from "./projetos/demo/Demo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition id="Demo-9x16" component={Demo} durationInFrames={DEMO_DURACAO} fps={30} width={1080} height={1920} />
      <Composition id="Demo-16x9" component={Demo} durationInFrames={DEMO_DURACAO} fps={30} width={1920} height={1080} />
    </>
  );
};
