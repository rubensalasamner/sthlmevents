import type { ReactNode } from "react";
import {
  Callout,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Grid,
  H1,
  H2,
  Pill,
  Row,
  Stack,
  Table,
  Text,
  useCanvasState,
} from "cursor/canvas";

/* ------------------------------------------------------------------ */
/* Current shipped behaviour (from code, not theory)                   */
/* ------------------------------------------------------------------ */

const CURRENT = {
  shape: "Frost pill + triangle tip (bitmap PNG)",
  fill: "Category pastel (music #7CD4FF …) or accent when fav/selected",
  label: "Default: time / Nu. Zoom ≥13 or ≤20 events: title + time (2 lines)",
  size: "sm/md/lg scales 1.55 / 1.9 / 2.25",
  density: "Grid-cluster below zoom 13; expand to nearest 40 pins",
  files: "map-bubble-png · map-marker · map-density · use-pin-icons",
};

/* ------------------------------------------------------------------ */
/* Marker directions                                                   */
/* ------------------------------------------------------------------ */

type MarkerDir = {
  id: string;
  name: string;
  vibe: string;
  refs: string;
  zoomOut: string;
  zoomIn: string;
  selected: string;
  why: string[];
  risk: string;
  cost: "low" | "med" | "high";
  verdict: "keep" | "try" | "pair" | "skip";
};

const DIRS: MarkerDir[] = [
  {
    id: "current",
    name: "Frost pills (nu)",
    vibe: "Varje event = etikett på kartan",
    refs: "Egen v1 · sticky-note density",
    zoomOut: "Count-bubbles (samma pill-form)",
    zoomIn: "Tid-pills → titel+tid när zoom ≥13",
    selected: "Accent-fylld pill",
    why: [
      "Text på markören sparar ett tap — bra när det finns få events.",
      "Kategori-pastel scannar snabbt om du redan känner paletten.",
      "Problemet: ~40 pills täcker basemapen; bitmap-font + tip = stor silhuett.",
    ],
    risk: "City-zoom känns som konfetti av lappar, inte karta.",
    cost: "low",
    verdict: "keep",
  },
  {
    id: "dots",
    name: "Tysta punkter",
    vibe: "Kartan först · text i listan",
    refs: "Apple Maps POI · Airbnb · Google cluster demos",
    zoomOut: "Solid count-cirkel (accent), storlek ∝ log(count)",
    zoomIn: "8–10px kategori-dot, ingen text",
    selected: "Dot + ring + kort i sheet synkas",
    why: [
      "Best practice: aggregara när det är tätt; expandera vid zoom (Apple HIG, Google MarkerClusterer).",
      "Touch-target kan vara osynlig hit-area 44px medan ritytan är liten.",
      "Ni har redan synced list + pin — detta utnyttjar den kontrakten.",
    ],
    risk: "Kategori utan färgblind-säker form (lägg 1-bokstavs glyph eller mönster).",
    cost: "low",
    verdict: "try",
  },
  {
    id: "stem",
    name: "Stjälk-nål",
    vibe: "Klassisk pin · refined",
    refs: "Google pin DNA · OpenTable",
    zoomOut: "Cluster-cirklar",
    zoomIn: "Teardrop i kategori-färg, vit punkt i botten",
    selected: "Större nål + titel i sheet (inte på kartan)",
    why: [
      "Vertikal form pekar exakt utan att täcka platsen lika brett som en pill.",
      "Igenkänning: 'här är något' utan att kräva att läsa 19:00 i 40 ställen.",
      "Fungerar på mörk Blå Timmen-basemap med frost-kant.",
    ],
    risk: "Ser generiskt ut om ni inte ger den er accent/mark.",
    cost: "med",
    verdict: "pair",
  },
  {
    id: "glyph",
    name: "Glyph-chip",
    vibe: "Kategori som bokstav · kompakt",
    refs: "Transit maps · MixMapp category marks",
    zoomOut: "Count-cirkel",
    zoomIn: "18–22px rounded square: M / A / F / N …",
    selected: "Chip skalas upp + sheet",
    why: [
      "Behåljer kategoriscan utan pastell-blob-yta.",
      "Mindre footprint än frost-pill men mer info än en ren dot.",
      "Färgblind: bokstav + färg = dubbel kodning.",
    ],
    risk: "12 kategorier → legend behövs första gången; 'other' blir brus.",
    cost: "med",
    verdict: "try",
  },
  {
    id: "heat",
    name: "Densitetsslöja",
    vibe: "Var är det liv ikväll?",
    refs: "Adobe CAI clusters · city heat overlays",
    zoomOut: "Mjuk heat / hex-grid efter antal (eller kategori-mix)",
    zoomIn: "Växlar till dots under zoom 13",
    selected: "N/A på heat — tap öppnar area-lista",
    why: [
      "5k events: användaren frågar först 'var är det tätt?', inte 'vad heter event 37'.",
      "Cluster-celler ni redan har (clusterCellDeg) kan mata en heat istället för count-pills.",
      "Blå Timmen: cool blue density + amber hotspots för 'Nu'/favoriter.",
    ],
    risk: "Överdrivet 'analytics'; måste kännas kväll i stan, inte dashboard.",
    cost: "high",
    verdict: "pair",
  },
  {
    id: "temporal",
    name: "Tidsring",
    vibe: "När > var först",
    refs: "Festival map research 2025 · temporal symbology",
    zoomOut: "Clusters",
    zoomIn: "Dot: outline = senare · filled = ikväll · pulse-ring = Nu",
    selected: "Ring + tid i sheet",
    why: [
      "Studier på festival-/eventkartor: folk vill inte hoppa mellan karta och schema.",
      "Ni har redan 'Nu' i bubble-copy — lyft det till form istället för text.",
      "Matchar helg/vecko-default: kartan svarar på 'vad händer snart'.",
    ],
    risk: "Kategori försvinner om ni inte behåller färg undertill.",
    cost: "med",
    verdict: "try",
  },
  {
    id: "thumb",
    name: "Mini-affisch",
    vibe: "Fever/DICE på kartan",
    refs: "Fever · DICE poster culture",
    zoomOut: "Clusters only — aldrig thumbs city-wide",
    zoomIn: "28px circular image thumb + kategori-ring",
    selected: "Thumb 40px + titel under i sheet",
    why: [
      "Visuellt starkt för App Store / magazine-känsla.",
      "Kräver tillförlitliga images (ni har fallbacks) och aggressiv cache.",
    ],
    risk: "Tungt (PNG per pin), rörigt vid cap 40, failar på events utan bild.",
    cost: "high",
    verdict: "skip",
  },
];

