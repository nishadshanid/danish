import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Vignette } from "../../components/Background";
import { places } from "../../data/geo";
import { Character } from "../../world/Character";
import { Camera, ForegroundGrass, Ground, HouseRow, PalmRow, Sky } from "../../world/Landscape";
import { lerpCam, NeonMap, type NeonCam } from "../../world/NeonMap";
import { Carrack, FieldGrid, KappaPlant, Palace, Plate, Pot, Scroll, Sea, Steamer } from "../../world/Props";
import type { SCENES } from "../schema";
import { INTRO_SCENES } from "./intro";
import { KAPPA3D_SCENES } from "./kappa3d";
import { KAPPA25_SCENES } from "./kappa25";
import { MIXED_SCENES } from "./mixed";
import { MASCOT_SCENES } from "./mascot";
import { FOOTBALL_SCENES } from "./football";
import { US_SCENES } from "./usPolitics";
import { RONALDO_SCENES } from "./ronaldo";
import { DIWALI_SCENES } from "./diwali";
import { CINEMA_SCENES } from "./cinema";
import { JATAYU_SCENES } from "./jatayu";
import { GTA6_SCENES } from "./gta6";
import { SANJU_SCENES } from "./sanju";
import { BIGGBOSS_SCENES } from "./biggboss";
import { BIGGBOSS_WIDE_SCENES } from "./biggboss-wide";
import { NVIDIA_SCENES } from "./nvidia";
import { CHESS_SCENES } from "./chess";
import { VAISALI_SCENES } from "./vaisali";
import { DOOMSDAY_SCENES } from "./doomsday";
import { DOOMSDAY_RECAP_SCENES } from "./doomsdayRecap";
import { DOOMSDAY_WIDE_SCENES } from "./doomsdayWide";
import { DOOMSDAY_BEFORE_SCENES } from "./doomsdayBefore";
import { ULTIMATE_SCENES } from "./ultimate";
import { REVIEW_SCENES } from "./doomsdayReview";
import { ENDING_SCENES } from "./doomsdayEnding";
import { DOOMSDAY_TRAILER_SCENES } from "./doomsdayTrailer";
import { CUP_SCENES } from "./cupCinema";
import { MOVIES_SERIES_SCENES } from "./moviesSeries";
import { MOVIES_ANIM_SCENES } from "./moviesAnim";

export interface SceneProps {
  dur: number;
  props: Record<string, unknown>;
}

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useLocal = (dur: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  return { t, p: Math.min(1, t / dur), f };
};
const ramp = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });
const SVG: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

