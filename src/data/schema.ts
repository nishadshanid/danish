import { z } from "zod";
import { ICON_NAMES } from "../components/icons";
import { places, routes } from "./geo";

const placeId = z.string().refine((p) => p in places, {
  message: `Unknown place. Add it to src/data/geo.ts (known: ${Object.keys(places).join(", ")})`,
});
const routeId = z.string().refine((r) => r === "arc" || r in routes, {
  message: `Unknown route. Use "arc" or one of: ${Object.keys(routes).join(", ")}`,
});
/** Multi-line text: a string (use \n for breaks) or an array of lines. */
const lines = z.union([z.string(), z.array(z.string())]);
const icon = z.enum(ICON_NAMES);

const journey = z.object({ from: placeId, to: placeId, route: routeId.default("arc") });

// ─── Visual treatments (one React component each, in src/visuals/) ─────────

export const wordOriginVisual = z.object({
  type: z.literal("wordOrigin"),
  malayalam: z.string(),
  original: z.string(),
  /** Original in its own script, e.g. "وکیل" (shown small) */
  originalScript: z.string().optional(),
  meaning: z.string(),
  /** Ordered origin → Malayalam. Each step: language name (Malayalam) and optional form. */
  pathway: z.array(z.object({ langMl: z.string(), form: z.string().optional() })).min(2),
  /** direct = borrowed straight from the last language; via = passed through intermediates */
  certainty: z.enum(["direct", "via", "uncertain"]),
  journey: journey.optional(),
});

export const mapVisual = z.object({
  type: z.literal("map"),
  /** A map needs at least one marker or one journey */
  markers: z.array(z.object({ place: placeId, labelMl: z.string().optional(), year: z.string().optional() })).default([]),
  journeys: z.array(journey.extend({ labelMl: z.string().optional() })).default([]),
  /** Extra zoom multiplier on top of the auto-fit */
  zoom: z.number().default(1),
  tagMl: z.string().optional(),
});

export const timelineVisual = z.object({
  type: z.literal("timeline"),
  events: z.array(z.object({ year: z.string(), labelMl: z.string(), highlight: z.boolean().default(false) })).min(2).max(5),
});

export const statVisual = z.object({
  type: z.literal("stat"),
  value: z.number(),
  decimals: z.number().int().min(0).max(12).default(0),
  prefix: z.string().default(""),
  suffix: z.string().default(""),
  /** Use grouping separators (1,000) — off for years */
  group: z.boolean().default(false),
  labelMl: z.string(),
  icon: icon.optional(),
});

export const compareVisual = z.object({
  type: z.literal("compare"),
  leftTitleMl: z.string(),
  rightTitleMl: z.string(),
  pairs: z.array(z.object({ left: z.string(), right: z.string() })).min(1).max(4),
  /** Arrow direction between columns */
  arrow: z.enum(["right", "both", "vs"]).default("right"),
});

export const glyphsVisual = z.object({
  type: z.literal("glyphs"),
  /** An equation, e.g. ["മല", "+", "ആളം", "=", "മലയാളം"] */
  equation: z.array(z.string()).optional(),
  /** A row of characters revealed one by one, e.g. chillu letters */
  glyphs: z.array(z.string()).optional(),
  captionMl: z.string().optional(),
});

export const illustrationVisual = z.object({
  type: z.literal("illustration"),
  icons: z.array(icon).min(1).max(4),
  captionMl: z.string().optional(),
  year: z.string().optional(),
});

export const visualSchema = z.discriminatedUnion("type", [
  wordOriginVisual,
  mapVisual,
  timelineVisual,
  statVisual,
  compareVisual,
  glyphsVisual,
  illustrationVisual,
]);

export const CATEGORIES = {
  "word-origin": "വാക്കിന്റെ വേര്",
  food: "ഭക്ഷണം",
  custom: "ആചാരം",
  object: "വസ്തു",
  expression: "പ്രയോഗം",
  history: "ചരിത്രം",
  geography: "ഭൂമിശാസ്ത്രം",
  language: "ഭാഷ",
  culture: "സംസ്കാരം",
  science: "ശാസ്ത്രം",
  nature: "പ്രകൃതി",
  society: "സമൂഹം",
} as const;

export const factSchema = z.object({
  category: z.enum(Object.keys(CATEGORIES) as [keyof typeof CATEGORIES, ...(keyof typeof CATEGORIES)[]]),
  headlineMl: lines,
  bodyMl: lines,
  /** Shown as a badge when not "established" so legends/debates are never presented as fact */
  certainty: z.enum(["established", "debated", "tradition"]).default("established"),
  visual: visualSchema,
  narration: z.string().default(""),
  sources: z.array(z.string()).min(1, "Every fact needs at least one source"),
  durationSec: z.number().min(7).max(16).default(10),
});

export const episodeSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, "id must be kebab-case (used as the output filename)"),
    seriesTitle: z.string(),
    episodeNumber: z.number().int().min(1),
    episodeTitle: z.string(),
    hook: z.object({ text: lines, narration: z.string().default(""), durationSec: z.number().min(3).max(8).default(4) }),
    facts: z.array(factSchema).min(1).max(6),
    closing: z.object({
      line: lines,
      nextTeaserMl: z.string().optional(),
      narration: z.string().default(""),
      durationSec: z.number().min(4).max(10).default(5),
    }),
    audio: z
      .object({
        narration: z.string().optional(),
        bgm: z.string().optional(),
        bgmVolume: z.number().min(0).max(1).default(0.4),
        bgmDuckedVolume: z.number().min(0).max(1).default(0.14),
        narrationOffsetSec: z.number().default(0),
        sfx: z
          .object({
            transition: z.string().optional(),
            reveal: z.string().optional(),
            tick: z.string().optional(),
            volume: z.number().min(0).max(1).default(0.45),
          })
          .default({ volume: 0.45 }),
      })
      .default({ bgmVolume: 0.4, bgmDuckedVolume: 0.14, narrationOffsetSec: 0, sfx: { volume: 0.45 } }),
  })
  .superRefine((ep, ctx) => {
    ep.facts.forEach((f, i) => {
      if (f.visual.type === "map" && f.visual.markers.length + f.visual.journeys.length === 0) {
        ctx.addIssue({ code: "custom", path: ["facts", i, "visual"], message: "A map visual needs at least one marker or journey." });
      }
    });
    const total = ep.hook.durationSec + ep.facts.reduce((a, f) => a + f.durationSec, 0) + ep.closing.durationSec;
    if (total < 45 || total > 60) {
      ctx.addIssue({ code: "custom", path: ["facts"], message: `Total length is ${total}s; it must be 45–60s. Adjust durationSec values.` });
    }
  });

export type Episode = z.output<typeof episodeSchema>;
export type Fact = z.output<typeof factSchema>;
export type Visual = z.output<typeof visualSchema>;
export type VisualOf<T extends Visual["type"]> = Extract<Visual, { type: T }>;

export const toLines = (v: string | string[]): string[] => (Array.isArray(v) ? v : v.split("\n"));

export function parseEpisode(input: unknown): Episode {
  const r = episodeSchema.safeParse(input);
  if (!r.success) {
    throw new Error(
      "Episode JSON is invalid:\n" + r.error.issues.map((i) => `  • ${i.path.join(".")}: ${i.message}`).join("\n"),
    );
  }
  return r.data;
}