/* ------------------------------------------------------------------ */
/* Fake map phone                                                      */
/* ------------------------------------------------------------------ */

const MAP_BG = "#1A2330";
const WATER = "#152030";
const ROAD = "#2A3544";

type Mark =
  | { kind: "pill"; x: number; y: number; label: string; color: string; wide?: boolean }
  | { kind: "dot"; x: number; y: number; color: string; ring?: boolean; pulse?: boolean }
  | { kind: "stem"; x: number; y: number; color: string }
  | { kind: "glyph"; x: number; y: number; letter: string; color: string }
  | { kind: "heat"; x: number; y: number; r: number; a: number }
  | { kind: "cluster"; x: number; y: number; n: number }
  | { kind: "thumb"; x: number; y: number; color: string };

function MapChrome({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <div
      style={{
        width: 220,
        borderRadius: 16,
        overflow: "hidden",
        background: MAP_BG,
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        flexShrink: 0,
        border: "1px solid #2A3544",
      }}
    >
      <div style={{ position: "relative", height: 280, background: MAP_BG }}>
        {/* fake water / blocks */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 40,
            height: 36,
            background: WATER,
            opacity: 0.9,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 28,
            top: 90,
            width: 70,
            height: 50,
            background: ROAD,
            borderRadius: 4,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 24,
            top: 130,
            width: 90,
            height: 70,
            background: ROAD,
            borderRadius: 4,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 16,
            bottom: 70,
            width: 100,
            height: 40,
            background: ROAD,
            borderRadius: 4,
          }}
        />
        {children}
        {/* sheet peek */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 52,
            background: "#0B0E14",
            borderTop: "1px solid #2A3544",
            padding: "8px 12px",
          }}
        >
          <div style={{ color: "#F2F5F9", fontSize: 11, fontWeight: 600 }}>3 events nearby</div>
          <div style={{ color: "#7A8794", fontSize: 10 }}>Rooftop Jazz · Fotografiska</div>
        </div>
      </div>
      <div style={{ padding: "8px 10px", background: "#0B0E14" }}>
        <Text size="small" tone="secondary">
          {caption}
        </Text>
      </div>
    </div>
  );
}