// ─── 1 & 9: dusk verandah, family with kappa + fish curry ────────────────
const Verandah: React.FC<SceneProps> = ({ dur, props }) => {
  const { t, p } = useLocal(dur);
  const finale = props.finale === true;
  const arc = finale ? ramp(t, 0.8, dur - 0.8) : 0;
  return (
    <AbsoluteFill>
      <Camera p={Easing.inOut(Easing.quad)(p)} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.09, x: 0, y: 30 }}>
        <Sky time="dusk" sunX={760} />
        {finale && (
          <SVG>
            <defs>
              <clipPath id="arcReveal">
                <rect x={0} y={0} width={1080 * arc} height={1920} />
              </clipPath>
            </defs>
            <path d="M80,620 Q540,140 1000,560" fill="none" stroke="#F0CB74" strokeWidth={4} strokeDasharray="14 12" opacity={0.75} clipPath="url(#arcReveal)" />
            <text x={80} y={680} fontFamily="'Anek Malayalam'" fontWeight={700} fontSize={32} fill="#FFE7B0" opacity={arc}>ബ്രസീൽ</text>
            <text x={1000} y={620} textAnchor="end" fontFamily="'Anek Malayalam'" fontWeight={700} fontSize={32} fill="#FFE7B0" opacity={arc > 0.95 ? 1 : 0}>കേരളം</text>
          </SVG>
        )}
        <PalmRow y={1000} count={9} minH={300} maxH={420} seed="vfar" color="#3A2E4A" trunk="#3A2E4A" blur={3} opacity={0.85} />
        <PalmRow y={1070} count={6} minH={420} maxH={560} seed="vmid" color="#1F4A2E" trunk="#4A3A30" />
        <Ground horizon={1040} road={[1150, 1330]} grass="#2E5E33" roadColor="#B8693E" />
        <HouseRow y={1110} count={4} w={230} seed="vh" lit={0.9} />
        <SVG>
          <Character x={330} y={1470} size={330} pose="eat" skin="#7A4A30" shirt="#E9E1D2" lower="mundu" hair="short" phase={0.3} />
          <Character x={560} y={1480} size={300} pose="eat" skin="#8D5A3B" shirt="#B8467A" lower="saree" lowerColor="#7A2E62" hair="bun" phase={1.1} facing={-1} />
          <Character x={760} y={1490} size={220} pose={finale ? "raise" : "eat"} skin="#9A6444" shirt="#E8C24A" lower="skirt" lowerColor="#2E7D6B" hair="braids" phase={2} facing={-1} />
        </SVG>
        <SVG>
          <rect x={-20} y={1560} width={1120} height={400} fill="#5A3A26" />
          <rect x={-20} y={1560} width={1120} height={18} fill="#7A5236" />
          <Plate x={540} y={1650} w={440} glow={finale ? 0.6 : 0.2} />
        </SVG>
        <ForegroundGrass y={1800} blur={8} />
      </Camera>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// ─── 2: neon map, Kerala → Brazil, kappa grows from the pin ──────────────
const MapOrigin: React.FC<SceneProps> = ({ dur }) => {
  const { t } = useLocal(dur);
  const k: NeonCam = { lon: 76.3, lat: 10.4, z: 6 };
  const mid: NeonCam = { lon: 20, lat: 5, z: 0.75 };
  const br: NeonCam = { lon: places.brazil.at[0], lat: places.brazil.at[1], z: 2.4 };
  const a = ramp(t, 0.3, dur * 0.45);
  const b = ramp(t, dur * 0.45, dur * 0.8);
  const cam = t < dur * 0.45 ? lerpCam(k, mid, a) : lerpCam(mid, br, b);
  const grow = ramp(t, dur * 0.7, dur - 0.3, Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill>
      <NeonMap
        cam={cam}
        pins={[
          { place: "kerala", labelMl: "കേരളം", labelEn: "Kerala", show: 1 },
          { place: "brazil", labelMl: "ബ്രസീൽ", labelEn: "Brazil", color: "#7CF29B", show: ramp(t, dur * 0.55, dur * 0.7) },
        ]}
      />
      <SVG>
        <g style={{ filter: "drop-shadow(0 0 18px rgba(124,242,155,0.8))" }}>
          <KappaPlant x={540} base={940} h={240} grow={grow} seed="mo" />
        </g>
      </SVG>
    </AbsoluteFill>
  );
};

