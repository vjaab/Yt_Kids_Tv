import React from "react";
import { Composition } from "remotion";
import { Ep01CookieReach } from "./episodes/Ep01CookieReach";
import { EpisodePlayer } from "./engine/EpisodePlayer";
import { EPISODE_CATALOG } from "./episodes/catalog";
import { EpisodeConfig } from "./engine/types";
import {
  ManifestEntry,
  compileManifestEntry,
} from "./engine/generateEpisode";
import {
  BalloonCountShort,
  ColorMixShort,
  MysteryDoorsShort,
} from "./episodes/ViralFormats";

const CatalogEpisodeWrapper: React.FC<{ config: EpisodeConfig }> = ({
  config,
}) => <EpisodePlayer config={config} />;

const ScheduledEpisodeWrapper: React.FC<{ entry: ManifestEntry }> = ({
  entry,
}) => {
  if (entry.archetype === "mystery-doors") {
    return <MysteryDoorsShort entry={entry} />;
  }
  if (entry.archetype === "color-mix") {
    return <ColorMixShort entry={entry} />;
  }
  if (entry.archetype === "balloon-count") {
    return <BalloonCountShort entry={entry} />;
  }
  return <EpisodePlayer config={compileManifestEntry(entry)} />;
};

const DEFAULT_SCHEDULED_ENTRY: ManifestEntry = {
  id: "Y1D001AM",
  day: 1,
  slot: "AM",
  date: "2026-12-12",
  title: "Mochi Panda & Pipo Penguin vs Giant Cookie!",
  hashtags: "#KidsShorts #CuteAnimals",
  archetype: "high-reach",
  theme: "kitchen",
  cast: ["mochi", "pipo"],
  bgm: "bgm-loop",
  targetProp: "cookie",
  seed: 42,
  status: "pending",
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep01CookieReach"
        component={Ep01CookieReach}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
      />

      {EPISODE_CATALOG.map((ep) => (
        <Composition
          key={ep.id}
          id={ep.id}
          component={CatalogEpisodeWrapper}
          durationInFrames={ep.durationInFrames}
          fps={ep.fps ?? 30}
          width={1080}
          height={1920}
          defaultProps={{ config: ep }}
        />
      ))}

      {/* Universal composition for all 730 scheduled Year-1 episodes */}
      <Composition
        id="ScheduledEpisode"
        component={ScheduledEpisodeWrapper}
        durationInFrames={540}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ entry: DEFAULT_SCHEDULED_ENTRY }}
      />
    </>
  );
};