function Marks({ marks }: { marks: Mark[] }) {
  return (
    <>
      {marks.map((m, i) => {
        if (m.kind === "pill") {
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: m.x,
                top: m.y,
                transform: "translate(-50%, -100%)",
                background: m.color,
                color: "#06121C",
                fontSize: m.wide ? 8 : 9,
                fontWeight: 700,
                padding: m.wide ? "4px 7px" : "3px 6px",
                borderRadius: 999,
                whiteSpace: "nowrap",
                lineHeight: 1.15,
                textAlign: "center",
              }}
            >
              {m.label}
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: -5,
                  width: 0,
                  height: 0,
                  marginLeft: -4,
                  borderLeft: "4px solid transparent",
                  borderRight: "4px solid transparent",
                  borderTop: `5px solid ${m.color}`,
                }}
              />
            </div>
          );
        }
        if (m.kind === "dot") {
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: m.x,
                top: m.y,
                width: m.pulse ? 14 : 10,
                height: m.pulse ? 14 : 10,
                marginLeft: m.pulse ? -7 : -5,
                marginTop: m.pulse ? -7 : -5,
                borderRadius: 999,
                background: m.color,
                outline: m.ring ? "2px solid #F2F5F9" : m.pulse ? "3px solid rgba(245,166,35,0.55)" : undefined,
                outlineOffset: m.pulse ? 2 : 0,
              }}
            />
          );
        }
        if (m.kind === "stem") {
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: m.x,
                top: m.y,
                transform: "translate(-50%, -100%)",
                width: 16,
                height: 22,
              }}
            >
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 999,
                  background: m.color,
                  border: "2px solid #F2F5F9",
                }}
              />
              <div
                style={{
                  width: 0,
                  height: 0,
                  margin: "-2px auto 0",
                  borderLeft: "5px solid transparent",
                  borderRight: "5px solid transparent",
                  borderTop: `8px solid ${m.color}`,
                }}
              />
            </div>
          );
        }
        if (m.kind === "glyph") {
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: m.x,
                top: m.y,
                width: 20,
                height: 20,
                marginLeft: -10,
                marginTop: -10,
                borderRadius: 6,
                background: m.color,
                color: "#06121C",
                fontSize: 11,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {m.letter}
            </div>
          );
        }
        if (m.kind === "heat") {
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: m.x,
                top: m.y,
                width: m.r * 2,
                height: m.r * 2,
                marginLeft: -m.r,
                marginTop: -m.r,
                borderRadius: 999,
                background: `rgba(124, 212, 255, ${m.a})`,
              }}
            />
          );
        }
        if (m.kind === "cluster") {
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: m.x,
                top: m.y,
                width: 28,
                height: 28,
                marginLeft: -14,
                marginTop: -14,
                borderRadius: 999,
                background: "#C9A227",
                color: "#0B0E14",
                fontSize: 11,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {m.n}
            </div>
          );
        }
        // thumb
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: m.x,
              top: m.y,
              width: 28,
              height: 28,
              marginLeft: -14,
              marginTop: -14,
              borderRadius: 999,
              background: "#3A4555",
              border: `2px solid ${m.color}`,
              overflow: "hidden",
            }}
          >
            <div style={{ width: "100%", height: "55%", background: m.color, opacity: 0.7 }} />
          </div>
        );
      })}
    </>
  );
}