// ─── 3: Portuguese carrack at sea, then the route on the map ─────────────
const Voyage: React.FC<SceneProps> = ({ dur }) => {
  const { t } = useLocal(dur);
  const split = dur * 0.48;
  const mapIn = ramp(t, split - 0.3, split + 0.3);
  const shipX = interpolate(t, [0, split + 0.3], [-220, 760], clamp);
  const route = ramp(t, split + 0.2, dur - 0.4, Easing.inOut(Easing.quad));
  const camA: NeonCam = { lon: -10, lat: -5, z: 1.05 };
  const camB: NeonCam = { lon: 30, lat: -8, z: 0.95 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - mapIn }}>
        <Camera p={Math.min(1, t / split)} from={{ s: 1.04, x: 0, y: 0 }} to={{ s: 1.1, x: -30, y: 0 }}>
          <Sky time="dusk" sunX={820} height={1150} />
          <Sea top={1080} colors={["#7A4A6A", "#5A3A60", "#3E2E55", "#2A2245"]} />
          <SVG>
            <ellipse cx={820} cy={1180} rx={60} ry={300} fill="#FFC27A" opacity={0.18} />
            <Carrack x={shipX} y={1150} w={560} />
          </SVG>
          <SVG style={{ filter: "blur(5px)" }}>
            <path d="M-50,1700 q200,-60 400,0 t400,0 t400,0 L1200,1950 L-50,1950 Z" fill="#1F1838" />
          </SVG>
        </Camera>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: mapIn }}>
        <NeonMap
          cam={lerpCam(camA, camB, route)}
          route={{ journey: { from: "brazil", to: "kochi", route: "brazil-cape" }, progress: route, icon: "ship" }}
          pins={[
            { place: "brazil", labelMl: "ബ്രസീൽ", labelEn: "Brazil", color: "#7CF29B", show: 1 },
            { place: "kochi", labelMl: "കേരളം", labelEn: "Kerala", show: ramp(t, dur - 1, dur - 0.6) },
          ]}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── 4: Kerala village by day; a stranger crop by one house ──────────────
const VillageDay: React.FC<SceneProps> = ({ dur }) => {
  const { t, p } = useLocal(dur);
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.06, x: 20, y: 0 }}>
        <Sky time="day" sunX={260} />
        <PalmRow y={980} count={10} minH={260} maxH={380} seed="dfar" color="#5C8A6A" trunk="#7A8A70" blur={4} opacity={0.8} />
        <PalmRow y={1060} count={6} minH={440} maxH={600} seed="dmid" color="#2F7A3A" trunk="#7A5A3A" />
        <Ground horizon={1040} road={[1250, 1440]} />
        <HouseRow y={1120} count={4} w={250} seed="dh" />
        <SVG>
          {[0, 1, 2].map((i) => (
            <KappaPlant key={i} x={300 + i * 110} base={1230} h={220} grow={ramp(t, 0.2 + i * 0.25, 1.4 + i * 0.25, Easing.out(Easing.back(1.3)))} seed={`vd${i}`} />
          ))}
          <Character x={170} y={1240} size={290} pose="point" skin="#7A4A30" shirt="#F0EBDD" lower="mundu" hair="short" />
          <Character x={interpolate(t, [0, 2], [1150, 820], clamp)} y={1560} size={330} pose={t < 2 ? "walk" : "think"} facing={-1} skin="#8D5A3B" shirt="#3A7CC2" lower="mundu" hair="short" phase={0.4} />
          <Character x={interpolate(t, [0, 2.2], [1300, 960], clamp)} y={1580} size={310} pose={t < 2.2 ? "walk" : "think"} facing={-1} skin="#9A6444" shirt="#D45A5A" lower="skirt" lowerColor="#3E6E3A" hair="long" phase={1.3} />
        </SVG>
        <ForegroundGrass y={1760} blur={7} />
      </Camera>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// ─── 5: famine — dry fields, the rice pot drains ─────────────────────────
