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

const T = {
  bg: "#0B0E14",
  element: "#151B26",
  selected: "#1F2735",
  text: "#F2F5F9",
  text2: "#97A3B6",
  accent: "#7CD4FF",
  accentInk: "#06121C",
};

type Chip = { label: string; on?: boolean; all?: boolean };

function ChipRow({ chips }: { chips: Chip[] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {chips.map((c) => (
        <div
          key={c.label}
          style={{
            padding: "5px 10px",
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 600,
            background: c.on ? T.accent : T.element,
            color: c.on ? T.accentInk : T.text2,
            outline: c.all && !c.on ? `1px solid ${T.selected}` : undefined,
          }}
        >
          {c.label}
        </div>
      ))}
    </div>
  );
}

function Phone({
  title,
  subtitle,
  chips,
  summary,
  cta,
}: {
  title: string;
  subtitle: string;
  chips: Chip[];
  summary: string;
  cta: string;
}) {
  return (
    <div
      style={{
        width: 240,
        borderRadius: 16,
        overflow: "hidden",
        background: T.bg,
        border: `1px solid ${T.element}`,
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        flexShrink: 0,
      }}
    >
      <div style={{ padding: "12px 14px 8px", display: "flex", justifyContent: "space-between" }}>
        <div style={{ color: T.text, fontWeight: 700, fontSize: 16 }}>Filters</div>
        <div style={{ color: T.accent, fontSize: 12, fontWeight: 600 }}>Reset</div>
      </div>
      <div style={{ padding: "0 14px 10px" }}>
        <div style={{ color: T.text2, fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", marginBottom: 4 }}>
          WHEN
        </div>
        <ChipRow
          chips={[
            { label: "Today" },
            { label: "Weekend", on: true },
            { label: "Week" },
            { label: "All" },
          ]}
        />
      </div>
      <div style={{ padding: "0 14px 10px" }}>
        <div style={{ color: T.text2, fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", marginBottom: 2 }}>
          {title}
        </div>
        <div style={{ color: T.text2, fontSize: 10, marginBottom: 6 }}>{subtitle}</div>
        <ChipRow chips={chips} />
        <div style={{ color: T.text2, fontSize: 10, marginTop: 8 }}>{summary}</div>
      </div>
      <div style={{ padding: "8px 14px 14px" }}>
        <div
          style={{
            background: T.accent,
            color: T.accentInk,
            textAlign: "center",
            borderRadius: 12,
            padding: "10px 8px",
            fontWeight: 700,
            fontSize: 13,
          }}
        >
          {cta}
        </div>
      </div>
    </div>
  );
}

type Dir = {
  id: string;
  name: string;
  verdict: "ship" | "ok" | "skip";
  why: string[];
  phone: ReactNode;
};

const DIRS: Dir[] = [
  {
    id: "or-toggle",
    name: "A — Multi OR toggles (recommended)",
    verdict: "ship",
    why: [
      "Tap chips to add/remove. Empty selection = All types.",
      "OR logic: Music + Nightlife shows either.",
      "Soft cap at 3 selected — 4th tap replaces oldest or nudges “Keep it simple”.",
      "Summary chip outside sheet: “Music · Nightlife” not “Category”.",
      "Matches how people plan a night; When stays single.",
    ],
    phone: (
      <Phone
        title="WHAT"
        subtitle="Pick one or more · match any"
        chips={[
          { label: "All" },
          { label: "Music", on: true },
          { label: "Nightlife", on: true },
          { label: "Market" },
          { label: "Pop-up" },
          { label: "Art" },
          { label: "Food" },
        ]}
        summary="2 types · weekend"
        cta="Show 186 events"
      />
    ),
  },
  {
    id: "all-clears",
    name: "B — Same as A + explicit All chip",
    verdict: "ok",
    why: [
      "All is selected when nothing else is — tapping All clears the set.",
      "Slightly clearer for first-time users; more chrome.",
      "Same OR semantics as A.",
    ],
    phone: (
      <Phone
        title="WHAT"
        subtitle="All = any type"
        chips={[
          { label: "All", on: true, all: true },
          { label: "Music" },
          { label: "Nightlife" },
          { label: "Market" },
          { label: "Pop-up" },
        ]}
        summary="Any type · weekend"
        cta="Show 842 events"
      />
    ),
  },
  {
    id: "and",
    name: "C — Multi AND",
    verdict: "skip",
    why: [
      "Event has one category — AND of two types is almost always empty.",
      "Wrong model for this taxonomy.",
    ],
    phone: (
      <Phone
        title="WHAT"
        subtitle="Must match all (broken here)"
        chips={[
          { label: "Music", on: true },
          { label: "Nightlife", on: true },
        ]}
        summary="0 events — nothing is both"
        cta="No matches — adjust filters"
      />
    ),
  },
  {
    id: "current",
    name: "D — Current single radio",
    verdict: "skip",
    why: [
      "Simple, but blocks Music + Nightlife nights.",
      "Users bounce All ↔ one type.",
    ],
    phone: (
      <Phone
        title="WHAT"
        subtitle="One type only"
        chips={[
          { label: "All" },
          { label: "Music", on: true },
          { label: "Nightlife" },
          { label: "Market" },
        ]}
        summary="Music · weekend"
        cta="Show 94 events"
      />
    ),
  },
];

export default function WhatFilterMulti() {
  const [focus, setFocus] = useCanvasState<string>("focus", "or-toggle");
  const active = DIRS.find((d) => d.id === focus) ?? DIRS[0]!;

  return (
    <Stack gap={20}>
      <Stack gap={6}>
        <H1>What filter — multi-select</H1>
        <Text tone="secondary">
          Best UX for sthlmevents filter sheet: hard category filter that allows
          several types without fighting Vibes (soft preference).
        </Text>
      </Stack>

      <Callout tone="success" title="Ship: Multi OR toggles">
        What = set of categories, empty = all. Tap to toggle. Cap 3. Live count
        on CTA. Summary chip lists selected types. When stays single-select.
      </Callout>

      <Row gap={8}>
        {DIRS.map((d) => (
          <Pill key={d.id} active={focus === d.id} onClick={() => setFocus(d.id)}>
            {d.name.split("—")[0]?.trim() ?? d.name}
          </Pill>
        ))}
      </Row>

      <Card>
        <CardHeader
          trailing={
            <Pill tone={active.verdict === "ship" ? "success" : active.verdict === "ok" ? "info" : "neutral"}>
              {active.verdict}
            </Pill>
          }
        >
          {active.name}
        </CardHeader>
        <CardBody>
          <Row gap={16} align="start">
            {active.phone}
            <Stack gap={6}>
              {active.why.map((w) => (
                <Text key={w} size="small" tone="secondary">
                  — {w}
                </Text>
              ))}
            </Stack>
          </Row>
        </CardBody>
      </Card>

      <Divider />

      <H2>All options</H2>
      <Grid columns={2} gap={14}>
        {DIRS.map((d) => (
          <Card key={d.id}>
            <CardHeader>{d.name}</CardHeader>
            <CardBody>
              <Stack gap={10}>
                {d.phone}
                <Text size="small" tone="secondary">
                  {d.why[0]}
                </Text>
              </Stack>
            </CardBody>
          </Card>
        ))}
      </Grid>

      <H2>Interaction contract</H2>
      <Table
        headers={["Action", "Result"]}
        rows={[
          ["Tap unselected type", "Add to set (if < 3)"],
          ["Tap selected type", "Remove from set"],
          ["Set becomes empty", "Treat as All types"],
          ["Tap All (optional chip)", "Clear set"],
          ["Reset", "Clear What + When + Nearby"],
          ["Match logic", "event.category ∈ selected (OR)"],
          ["Vibes", "Unchanged — soft boost only, not this hard filter"],
        ]}
      />

      <Callout tone="info" title="Don’t merge with Vibes">
        Vibes = long-lived taste (soft). What = this session’s hard cut. Merging
        them makes “I like art” permanently hide music on the map.
      </Callout>
    </Stack>
  );
}
