import {Composition} from 'remotion';
import {CinematicAyah} from './Cinematic';
import {GlangGlong} from './GlangGlong';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GlangGlongTemplate"
        component={GlangGlong}
        durationInFrames={555}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{title: 'GLANG GLONG'}}
      />
      <Composition
        id="CinematicAyah"
        component={CinematicAyah}
        durationInFrames={930}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