const Famine: React.FC<SceneProps> = ({ dur }) => {
  const { t, p } = useLocal(dur);
  const fill = interpolate(t, [0.5, dur - 1], [0.9, 0.05], clamp);
  return (
    <AbsoluteFill style={{ filter: "saturate(0.55) sepia(0.25)" }}>
      <Camera p={p} from={{ s: 1.08, x: 0, y: 0 }} to={{ s: 1.0, x: 0, y: 0 }}>
        <Sky time="famine" sunX={540} />
        <PalmRow y={1000} count={7} minH={300} maxH={420} seed="ffar" color="#7A7A4A" trunk="#7A6A4A" blur={3} opacity={0.75} />
        <Ground horizon={1040} road={[1180, 1300]} dry />
        <HouseRow y={1100} count={4} w={220} seed="fh" dim={0.1} />
        <SVG>
          <Character x={230} y={1470} size={320} pose="think" skin="#7A4A30" shirt="#CFC6B2" lower="mundu" hair="short" shade={0.1} />
          <Character x={860} y={1480} size={300} pose="stand" facing={-1} skin="#8D5A3B" shirt="#9A6A7A" lower="saree" lowerColor="#6A4A5A" hair="bun" shade={0.1} />
          <Character x={760} y={1500} size={200} pose="stand" facing={-1} skin="#9A6444" shirt="#B89A5A" lower="skirt" lowerColor="#6A6A4A" hair="braids" shade={0.1} />
          <g transform="rotate(-14 540 1500)">
            <Pot x={540} y={1440} w={340} fill={fill} draining={t > 0.5 && t < dur - 1 ? 1 : 0} />
          </g>
        </SVG>
        <ForegroundGrass y={1780} blur={7} dry />
      </Camera>
      <Vignette strength={1} />
    </AbsoluteFill>
  );
};

// ─── 6: palace garden — the king plants kappa; a notice unrolls ──────────
const PalaceGarden: React.FC<SceneProps> = ({ dur }) => {
  const { t, p } = useLocal(dur);
  const scroll = ramp(t, dur * 0.55, dur * 0.55 + 1.2, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.07, x: -20, y: 10 }}>
        <Sky time="day" sunX={860} />
        <PalmRow y={940} count={9} minH={260} maxH={360} seed="pfar" color="#5C8A6A" trunk="#7A8A70" blur={4} opacity={0.8} />
        <Ground horizon={1000} road={[1170, 1230]} grass="#4C8F45" roadColor="#D8B48A" />
        <SVG>
          <Palace x={90} base={1170} w={900} />
          {[120, 960].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={1300} rx={70} ry={40} fill="#3B7A36" />
              <ellipse cx={x} cy={1280} rx={50} ry={34} fill="#4C9446" />
            </g>
          ))}
          <rect x={380} y={1430} width={420} height={70} rx={30} fill="#7E5434" />
          <KappaPlant x={700} base={1460} h={260} grow={ramp(t, 0.6, 2.6, Easing.out(Easing.back(1.2)))} seed="pk" />
          <Character x={540} y={1500} size={380} pose="plant" skin="#8D5A3B" shirt="#F4ECD8" lower="mundu" lowerColor="#F6F1E4" hair="short" crown />
          <Character x={230} y={1520} size={330} pose="hold" item="paper" skin="#7A4A30" shirt="#E7DFCF" lower="mundu" hair="short" />
        </SVG>
        <ForegroundGrass y={1780} blur={7} color="#3C7E39" />
      </Camera>
      <Vignette strength={0.5} />
      {scroll > 0 && (
        <AbsoluteFill style={{ background: `rgba(10,8,4,${0.45 * scroll})` }}>
          <SVG>
            <Scroll x={540} y={960} w={640} p={scroll} title="അറിയിപ്പ്" />
          </SVG>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ─── 7: overhead fields fill with kappa ──────────────────────────────────
const AerialFields: React.FC<SceneProps> = ({ dur }) => {
  const { t, p } = useLocal(dur);
  return (
    <AbsoluteFill>
      <Camera p={Easing.out(Easing.quad)(p)} from={{ s: 1.35, x: 0, y: 0 }} to={{ s: 1.0, x: 0, y: 0 }}>
        <FieldGrid p={ramp(t, 0.2, dur * 0.75, Easing.in(Easing.quad))} />
      </Camera>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45), transparent 30%, transparent 70%, rgba(0,0,0,0.45))" }} />
    </AbsoluteFill>
  );
};

