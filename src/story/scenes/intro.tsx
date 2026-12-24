import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Vignette } from "../../components/Background";
import { FloatingLetters } from "../../components/FloatingLetters";
import { fonts } from "../../theme";
import { Character, type CharacterProps } from "../../world/Character";
import { Camera, ForegroundGrass, Ground, HouseRow, PalmRow, Sky } from "../../world/Landscape";
import { lerpCam, NeonMap } from "../../world/NeonMap";
import { Plate, Scroll } from "../../world/Props";
import { CinemaHall, FootballGround, OrbitCards, Planets, PlayingCard, Plane, Stage, StudyRoom, Telescope } from "../../world/Props2";
import type { SceneProps } from "./index";

/* Scenes for the "Danish of all Trades" channel intro. */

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

/** The host's look. Override any field from the story JSON with props.host. */
const DEFAULT_HOST: Partial<CharacterProps> = { skin: "#8D5A3B", shirt: "#1F8A8A", lower: "pants", lowerColor: "#2A3048", hair: "short", beard: true };
const host = (props: Record<string, unknown>): Partial<CharacterProps> => ({ ...DEFAULT_HOST, ...((props.host as Partial<CharacterProps>) ?? {}) });

const FeltTable: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 45%, #1F4A34 0%, #0F2A1E 55%, #050C08 100%)" }}>
    <FloatingLetters count={22} opacity={0.5} seed="felt" />
  </AbsoluteFill>
);

// 1 · the JACK card spins in
const CardHook: React.FC<SceneProps> = ({ dur }) => {
  const { t, p } = useLocal(dur);
  const inP = ramp(t, 0, 1.1, Easing.out(Easing.back(1.2)));
  return (
    <AbsoluteFill>
      <FeltTable />
      <Camera p={p} from={{ s: 1, x: 0, y: 0 }} to={{ s: 1.08, x: 0, y: 0 }}>
        <SVG>
          <PlayingCard x={540} y={interpolate(inP, [0, 1], [-400, 1000])} w={460} flip={0} rot={interpolate(inP, [0, 1], [-40, -4]) + Math.sin(t * 1.5) * 2} glow={0.7} />
        </SVG>
      </Camera>
      <Vignette strength={1} />
    </AbsoluteFill>
  );
};

// 2 · the card flips to DANISH, then the host walks in at dusk
const HostIntro: React.FC<SceneProps> = ({ dur, props }) => {
  const { t } = useLocal(dur);
  const flip = ramp(t, 0.8, 1.5);
  const toWorld = ramp(t, 1.7, 2.3);
  const walkX = interpolate(t, [2.0, 3.3], [-150, 540], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - toWorld }}>
        <FeltTable />
        <SVG>
          <PlayingCard x={540} y={1000} w={460} flip={flip} rot={-4 + flip * 4} glow={0.7 + flip * 0.5} />
        </SVG>
        <Vignette strength={1} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: toWorld }}>
        <Camera p={ramp(t, 1.7, dur)} from={{ s: 1.04, x: 0, y: 0 }} to={{ s: 1.1, x: 0, y: 20 }}>
          <Sky time="dusk" sunX={760} />
          <PalmRow y={1000} count={9} minH={300} maxH={420} seed="hfar" color="#3A2E4A" trunk="#3A2E4A" blur={3} opacity={0.85} />
          <PalmRow y={1070} count={6} minH={420} maxH={560} seed="hmid" color="#1F4A2E" trunk="#4A3A30" />
          <Ground horizon={1040} road={[1250, 1480]} grass="#2E5E33" roadColor="#B8693E" />
          <HouseRow y={1110} count={4} w={230} seed="hh" lit={0.9} />
          <SVG>
            <Character x={walkX} y={1520} size={460} pose={t < 3.3 ? "walk" : "wave"} {...host(props)} phase={0.2} />
          </SVG>
          <ForegroundGrass y={1800} blur={8} />
        </Camera>
        <Vignette strength={0.7} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 3 · sports