const SCENES: Record<string, { caption: string; marks: Mark[] }> = {
  current: {
    caption: "City zoom — text pills fight the map",
    marks: [
      { kind: "pill", x: 50, y: 100, label: "19:00", color: "#7CD4FF" },
      { kind: "pill", x: 95, y: 88, label: "19:30", color: "#C9B8FF" },
      { kind: "pill", x: 130, y: 110, label: "Nu", color: "#B197FC" },
      { kind: "pill", x: 70, y: 150, label: "Rooftop Jazz…", color: "#7CD4FF", wide: true },
      { kind: "pill", x: 155, y: 145, label: "20:00", color: "#FFC46B" },
      { kind: "pill", x: 110, y: 175, label: "18:00", color: "#FFD886" },
      { kind: "pill", x: 175, y: 95, label: "21:00", color: "#FFA8C5" },
      { kind: "cluster", x: 40, y: 200, n: 12 },
    ],
  },
  dots: {
    caption: "Same density — map readable, sheet carries titles",
    marks: [
      { kind: "cluster", x: 48, y: 95, n: 12 },
      { kind: "cluster", x: 160, y: 120, n: 7 },
      { kind: "dot", x: 90, y: 140, color: "#7CD4FF" },
      { kind: "dot", x: 118, y: 155, color: "#C9B8FF", ring: true },
      { kind: "dot", x: 140, y: 175, color: "#B197FC", pulse: true },
      { kind: "dot", x: 70, y: 180, color: "#FFC46B" },
      { kind: "dot", x: 100, y: 110, color: "#FFD886" },
    ],
  },
  stem: {
    caption: "Teardrops point; less horizontal clutter",
    marks: [
      { kind: "cluster", x: 45, y: 90, n: 12 },
      { kind: "stem", x: 95, y: 150, color: "#7CD4FF" },
      { kind: "stem", x: 125, y: 130, color: "#C9B8FF" },
      { kind: "stem", x: 155, y: 170, color: "#B197FC" },
      { kind: "stem", x: 75, y: 185, color: "#FFC46B" },
      { kind: "stem", x: 170, y: 110, color: "#FFA8C5" },
    ],
  },
  glyph: {
    caption: "Category letter chips — scan without reading times",
    marks: [
      { kind: "cluster", x: 42, y: 88, n: 12 },
      { kind: "glyph", x: 88, y: 140, letter: "M", color: "#7CD4FF" },
      { kind: "glyph", x: 118, y: 125, letter: "A", color: "#C9B8FF" },
      { kind: "glyph", x: 148, y: 165, letter: "N", color: "#B197FC" },
      { kind: "glyph", x: 72, y: 175, letter: "F", color: "#FFC46B" },
      { kind: "glyph", x: 165, y: 105, letter: "T", color: "#FFA8C5" },
    ],
  },
  heat: {
    caption: "Zoomed out: where is the night alive?",
    marks: [
      { kind: "heat", x: 70, y: 120, r: 48, a: 0.35 },
      { kind: "heat", x: 150, y: 150, r: 38, a: 0.28 },
      { kind: "heat", x: 110, y: 100, r: 22, a: 0.45 },
      { kind: "dot", x: 110, y: 100, color: "#C9A227", pulse: true },
    ],
  },
  temporal: {
    caption: "Form encodes when — color still encodes category",
    marks: [
      { kind: "dot", x: 80, y: 130, color: "#7CD4FF" },
      { kind: "dot", x: 110, y: 145, color: "#C9B8FF", ring: true },
      { kind: "dot", x: 140, y: 160, color: "#B197FC", pulse: true },
      { kind: "dot", x: 95, y: 175, color: "#FFC46B" },
      { kind: "dot", x: 160, y: 115, color: "#A9B4C4" },
      { kind: "cluster", x: 50, y: 95, n: 9 },
    ],
  },
  thumb: {
    caption: "Poster thumbs — heavy; OK only at street zoom",
    marks: [
      { kind: "cluster", x: 45, y: 90, n: 18 },
      { kind: "thumb", x: 100, y: 140, color: "#7CD4FF" },
      { kind: "thumb", x: 135, y: 155, color: "#C9B8FF" },
      { kind: "thumb", x: 85, y: 175, color: "#FFC46B" },
    ],
  },
};

function VerdictPill({ v }: { v: MarkerDir["verdict"] }) {
  const label =
    v === "try" ? "Try next" : v === "pair" ? "Pair later" : v === "skip" ? "Skip" : "Current";
  const tone = v === "try" ? "success" : v === "skip" ? "deleted" : v === "pair" ? "warning" : "neutral";
  return <Pill active={v === "try"} tone={tone}>{label}</Pill>;
}