// ─── 8: wartime harbour — the rice ship stops; kappa carries the land ────
const WarHarbour: React.FC<SceneProps> = ({ dur }) => {
  const { t } = useLocal(dur);
  const shipX = interpolate(t, [0, dur * 0.35], [-300, 520], { ...clamp, easing: Easing.out(Easing.cubic) });
  const halt = ramp(t, dur * 0.35, dur * 0.5);
  const plate = ramp(t, dur * 0.58, dur * 0.58 + 0.8, Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill>
      <Sky time="night" sunX={830} stars height={1150} />
      <Sea top={1080} colors={["#14233F", "#101C33", "#0C1628", "#08101E"]} />
      <SVG>
        <ellipse cx={830} cy={1200} rx={30} ry={220} fill="#C8D6FF" opacity={0.12} />
        <Steamer x={shipX} y={1130} w={520} dim={0.25 + halt * 0.45} />
      </SVG>
      <AbsoluteFill style={{ background: `rgba(4,6,12,${0.35 * plate})` }} />
      {plate > 0 && (
        <SVG style={{ transform: `translateY(${(1 - plate) * 200}px)` }}>
          <Plate x={540} y={1470} w={520} glow={plate} />
        </SVG>
      )}
      <Vignette strength={1} />
    </AbsoluteFill>
  );
};

// ─── 10: silhouette outro ────────────────────────────────────────────────
const Outro: React.FC<SceneProps> = ({ dur }) => {
  const { p } = useLocal(dur);
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.04, x: 0, y: 0 }}>
        <Sky time="dusk" sunX={540} />
        <PalmRow y={1080} count={11} minH={380} maxH={620} seed="ofar" color="#1C1020" trunk="#1C1020" />
        <Ground horizon={1060} road={[1200, 1380]} grass="#1C1420" roadColor="#3A2420" />
        <HouseRow y={1150} count={4} w={230} seed="oh" lit={1} dim={0.55} />
        <SVG>
          <Character x={430} y={1420} size={300} pose="wave" skin="#5A3A2A" shirt="#C2456A" lower="pants" lowerColor="#2A3460" hair="long" />
          <Character x={650} y={1420} size={300} pose="wave" facing={-1} skin="#5A3A2A" shirt="#C2456A" lower="pants" lowerColor="#2A3460" hair="long" phase={0.5} />
        </SVG>
        <ForegroundGrass y={1780} color="#120A12" blur={8} />
      </Camera>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

export const SCENE_COMPONENTS: Record<(typeof SCENES)[number], React.FC<SceneProps>> = {
  verandah: Verandah,
  mapOrigin: MapOrigin,
  voyage: Voyage,
  villageDay: VillageDay,
  famine: Famine,
  palaceGarden: PalaceGarden,
  aerialFields: AerialFields,
  warHarbour: WarHarbour,
  outro: Outro,
  ...INTRO_SCENES,
  ...KAPPA3D_SCENES,
  ...KAPPA25_SCENES,
  ...MIXED_SCENES,
  ...MASCOT_SCENES,
  ...FOOTBALL_SCENES,
  ...US_SCENES,
  ...RONALDO_SCENES,
  ...CINEMA_SCENES,
  ...DIWALI_SCENES,
  ...JATAYU_SCENES,
  ...GTA6_SCENES,
  ...SANJU_SCENES,
  ...BIGGBOSS_SCENES,
  ...BIGGBOSS_WIDE_SCENES,
  ...NVIDIA_SCENES,
  ...CHESS_SCENES,
  ...VAISALI_SCENES,
  ...DOOMSDAY_SCENES,
  ...DOOMSDAY_RECAP_SCENES,
  ...DOOMSDAY_WIDE_SCENES,
  ...DOOMSDAY_BEFORE_SCENES,
  ...ULTIMATE_SCENES,
  ...REVIEW_SCENES,
  ...ENDING_SCENES,
  ...DOOMSDAY_TRAILER_SCENES,
  ...CUP_SCENES,
  ...MOVIES_SERIES_SCENES,
  ...MOVIES_ANIM_SCENES,
};