const Sports: React.FC<SceneProps> = ({ dur, props }) => {
  const { t, p } = useLocal(dur);
  const action = ramp(t, 0.6, 1.5, Easing.linear);
  const ball = t < 1.25 ? 0 : (t - 1.25) / 1.0;
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1, x: 0, y: 0 }} to={{ s: 1.08, x: -40, y: 0 }}>
        <Sky time="day" sunX={540} height={900} />
        <FootballGround ball={ball} kickX={420} kickY={1530} />
        <SVG>
          <Character x={300} y={1560} size={400} pose="kick" action={action} {...host(props)} shirt="#E85D5D" lowerColor="#F4F1EA" />
        </SVG>
        <ForegroundGrass y={1800} blur={8} color="#2F7A36" />
      </Camera>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 4 · music
const Music: React.FC<SceneProps> = ({ dur, props }) => {
  const { p } = useLocal(dur);
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.06, x: 0, y: 0 }} to={{ s: 1.0, x: 0, y: 0 }}>
        <Stage />
        <SVG>
          <Character x={540} y={1215} size={440} pose="strum" item="guitar" {...host(props)} />
        </SVG>
      </Camera>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// 5 · cinema
const Cinema: React.FC<SceneProps> = ({ dur, props }) => {
  const { p } = useLocal(dur);
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.08, x: 0, y: -30 }}>
        <CinemaHall>
          <Character x={540} y={1700} size={420} pose="sitWatch" item="popcorn" {...host(props)} shade={0.25} />
          <rect x={0} y={1720} width={1080} height={200} fill="#3A0E16" />
          {new Array(6).fill(0).map((_, i) => (
            <rect key={i} x={i * 190 - 20} y={1700} width={170} height={240} rx={30} fill="#4A121C" />
          ))}
        </CinemaHall>
      </Camera>
      <Vignette strength={1} />
    </AbsoluteFill>
  );
};

// 6 · history & language
const HistoryLang: React.FC<SceneProps> = ({ dur, props }) => {
  const { t } = useLocal(dur);
  const split = dur * 0.45;
  const toDesk = ramp(t, split - 0.25, split + 0.25);
  const route = ramp(t, 0.1, split, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - toDesk }}>
        <NeonMap
          cam={lerpCam({ lon: 10, lat: 15, z: 1.25 }, { lon: 40, lat: 5, z: 1.1 }, route)}
          route={{ journey: { from: "lisbon", to: "kochi", route: "cape-of-good-hope" }, progress: route, icon: "ship" }}
          pins={[{ place: "lisbon", labelMl: "ലിസ്ബൺ", show: 1 }, { place: "kochi", labelMl: "കേരളം", show: route > 0.9 ? 1 : 0 }]}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: toDesk, background: "radial-gradient(80% 60% at 50% 50%, #F2E3C2 0%, #C9A877 70%, #6E5232 100%)" }}>
        <FloatingLetters count={20} opacity={0.9} seed="hist" />
        <SVG>
          <Scroll x={640} y={1020} w={620} p={ramp(t, split, split + 0.9)} title="അ ആ ഇ ഈ" />
          <Character x={260} y={1560} size={440} pose="point" item="magnifier" {...host(props)} />
        </SVG>
        <Vignette strength={0.6} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 7 · science & tech
const SciTech: React.FC<SceneProps> = ({ dur, props }) => {
  const { p } = useLocal(dur);
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.07, x: 20, y: 0 }}>
        <Sky time="night" stars sunX={300} height={1920} />
        <Planets />
        <SVG>
          <path d="M-40,1500 Q300,1330 620,1420 Q860,1480 1120,1400 L1120,1960 L-40,1960 Z" fill="#0E1A2A" />
          <Telescope x={600} y={1300} s={1.2} />
          <Character x={430} y={1520} size={400} pose="look" {...host(props)} shade={0.15} />
          {/* tiny glowing circuit lines on the hill */}
          <path d="M120,1700 h120 v-60 h140 M700,1720 h140 v-50 h120" stroke="#41C6E8" strokeWidth={4} fill="none" opacity={0.6} />
          {[240, 380, 840, 960].map((x, i) => <circle key={i} cx={x} cy={i < 2 ? (i ? 1640 : 1700) : i === 2 ? 1720 : 1670} r={8} fill="#6FDDF5" />)}
        </SVG>
      </Camera>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// 8 · food & travel
