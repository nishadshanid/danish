import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const faces: Array<[family: string, file: string, weight: string, style?: string]> = [
  // Main Malayalam face: Anek Malayalam (variable weight 100–800, width 75–125)
  ["Anek Malayalam", "AnekMalayalam-Variable.ttf", "100 800"],
  ["Noto Sans Malayalam", "NotoSansMalayalam-Regular.ttf", "400"],
  ["Noto Sans Malayalam", "NotoSansMalayalam-Bold.ttf", "700"],
  ["Noto Serif Malayalam", "NotoSerifMalayalam-Regular.ttf", "400"],
  ["Noto Serif Malayalam", "NotoSerifMalayalam-Bold.ttf", "700"],
  ["Noto Naskh Arabic", "NotoNaskhArabic-Variable.ttf", "400 700"],
  ["Noto Sans Devanagari", "NotoSansDevanagari-Bold.ttf", "700"],
  ["Noto Sans Telugu", "NotoSansTelugu-Bold.ttf", "700"],
  ["Noto Sans", "NotoSans-Regular.ttf", "400"],
  ["Noto Sans", "NotoSans-Bold.ttf", "700"],
  ["Noto Serif", "NotoSerif-Regular.ttf", "400"],
  ["Noto Serif", "NotoSerif-Italic.ttf", "400", "italic"],
  // condensed display caps (DOOMSDAY COUNTDOWN series titles and numerals)
  ["Bebas Neue", "BebasNeue-Regular.ttf", "400"],
  // heavy wide caps (names on YouTube thumbnails)
  ["Bowlby One", "BowlbyOne-Regular.ttf", "400"],
  // clean geometric sans (Doomsday countdown posters)
  ["Montserrat", "Montserrat-Variable.ttf", "100 900"],
];

// loadFont() holds the render (delayRender) until each face is ready,
// so Malayalam shaping is correct from frame 0.
export const fontsReady = Promise.all(
  faces.map(([family, file, weight, style]) =>
    loadFont({
      family,
      url: staticFile(`fonts/${file}`),
      weight,
      style: style ?? "normal",
      ...(family === "Anek Malayalam" ? { stretch: "75% 125%" } : {}),
    }),
  ),
);
