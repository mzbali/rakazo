import type { MessageBlock, ThreadMessage } from "@rakazo/contracts";
import type { GroupAvatarMember } from "@rakazo/ui-web";

// Answer visuals (```ui fences) over fake replies, streamed and finished, for the gallery.

export type VisualScenario = {
  id: string;
  label: string;
  messages: ThreadMessage[];
  running?: boolean;
  bots?: GroupAvatarMember[];
};

const NCE_FENCE = `<Visual summary="NCE turns density estimation into real-vs-noise classification.">
  <Formula tex="p(x) = \\frac{\\phi(x;\\theta)}{Z(\\theta)}" />
  <Diagram direction="horizontal" nodes={[{id: "real", label: "Real samples"}, {id: "noise", label: "Noise samples"}, {id: "clf", label: "Binary classifier"}, {id: "out", label: "Learn θ and estimate Z"}]} edges={[{from: "real", to: "clf"}, {from: "noise", to: "clf"}, {from: "clf", to: "out"}]} />
  <Callout tone="info" lead="Why it works">
    The classifier only has to tell data from noise, so Z(θ) becomes one more parameter to learn. See [the NCE paper](https://example.test/nce) for the proof.
  </Callout>
  <Steps steps={[{title: "Sample noise", detail: "Draw from a simple distribution."}, {title: "Train the classifier", detail: "Logistic loss on real vs noise."}, {title: "Read off the density"}]} />
  <Metrics metrics={[{value: "0.92", label: "Accuracy", delta: "+0.04", better: "up"}, {value: "12 ms", label: "Step time"}, {value: 3, label: "Noise ratio"}]} />
</Visual>`;

// The rest of the catalog: charts, a table, pros and cons, a status, a copy button and tabs.
const CATALOG_FENCE = `<Visual summary="Latency fell after the cache shipped, and the plan costs less than the old one.">
  <Metrics metrics={[{value: "42 ms", label: "p95 latency", delta: "-18%", better: "down"}, {value: "99.9%", label: "Uptime"}]} />
  <Tabs>
    <Tab label="Trend">
      <LineChart points={[{label: "Mon", value: 80}, {label: "Tue", value: 74}, {label: "Wed", value: 61}, {label: "Thu", value: 48}, {label: "Fri", value: 42}]} lines={[{label: "Target", values: [50, 50, 50, 50, 50]}]} labels={["p95"]} unit="ms" />
    </Tab>
    <Tab label="By region">
      <Bars bars={[{label: "Europe", value: 38, display: "38 ms"}, {label: "North America", value: 44, display: "44 ms"}, {label: "Asia", value: 71, display: "71 ms"}]} />
    </Tab>
    <Tab label="Share">
      <Pie parts={[{label: "Cached", value: 72}, {label: "Origin", value: 21}, {label: "Errors", value: 7}]} total="100%" label="Requests" />
    </Tab>
  </Tabs>
  <Table columns={["Plan", "Seats", "Price"]} rows={[["Starter", 3, "$9"], ["Team", 25, {text: "$49", tone: "success"}], ["Scale", 250, {text: "$399", tone: "warning"}]]} emphasis={0} />
  <ProsCons pros={["Cheaper at every size", "No cold starts"]} cons={["Smaller edge network"]} />
  <Status tone="success">Rolled out</Status>
  <CopyButton label="Copy command" text="curl -fsS https://example.test/health | jq .status" />
  <Diagram direction="horizontal" nodes={[{id: "app", label: "App", icon: "globe"}, {id: "cache", label: "Cache", icon: "zap"}, {id: "db", label: "Database", icon: "database"}]} edges={[{from: "app", to: "cache"}, {from: "cache", to: "db", label: "miss", dashed: true}]} />
</Visual>`;

const INTRO = "Noise-contrastive estimation, in one picture:\n\n";
const OUTRO = "\n\nThat is the whole trick.";
const fenced = (body: string, closed = true) =>
  `${INTRO}\`\`\`ui\n${body}${closed ? "\n```" : ""}${closed ? OUTRO : ""}`;