const FoodTravel: React.FC<SceneProps> = ({ dur, props }) => {
  const { t, p } = useLocal(dur);
  const fly = ramp(t, 0, dur, Easing.inOut(Easing.quad));
  const px = interpolate(fly, [0, 1], [-120, 1200]);
  const py = 520 - Math.sin(fly * Math.PI) * 220;
  const plate = ramp(t, dur * 0.45, dur * 0.45 + 0.6, Easing.out(Easing.back(1.5)));
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.05, x: -20, y: 0 }}>
        <Sky time="day" sunX={820} />
        <SVG>
          <path d={`M-120,520 Q540,${520 - 440} 1200,520`} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="14 14" opacity={0.7} />
          <Plane x={px} y={py} angle={-Math.cos(fly * Math.PI) * 18} s={1.3} />
        </SVG>
        <PalmRow y={1000} count={10} minH={260} maxH={380} seed="tfar" color="#5C8A6A" trunk="#7A8A70" blur={4} opacity={0.8} />
        <PalmRow y={1080} count={6} minH={440} maxH={600} seed="tmid" color="#2F7A3A" trunk="#7A5A3A" />
        <Ground horizon={1060} road={[1300, 1520]} />
        <SVG>
          <Character x={interpolate(t, [0, dur], [150, 520])} y={1560} size={420} pose="walk" item="backpack" {...host(props)} />
          <rect x={720} y={1420} width={300} height={22} fill="#7A5236" />
          <rect x={740} y={1440} width={18} height={140} fill="#5A3A24" />
          <rect x={980} y={1440} width={18} height={140} fill="#5A3A24" />
          {plate > 0 && (
            <g transform={`translate(0 ${(1 - plate) * 60})`} opacity={plate}>
              <Plate x={870} y={1395} w={260} glow={0.4} />
            </g>
          )}
        </SVG>
        <ForegroundGrass y={1800} blur={7} />
      </Camera>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

// 9 · books & art
const BooksArt: React.FC<SceneProps> = ({ dur, props }) => {
  const { t, p } = useLocal(dur);
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.07, x: 30, y: 0 }}>
        <StudyRoom paint={ramp(t, 0.3, dur - 0.4, Easing.linear)} />
        <SVG>
          <Character x={340} y={1620} size={460} pose="read" item="book" {...host(props)} />
        </SVG>
      </Camera>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

