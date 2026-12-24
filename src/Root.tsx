import React from "react";
import { Composition, Folder, Still } from "remotion";
import ep01 from "./data/episodes/ep01-word-origins.json";
import ep02 from "./data/episodes/ep02-everyday-kerala.json";
import ep03 from "./data/episodes/ep03-hidden-history.json";
import ep04 from "./data/episodes/ep04-language-mysteries.json";
import ep05 from "./data/episodes/ep05-did-you-know.json";
import { Episode } from "./Episode";
import storyKappa from "./data/stories/story-kappa.json";
import channelIntro from "./data/stories/channel-intro.json";
import storyKappa3d from "./data/stories/story-kappa-3d.json";
import storyKappaClay from "./data/stories/story-kappa-clay.json";
import storyKappa25 from "./data/stories/story-kappa-25d.json";
import storyKappaMix from "./data/stories/story-kappa-mix.json";
import channelIntroV2 from "./data/stories/channel-intro-v2.json";
import { parseStory, storyDurationSec, type Story } from "./story/schema";
import { StoryEpisode } from "./story/StoryEpisode";
import { parseEpisode, type Episode as EpisodeData } from "./data/schema";
import { buildTimeline, totalFrames } from "./lib/timeline";
import { FPS, H, W } from "./theme";
import { DdThank1000, THANKS_SEC } from "./series/doomsday/thanks";
import { DdBioStory, DdSorryStory } from "./series/doomsday/sorry";
import { DdQuizStory, type DdQuizProps } from "./series/doomsday/quiz";
import { DdCountdownPoster, DdGlitchOverlay, type DdCountdownProps } from "./series/doomsday/countdown";
import { MarvelTeam, MT_SEC } from "./series/marvel-team/MarvelTeam";
import { PclTeamMystery, PCL_TM_SEC } from "./series/pcl/TeamMystery";
import { PclTournament, PCL_TOUR_SEC } from "./series/pcl/Tournament";
import { ChibiLineup, ChibiLineupEG, ChibiLineupIW } from "./series/chibi/Lineup";
import { ChibiTest, CHIBI_TEST_SEC } from "./series/chibi/ChibiTest";
import { ToonSusLineup } from "./series/toon/ToonSusLineup";
import { ToonSus, SUS_SEC } from "./series/toon/ToonSus";
import { ToonSusSheet2 } from "./series/toon/ToonSusSheet2";
import { ToonMuscleSheet } from "./series/toon/ToonMuscleSheet";
import { ToonThorSheet } from "./series/toon/ToonThorSheet";
import { ToonSus2, SUS2_SEC } from "./series/toon/ToonSus2";
import { TEAM_SHEETS } from "./series/toon/ToonTeamSheets";
import { ToonSamSheet } from "./series/toon/ToonSamSheet";
import { ToonReedSheet } from "./series/toon/ToonReedSheet";
import { ToonDoomSheet } from "./series/toon/ToonDoomSheet";
import { ToonSiyaSheet } from "./series/toon/ToonSiyaSheet";
import { ChibiRecap, CHIBI_SEC } from "./series/chibi/ChibiRecap";
import { ChibiRecapVO, CHIBI_VO_SEC } from "./series/chibi/ChibiRecapVO";
import { ChibiInfinityWar, CHIBI_IW_SEC } from "./series/chibi/ChibiInfinityWar";
import { ChibiInfinityWarVO, CHIBI_IW_VO_SEC } from "./series/chibi/ChibiInfinityWarVO";
import { ChibiEndgame, CHIBI_EG_SEC } from "./series/chibi/ChibiEndgame";
import { ChibiEndgameVO, CHIBI_EG_VO_SEC } from "./series/chibi/ChibiEndgameVO";
import { ChibiLineupLoki, ChibiLokiVO, CHIBI_LOKI_VO_SEC } from "./series/chibi/ChibiLokiVO";
import { ChibiLineupLokiS2, ChibiLokiS2VO, CHIBI_LOKI2_VO_SEC } from "./series/chibi/ChibiLokiS2VO";
import { ChibiLineupShangChi, ChibiShangChiVO, CHIBI_SC_VO_SEC } from "./series/chibi/ChibiShangChiVO";
import { ChibiLineupNWH, ChibiNWHVO, CHIBI_NWH_VO_SEC } from "./series/chibi/ChibiNWHVO";
import { ChibiLineupMoM, ChibiMoMVO, CHIBI_MOM_VO_SEC } from "./series/chibi/ChibiMoMVO";
import { ChibiLineupTB, ChibiTBVO, CHIBI_TB_VO_SEC } from "./series/chibi/ChibiTBVO";
import { ChibiLineupWF, ChibiWFVO, CHIBI_WF_VO_SEC } from "./series/chibi/ChibiWFVO";
import { ChibiDWVO, ChibiLineupDW, CHIBI_DW_VO_SEC } from "./series/chibi/ChibiDWVO";
import { DoomThumb, type DoomThumbProps } from "./thumbs/DoomThumb";
import { BoldThumb, type BoldThumbProps } from "./thumbs/BoldThumb";
import { LockupStill } from "./thumbs/parts";
import { ChannelThumb, type ChannelThumbProps } from "./thumbs/ChannelThumb";
import { RecapWide, type RecapWideProps } from "./thumbs/RecapWide";
import { UltimateThumb, THUMB_ULTIMATE } from "./thumbs/UltimateThumb";
import { CupThumb, type CupThumbProps } from "./thumbs/CupThumb";
import { MoviesThumb, type MoviesThumbProps } from "./thumbs/MoviesThumb";
const THUMB_CUP: CupThumbProps = { art: "cinema/the-walk/thumb-bg.jpg", episode: 1 };