let seq = 900;
function row(role: ThreadMessage["role"], blocks: MessageBlock[]): ThreadMessage {
  seq += 1;
  return {
    id: `visual-message-${seq}`,
    threadId: "thread-1",
    seq,
    role,
    blocks,
    ...(role === "bot" ? { botId: "bot-1" } : {}),
    createdAt: new Date(Date.UTC(2026, 10, 18, 9, seq % 60)).toISOString(),
  };
}
const ask = row("user", [{ kind: "text", text: "Explain NCE with a diagram." }]);
const answer = (text: string) => row("bot", [{ kind: "text", text }]);
const streamed = (text: string) => row("bot", [{ kind: "progress", text }]);

/** Cut points inside the fence: mid first tag, between children, mid diagram, mid callout. */
const cut = (needle: string, extra = 0) => NCE_FENCE.indexOf(needle) + extra;
const CUTS: [string, number][] = [
  ["cut-header", cut("<Formula", 4)],
  ["cut-formula", cut("<Diagram") - 1],
  ["cut-diagram", cut("edges=", 20)],
  ["cut-callout", cut("The classifier", 30)],
  ["cut-steps", cut("<Steps", 40)],
];

const big = `<Visual summary="Too big">${'<Callout lead="x">filler text</Callout>'.repeat(1100)}</Visual>`;

// A stored raster fixture for the gallery artifact reader.
export const VISUAL_PHOTO = {
  id: "blender-photo",
  contentBase64:
    "UklGRpIBAABXRUJQVlA4IIYBAACQDwCdASqgAHgAPm02lkekIyIhKHtoaIANiWlu3V9rSaRLmQLVoNwQEliaw28We05t6+JG1iWm8OILmrulYKfLKM9RkiykinWJeAFItPzu88mP3oSVs+Z/RhZ9gkzPj0jJ8eoGIGl3bwCThJdjjlTiYx9oNsrZaNHN/nFJfNaCSxNYcPAAAP73bFOwGIYAIBVFn+AHIhpFQ2iVGat1ev9qAC21+mrYCHklqnXkB9n9xiU0oDsF17loz4PgE31XeH1MLPHPFZsMS+wTHE+QiVSokp6X/tU9KgPNfGBruQ4fpDSV8VqjnEhKdbVB5nE9Lvm6OXrgSr5TBzYEmkOveKhAdQuYY1ANdOjuFEob4E4/w99I4m60NN3+J51f+UnknVgZiIToca2tVj8/LCFJGDE5ud3ad/O81r6Xb5Mykz4dSje00dCFF+i1ubF3GJHPcucBA/CixlX0dlzPDQKRbYK9+4xrV7nt7C9UGKAcN9qvSx3oqCCbjrMXkj4+Lb2Y1ijJvEAAAAA=",
};

export const VISUAL_PHOTO_PLUS = {
  id: "blender-plus-photo",
  contentBase64:
    "UklGRvQBAABXRUJQVlA4IOgBAAAwEACdASqgAHgAPm02lUekI6IhKTyIIIANiWlu3V96qc+gZQPA2qEfpo9jIT8dlRxDFFJNQp/BsDHc9kEu3VqMAG/NlUCfUbEZKbtSEC9mGI0n0p7nQUJAJ7in+PdThPFyGgM9DQgrczvx0NjU8RsF31kvU64Q348HCa1H0RoAe9r+U/jVWpn/lTgA/vdHWx3MkACJ/3+v8a+TV9my4lwRhok1BKVEbXpl6ltwL8SJ11fXGxMFCi5KfQhN9vnJ1qyRJ2/q5rRALYp216Rag7WTCOxK4vKnZkB4vXvAVMNXLihhqAr3CcD9Zcr5rthio6UZDqjXdXvGz/aSn2ebkVN3Uw7sbdSgaunxW8RL4VxpsoQYsVAwjqz6+xn7K43Gl/3m3szMXXHSr4jzSGATEXmpl14t5rregKQodMwPHiGdRh92e2miuC0uAkkABZqzqYfzt+ZOoHtAJyFXZ1WfHE2os8FtolQRw1Jz69YjJrp97led2J6/XloYO4oFcCAb0rK8l0tRLrr8CdxsCvWmBc5kUIMuXhvraKfUyq7pGrLB5SCONetw863wB1BfW/IbG07f6eWKpsZd2vgLdLEl6AhnNSwl6/g9eoLyo8qLj8BIc1bz+Yg9E341OWJXsZF45RPpaPFAAAAAAA==",
};