// 10 · montage: every world as a card orbiting the host
const CARDS = [
  { icon: "ball" as const, label: "സ്പോർട്സ്", color: "#E85D5D" },
  { icon: "guitar" as const, label: "സംഗീതം", color: "#7CD3F2" },
  { icon: "film" as const, label: "സിനിമ", color: "#F0CB74" },
  { icon: "scroll" as const, label: "ചരിത്രം", color: "#D9A066" },
  { icon: "planet" as const, label: "ശാസ്ത്രം", color: "#9C8CF0" },
  { icon: "plate" as const, label: "യാത്ര", color: "#7CF29B" },
  { icon: "book" as const, label: "കല", color: "#FF8FA3" },
];
const Montage: React.FC<SceneProps> = ({ dur, props }) => {
  const { t } = useLocal(dur);
  const spread = ramp(t, 0.2, 1.6, Easing.out(Easing.back(1.1)));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 55%, #1C2A4A 0%, #0A0F1E 60%, #04060C 100%)" }}>
      <FloatingLetters count={26} opacity={0.6} seed="mont" />
      <OrbitCards cx={540} cy={1060} r={400} spread={spread} layer="back" cards={CARDS} />
      <SVG>
        <ellipse cx={540} cy={1330} rx={200} ry={40} fill="#F0CB74" opacity={0.25} />
        <Character x={540} y={1330} size={420} pose="raise" {...host(props)} />
      </SVG>
      <OrbitCards cx={540} cy={1060} r={400} spread={spread} layer="front" cards={CARDS} />
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// 11 · logo reveal
const LogoReveal: React.FC<SceneProps> = ({ dur }) => {
  const { t, f } = useLocal(dur);
  const card = ramp(t, 0, 0.9, Easing.out(Easing.back(1.3)));
  const ring = ramp(t, 0.3, 1.4);
  const jack = ramp(t, 0.9, 1.2);
  const strike = ramp(t, 1.3, 1.6);
  const danish = ramp(t, 1.6, 2.1, Easing.out(Easing.back(1.6)));
  const rest = ramp(t, 2.1, 2.6);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(70% 55% at 50% 42%, #2A2410 0%, #0E0C06 60%, #050402 100%)" }}>
      <FloatingLetters count={20} opacity={0.45} seed="logo" />
      <SVG>
        <circle cx={540} cy={700} r={300} fill="none" stroke="#F0CB74" strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} transform="rotate(-90 540 700)" opacity={0.8} />
        <circle cx={540} cy={700} r={330} fill="none" stroke="#F0CB74" strokeWidth={1.5} strokeDasharray="4 12" opacity={0.5 * ring} transform={`rotate(${f * 0.3} 540 700)`} />
        <g transform={`translate(0 ${(1 - card) * 300})`} opacity={card}>
          <PlayingCard x={540} y={700} w={330} flip={1} rot={Math.sin(t * 1.4) * 3} glow={1} />
        </g>
      </SVG>
      <div style={{ position: "absolute", top: 1070, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ position: "relative", display: "inline-block", opacity: jack * (1 - 0.4 * danish), fontFamily: fonts.latin, fontWeight: 700, fontSize: 64, color: "#E8E2D6" }}>
          Jack
          <div style={{ position: "absolute", left: -8, top: "52%", height: 8, width: `${strike * 112}%`, background: "#FF5A5F", borderRadius: 4, boxShadow: "0 0 14px #FF5A5F" }} />
        </div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 168, lineHeight: 1, color: "#F0CB74", transform: `scale(${0.6 + 0.4 * danish})`, opacity: danish, textShadow: "0 0 40px rgba(240,203,116,0.6), 0 6px 0 rgba(0,0,0,0.4)" }}>
          Danish
        </div>
        <div style={{ fontFamily: fonts.latin, fontWeight: 700, fontSize: 70, color: "#F7EEDB", opacity: rest, transform: `translateY(${(1 - rest) * 20}px)`, letterSpacing: "0.02em" }}>of all Trades</div>
      </div>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// 12 · outro with the host (variant of the kappa outro)
const HostOutro: React.FC<SceneProps> = ({ dur, props }) => {
  const { p } = useLocal(dur);
  return (
    <AbsoluteFill>
      <Camera p={p} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.05, x: 0, y: 0 }}>
        <Sky time="dusk" sunX={540} />
        <PalmRow y={1080} count={11} minH={380} maxH={620} seed="hofar" color="#1C1020" trunk="#1C1020" />
        <Ground horizon={1060} road={[1200, 1380]} grass="#1C1420" roadColor="#3A2420" />
        <HouseRow y={1150} count={4} w={230} seed="hoh" lit={1} dim={0.55} />
        <SVG>
          <Character x={540} y={1440} size={440} pose="wave" {...host(props)} shade={0.45} />
        </SVG>
        <ForegroundGrass y={1780} color="#120A12" blur={8} />
      </Camera>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

export const INTRO_SCENES = {
  cardHook: CardHook,
  hostIntro: HostIntro,
  sports: Sports,
  music: Music,
  cinema: Cinema,
  historyLang: HistoryLang,
  sciTech: SciTech,
  foodTravel: FoodTravel,
  booksArt: BooksArt,
  montage: Montage,
  logoReveal: LogoReveal,
  hostOutro: HostOutro,
} as const;