const CD_DEFAULT: DdCountdownProps = { days: 10, cut: "thumbs/cut/cd-gambit.png", story: { x: -20, y: 150, h: 1500 }, post: { x: 40, y: 60, h: 1150 } };
const THUMB_DOOM: DoomThumbProps = { label: "FULL MOVIE RECAP", title: "MOVIE TITLE" };

const THUMB_BOLD: BoldThumbProps = { kind: ["MOVIE", "RECAP"], bg: "#E0A21C", bgLight: "#F6CF5A", ink: "#6E120C" };
const THUMB_RECAP: RecapWideProps = { art: "doomsday/src/x2/ob0.jpg", logo: "doomsday/src/x2/x2-mark.png", logoAr: 2.619, label: "EP 00" };
const THUMB_CHANNEL: ChannelThumbProps = { tab: "SERIES", headline: "തലക്കെട്ട്", english: "English line" };

/** To add an episode: create the JSON and add it to this list. */
const EPISODES = [ep01, ep02, ep03, ep04, ep05];

const metadata = ({ props }: { props: Record<string, unknown> }) => {
  const ep = parseEpisode(props);
  return { durationInFrames: totalFrames(buildTimeline(ep, FPS)), props: ep };
};

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="ariyatha-malayalam">
      {EPISODES.map((raw) => {
        const ep = parseEpisode(raw);
        return (
          <Composition
            key={ep.id}
            id={ep.id}
            component={Episode}
            width={W}
            height={H}
            fps={FPS}
            durationInFrames={totalFrames(buildTimeline(ep, FPS))}
            defaultProps={ep as EpisodeData}
            calculateMetadata={metadata}
          />
        );
      })}
    </Folder>
    {/* Story format (illustrated, single-narrative). Render any story JSON with --props=<file>. */}
    <Folder name="stories">
      <Composition
        id="channel-intro-v2"
        component={StoryEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={Math.round(storyDurationSec(parseStory(channelIntroV2)) * FPS)}
        defaultProps={parseStory(channelIntroV2) as Story}
      />
      <Composition
        id="story-kappa-mix"
        component={StoryEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={Math.round(storyDurationSec(parseStory(storyKappaMix)) * FPS)}
        defaultProps={parseStory(storyKappaMix) as Story}
      />
      <Composition
        id="story-kappa-25d"
        component={StoryEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={Math.round(storyDurationSec(parseStory(storyKappa25)) * FPS)}
        defaultProps={parseStory(storyKappa25) as Story}
      />
      <Composition
        id="story-kappa-clay"
        component={StoryEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={Math.round(storyDurationSec(parseStory(storyKappaClay)) * FPS)}
        defaultProps={parseStory(storyKappaClay) as Story}
      />
      <Composition
        id="story-kappa-3d"
        component={StoryEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={Math.round(storyDurationSec(parseStory(storyKappa3d)) * FPS)}
        defaultProps={parseStory(storyKappa3d) as Story}
      />
      <Composition
        id="channel-intro"
        component={StoryEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={Math.round(storyDurationSec(parseStory(channelIntro)) * FPS)}
        defaultProps={parseStory(channelIntro) as Story}
      />
      <Composition
        id="Story"
        component={StoryEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={Math.round(storyDurationSec(parseStory(storyKappa)) * FPS)}
        defaultProps={parseStory(storyKappa) as Story}
        calculateMetadata={({ props }) => {
          const s = parseStory(props);
          const wide = s.format === "landscape";
          return { durationInFrames: Math.round(storyDurationSec(s) * FPS), props: s, width: wide ? H : W, height: wide ? W : H };
        }}
      />
    </Folder>
    <Composition id="PclTournament" component={PclTournament} width={W} height={H} fps={FPS} durationInFrames={Math.round(PCL_TOUR_SEC * FPS)} defaultProps={{ withSong: false }} />
    <Composition id="PclTeamMystery" component={PclTeamMystery} width={W} height={H} fps={FPS} durationInFrames={Math.round(PCL_TM_SEC * FPS)} defaultProps={{ withSong: false }} />
    <Composition id="MarvelTeam" component={MarvelTeam} width={W} height={H} fps={FPS} durationInFrames={Math.round(MT_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiEndgame" component={ChibiEndgame} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_EG_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiInfinityWar" component={ChibiInfinityWar} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_IW_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiLokiS1Narrated" component={ChibiLokiVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_LOKI_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiLineupLoki" component={ChibiLineupLoki} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiLokiS2Narrated" component={ChibiLokiS2VO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_LOKI2_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const, safe: false }} />
    <Composition id="ChibiLineupLokiS2" component={ChibiLineupLokiS2} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiShangChiNarrated" component={ChibiShangChiVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_SC_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiLineupShangChi" component={ChibiLineupShangChi} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiNWHNarrated" component={ChibiNWHVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_NWH_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiLineupNWH" component={ChibiLineupNWH} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiMoMNarrated" component={ChibiMoMVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_MOM_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiLineupMoM" component={ChibiLineupMoM} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiTBNarrated" component={ChibiTBVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_TB_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiLineupTB" component={ChibiLineupTB} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiWFNarrated" component={ChibiWFVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_WF_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiLineupWF" component={ChibiLineupWF} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiDWNarrated" component={ChibiDWVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_DW_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiLineupDW" component={ChibiLineupDW} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiEndgameNarrated" component={ChibiEndgameVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_EG_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiInfinityWarNarrated" component={ChibiInfinityWarVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_IW_VO_SEC * FPS)} defaultProps={{ platform: "instagram" as const }} />
    <Composition id="ChibiAvengers2012Narrated" component={ChibiRecapVO} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_VO_SEC * FPS)} defaultProps={{ platform: "youtube" as const }} />
    <Composition id="ChibiAvengers2012" component={ChibiRecap} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_SEC * FPS)} defaultProps={{ platform: "youtube" as const }} />
    <Composition id="ToonSus" component={ToonSus} width={W} height={H} fps={FPS} durationInFrames={Math.round(SUS_SEC * FPS)} />
    <Composition id="ToonSusSheet2" component={ToonSusSheet2} width={W} height={H} fps={FPS} durationInFrames={30} />
    <Composition id="ToonSiyaSheet" component={ToonSiyaSheet} width={W} height={H} fps={FPS} durationInFrames={30} />
    <Composition id="ToonDoomSheet" component={ToonDoomSheet} width={W} height={H} fps={FPS} durationInFrames={30} />
    <Composition id="ToonReedSheet" component={ToonReedSheet} width={W} height={H} fps={FPS} durationInFrames={30} />
    <Composition id="ToonSamSheet" component={ToonSamSheet} width={W} height={H} fps={FPS} durationInFrames={30} />
    <Composition id="ToonSus2" component={ToonSus2} width={W} height={H} fps={FPS} durationInFrames={Math.round(SUS2_SEC * FPS)} />
    {TEAM_SHEETS.map(([id, C]) => <Composition key={id} id={id} component={C} width={W} height={H} fps={FPS} durationInFrames={30} />)}
    <Composition id="ToonThorSheet" component={ToonThorSheet} width={W} height={H} fps={FPS} durationInFrames={30} />
    <Composition id="ToonMuscleSheet" component={ToonMuscleSheet} width={W} height={H} fps={FPS} durationInFrames={30} />
    <Composition id="ToonSusLineup" component={ToonSusLineup} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiTest" component={ChibiTest} width={W} height={H} fps={FPS} durationInFrames={Math.round(CHIBI_TEST_SEC * FPS)} />
    <Composition id="ChibiLineupEG" component={ChibiLineupEG} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiLineupIW" component={ChibiLineupIW} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="ChibiLineup" component={ChibiLineup} width={W} height={H} fps={FPS} durationInFrames={90} />
    <Composition id="DdThank1000" component={DdThank1000} width={W} height={H} fps={FPS} durationInFrames={Math.round(THANKS_SEC * FPS)} />
    {/* Thumbnails: `npm run thumbs` renders every entry of src/data/thumbs.json */}
    <Folder name="thumbnails">
      <Still id="ThumbDoom" component={DoomThumb} width={W} height={H} defaultProps={THUMB_DOOM} />
      <Still id="ThumbBoldTall" component={BoldThumb} width={W} height={H} defaultProps={THUMB_BOLD} />
      <Still id="ThumbBold" component={BoldThumb} width={H} height={W} defaultProps={THUMB_BOLD} />
      <Still id="ThumbLockup" component={LockupStill} width={1000} height={400} />
      <Still id="DdSorryStory" component={DdSorryStory} width={W} height={H} />
      <Still id="DdBioStory" component={DdBioStory} width={W} height={H} />
      <Still id="DdQuizStory" component={DdQuizStory} width={W} height={H} defaultProps={{ kind: "intro" } as DdQuizProps} />
      <Still id="DdCountdownStory" component={DdCountdownPoster} width={W} height={H} defaultProps={CD_DEFAULT} />
      <Still id="DdCountdownPost" component={DdCountdownPoster} width={1080} height={1440} defaultProps={CD_DEFAULT} />
      <Still id="DdGlitchStory" component={DdGlitchOverlay} width={W} height={H} defaultProps={{ level: 5 }} />
      <Still id="DdGlitchPost" component={DdGlitchOverlay} width={1080} height={1440} defaultProps={{ level: 5 }} />
      <Still id="ThumbChannel" component={ChannelThumb} width={W} height={H} defaultProps={THUMB_CHANNEL} />
      <Still id="ThumbChannelWide" component={ChannelThumb} width={H} height={W} defaultProps={THUMB_CHANNEL} />
      <Still id="ThumbRecapWide" component={RecapWide} width={H} height={W} defaultProps={THUMB_RECAP} />
      <Still id="ThumbCup" component={CupThumb} width={W} height={H} defaultProps={THUMB_CUP} />
      <Still id="ThumbMovies" component={MoviesThumb} width={W} height={H} defaultProps={{ posters: [], kicker: "THIS WEEK", title: ["OTT", "RELEASES"] } as MoviesThumbProps} />
      <Still id="ThumbUltimateTall" component={UltimateThumb} width={W} height={H} defaultProps={THUMB_ULTIMATE} />
      <Still id="ThumbUltimate" component={UltimateThumb} width={H} height={W} defaultProps={THUMB_ULTIMATE} />
    </Folder>
    {/* Generic entry point: render any episode JSON with --props=<file> */}
    <Composition
      id="Episode"
      component={Episode}
      width={W}
      height={H}
      fps={FPS}
      durationInFrames={totalFrames(buildTimeline(parseEpisode(ep01), FPS))}
      defaultProps={parseEpisode(ep01) as EpisodeData}
      calculateMetadata={metadata}
    />
  </>
);
