import "./index.css";
import { Composition, staticFile } from "remotion";
import {
  CaptionedVideo,
  calculateCaptionedVideoMetadata,
  captionedVideoSchema,
} from "./CaptionedVideo";
import {
  MainComposition,
  calculateLawIntroMetadata,
  lawIntroSchema,
} from "./LawIntro/MainComposition";
import mainVideoWords from "../public/main_video.json";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CaptionedVideo"
        component={CaptionedVideo}
        calculateMetadata={calculateCaptionedVideoMetadata}
        schema={captionedVideoSchema}
        width={1080}
        height={1920}
        defaultProps={{
          src: staticFile("sample-video.mp4"),
        }}
      />
      <Composition
        id="LawIntroTikTok"
        component={MainComposition}
        calculateMetadata={calculateLawIntroMetadata}
        schema={lawIntroSchema}
        width={1080}
        height={1920}
        defaultProps={{
          src: staticFile("main_video.mp4"),
          name: "Jody Jahja",
          nim: "205260045",
          words: mainVideoWords,
        }}
      />
    </>
  );
};