function DirCard({ d }: { d: MarkerDir }) {
  const scene = SCENES[d.id];
  return (
    <Card>
      <CardHeader trailing={<VerdictPill v={d.verdict} />}>{d.name}</CardHeader>
      <CardBody>
        <Stack gap={12}>
          <Row gap={14} align="start">
            {scene ? (
              <MapChrome caption={scene.caption}>
                <Marks marks={scene.marks} />
              </MapChrome>
            ) : null}
            <div style={{ flex: 1, minWidth: 0 }}>
              <Stack gap={6}>
                <Text size="small" tone="secondary">
                  {d.vibe}
                </Text>
                <Text size="small">
                  <b>Refs:</b> {d.refs}
                </Text>
                <Text size="small">
                  <b>Zoom out:</b> {d.zoomOut}
                </Text>
                <Text size="small">
                  <b>Zoom in:</b> {d.zoomIn}
                </Text>
                <Text size="small">
                  <b>Selected:</b> {d.selected}
                </Text>
                <Text size="small" tone="tertiary">
                  Cost {d.cost} · Risk: {d.risk}
                </Text>
              </Stack>
            </div>
          </Row>
          <Stack gap={4}>
            {d.why.map((w) => (
              <Text key={w} size="small" tone="secondary">
                — {w}
              </Text>
            ))}
          </Stack>
        </Stack>
      </CardBody>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Hybrid recipes                                                      */
/* ------------------------------------------------------------------ */

const HYBRIDS = [
  {
    name: "A — Quiet city / loud street",
    body: "Below zoom 13: amber count clusters only. At 13+: category dots (no text). Titles only in the bottom sheet + on selection. Kill frost pills entirely at city scale.",
  },
  {
    name: "B — Glyph + temporal",
    body: "Glyph chips for category; pulse ring for Nu; outline for later tonight. Sheet still owns the title. Best of scan + schedule without sticky notes.",
  },
  {
    name: "C — Heat → dots",
    body: "City: soft density veil from existing cluster cells. Neighbourhood: switch to dots. Street: optional stem or glyph. One pipeline, three render strategies.",
  },
];

export default function MapMarkerLab() {
  const [focus, setFocus] = useCanvasState<string>("focus", "dots");

  return (
    <Stack gap={24}>
      <Stack gap={8}>
        <H1>Kartmarkörer — labb</H1>
        <Text tone="secondary">
          Samma upplägg som temalabbet: en variabel (markörspråk), flera riktningar, verdict.
          Fokus: de pastellfärgade frost-pills som täcker kartan när många events syns.
        </Text>
      </Stack>

      <Callout tone="info" title="Vad som är shippat idag">
        {CURRENT.shape}. {CURRENT.fill}. {CURRENT.label}. Density: {CURRENT.density}. Kod:{" "}
        {CURRENT.files}.
      </Callout>

      <Callout tone="neutral" title="Best practice (kort)">
        Apple HIG + Google MarkerClusterer: cluster when dense, expand on zoom, keep touch
        targets large even if the drawn mark is small. Airbnb / OpenTable: map shows place;
        adjacent list/sheet shows meaning. Festival-map research (2025): encode time on the map
        so users don’t split attention. With ~5k Stockholm events, city zoom should answer
        “where is it busy?” — not render 40 readable titles.
      </Callout>

      <Divider />

      <Stack gap={8}>
        <H2>Riktningar</H2>
        <Row gap={8}>
          {DIRS.map((d) => (
            <Pill key={d.id} active={focus === d.id} onClick={() => setFocus(d.id)}>
              {d.name}
            </Pill>
          ))}
        </Row>
      </Stack>

      <Grid columns={1} gap={16}>
        {DIRS.filter((d) => d.id === focus).map((d) => (
          <DirCard key={d.id} d={d} />
        ))}
      </Grid>

      <Divider />

      <H2>Alla sida vid sida</H2>
      <Grid columns={2} gap={16}>
        {DIRS.map((d) => (
          <DirCard key={d.id} d={d} />
        ))}
      </Grid>

      <Divider />

      <H2>Jämförelse</H2>
      <Table
        headers={["Riktning", "Footprint", "Info på karta", "Kostnad", "Verdict"]}
        rows={DIRS.map((d) => [
          d.name,
          d.id === "current" || d.id === "thumb"
            ? "Stor"
            : d.id === "heat"
              ? "Area"
              : "Liten",
          d.id === "current"
            ? "Tid/titel"
            : d.id === "glyph"
              ? "Kategori"
              : d.id === "temporal"
                ? "När"
                : d.id === "heat"
                  ? "Densitet"
                  : "Position",
          d.cost,
          d.verdict,
        ])}
      />

      <Divider />

      <H2>Hybrider värda att skissa i kod</H2>
      <Grid columns={1} gap={10}>
        {HYBRIDS.map((h) => (
          <Card key={h.name}>
            <CardHeader>{h.name}</CardHeader>
            <CardBody>
              <Text size="small">{h.body}</Text>
            </CardBody>
          </Card>
        ))}
      </Grid>

      <Callout tone="warning" title="Arkitektur">
        Markör-rendering sitter idag i map-bubble-png + use-pin-icons (PNG-byggare + cache +
        kategori-färg). Om ni byter språk: introducera en MarkerStyle strategy (dots | glyph |
        stem | heat) bakom samma MapPin-pipeline — annars blir map-bubble-png en god-class för
        tre visuella system.
      </Callout>

      <Text size="small" tone="tertiary">
        Källor: Apple HIG Maps (clustering), Google Maps marker clustering, MixMapp map↔list
        sync, festival temporal-map study 2025, befintlig kod i map-density / map-marker /
        map-bubble-png.
      </Text>
    </Stack>
  );
}