export const VISUAL_SCENARIOS: VisualScenario[] = [
  {
    id: "visual-weather",
    label: "Weather summary card",
    messages: [
      row("user", [
        {
          kind: "text",
          text: "What is the weather at Porto Vale Airport tomorrow morning, and will it affect my flight?",
        },
      ]),
      row("bot", [
        {
          kind: "text",
          text: "## Porto Vale weather, Tuesday 4 May",
        },
        {
          kind: "visual",
          title: "Porto Vale weather",
          text: "11-12°C, rain occasionally heavy, gusts 25-28 mph, no weather warnings.",
          code: `exports.default = () => React.createElement(Fragment, null,
          React.createElement(SummaryCard, {
            subtitle: "Porto Vale Airport · Departure morning",
            hero: { icon: "cloud-rain", value: "11-12°C", detail: "Rain, occasionally heavy" },
            metrics: [
              { label: "Wind speed", value: "11-13 mph" },
              { label: "Wind gusts", value: "25-28 mph" },
              { label: "Chance of rain", value: "70-90%" },
              { label: "Weather warnings", value: "None currently", tone: "success" }
            ],
            strip: [
              { label: "7 am", icon: "cloud-rain", value: "13°" },
              { label: "8 am", icon: "cloud-rain", value: "12°" },
              { label: "9 am", icon: "cloud-rain", value: "12°" },
              { label: "10 am", icon: "cloud-rain", value: "12°" },
              { label: "11 am", icon: "cloud-rain", value: "11°" },
              { label: "12 pm", icon: "cloud-rain", value: "10°" }
            ],
            source: "Source: Weather Office, checked 3 May at 9:30 pm.",
            sources: [{ name: "Weather Office", href: "https://weather.example/porto-vale" }, "Forecast Wire"]
          })
        );`,
        },
        {
          kind: "text",
          text: "## Will it affect your flight?",
        },
        {
          kind: "visual",
          title: "Flight risk",
          text: "Heavy rain is low-moderate risk; strong winds, reduced visibility and snow are low or very low.",
          code: `exports.default = () => React.createElement(Table, {
            columns: ["Weather factor", "Risk assessment"],
            rows: [
              ["Heavy rain", { text: "Low-moderate", tone: "warning" }],
              ["Strong winds", { text: "Low", tone: "success" }],
              ["Reduced visibility", { text: "Low", tone: "success" }],
              ["Snow or ice", { text: "Very low", tone: "success" }]
            ]
          });`,
        },
      ]),
    ],
  },
  {
    id: "visual-photos",
    label: "Product photos",
    messages: [
      row("user", [{ kind: "text", text: "Compare the two countertop blenders." }]),
      row("bot", [
        {
          kind: "visual",
          title: "Countertop blenders",
          text: "The Blend Mini costs £49 and the Blend Plus costs £69.",
          code: `exports.default = () => React.createElement(Section, {heading: "Countertop blenders"},
          React.createElement(Grid, {columns: 2},
            React.createElement(Image, {src: "rakazo-image:${VISUAL_PHOTO.id}", alt: "Blend Mini blender", caption: "Blend Mini"}),
            React.createElement(Image, {src: "rakazo-image:${VISUAL_PHOTO_PLUS.id}", alt: "Blend Plus blender", caption: "Blend Plus"})),
          React.createElement(Grid, {columns: 1},
            React.createElement(Section, null,
              React.createElement(Table, {
                columns: ["Feature", "Blend Mini", "Blend Plus", "Typical use"],
                rows: [["Price", "£49", "£69", "Daily"], ["Jar material", "Polycarbonate", "Borosilicate", "Smoothies"]]
              })))
        );`,
          images: [
            { id: VISUAL_PHOTO.id, alt: "Blend Mini blender", size: 410 },
            { id: VISUAL_PHOTO_PLUS.id, alt: "Blend Plus blender", size: 508 },
          ],
        },
      ]),
    ],
  },
  {
    id: "visual-news",
    label: "News answer",
    messages: [
      row("user", [{ kind: "text", text: "How are the protests in Freedonia and Elbonia going?" }]),
      row("bot", [
        {
          kind: "text",
          text: "**As of Wednesday, 25 November 2026:** both are calmer, but not over.",
        },
        {
          kind: "visual",
          title: "Protests this week",
          text: "Freedonia held a large march and Elbonia's strike ended. A rally is planned for 4 December.",
          code: `exports.default = () => React.createElement(Fragment, null,
          React.createElement(Section, {heading: "Protests this week"},
            React.createElement(NewsRows, {items: [
              {label: "Freedonia", title: "Marches continue", summary: "Tens of thousands marched over wages. Transport and schools were affected.", image: "rakazo-image:${VISUAL_PHOTO.id}", alt: "A crowd marching", sources: [{name: "Wire One", href: "https://wire.example/a"}, {name: "Daily Two"}]},
              {label: "Elbonia", title: "Strike ends, talks open", summary: "The national strike has ended and negotiations begin next week.", image: "rakazo-image:${VISUAL_PHOTO_PLUS.id}", alt: "A rally in a square", sources: [{name: "Daily Two", href: "https://daily.example/b"}]}
            ]})),
          React.createElement(Section, {heading: "What's next"},
            React.createElement(Upcoming, {items: [
              {date: "2026-12-04", title: "Freedonia rally", detail: "Unions plan a rally in the capital.", sources: [{name: "Wire One", href: "https://wire.example/c"}]}
            ]}))
        );`,
          images: [
            { id: VISUAL_PHOTO.id, alt: "A crowd marching", size: 410 },
            { id: VISUAL_PHOTO_PLUS.id, alt: "A rally in a square", size: 508 },
          ],
        },
        { kind: "text", text: "**Bottom line:** plan around transport on 4 December." },
      ]),
    ],
  },
  {
    id: "visual-camera-table",
    label: "Camera comparison",
    messages: [
      row("user", [{ kind: "text", text: "Compare the two cameras." }]),
      row("bot", [
        {
          kind: "visual",
          title: "Camera comparison",
          text: "Two compact cameras side by side.",
          code: `exports.default = () => React.createElement(Section, {heading: "Camera comparison"},
          React.createElement(Table, {
            columns: ["", "Fujifilm X100V", "Ricoh GR III"],
            rows: [["Sensor", "26.1 MP APS-C", "24.2 MP APS-C"], ["Lens (35mm equiv.)", "35mm f/2", "28mm f/2.8"], ["Viewfinder", "Hybrid optical/electronic", "None (rear screen only)"], ["Stabilisation", "None", "3-axis in-body"]]
          })
        );`,
        },
      ]),
    ],
  },
  { id: "visual-nce", label: "Visual: NCE", messages: [ask, answer(fenced(NCE_FENCE))] },
  ...CUTS.map(([id, at]) => ({
    id: `visual-${id}`,
    label: `Visual: ${id}`,
    running: true,
    messages: [ask, streamed(fenced(NCE_FENCE.slice(0, at), false))],
  })),
  {
    id: "visual-catalog",
    label: "Visual: catalog",
    messages: [ask, answer(fenced(CATALOG_FENCE))],
  },
  {
    id: "visual-catalog-tabs-cut",
    label: "Visual: cut in the second tab",
    running: true,
    messages: [
      ask,
      streamed(fenced(CATALOG_FENCE.slice(0, CATALOG_FENCE.indexOf("<Bars") + 30), false)),
    ],
  },
  {
    id: "visual-too-big",
    label: "Visual: over 32 KB",
    messages: [ask, answer(fenced(big))],
  },
  {
    id: "visual-invalid",
    label: "Visual: invalid parts",
    messages: [
      ask,
      answer(
        fenced(
          `<Visual summary="A, with a > b">\n<Callout tone="loud" lead="Bad tone" />\n<Callout lead="Fine">a < b stays text</Callout>\n<Quote>unknown</Quote>\n</Visual>`,
        ),
      ),
    ],
  },
];
