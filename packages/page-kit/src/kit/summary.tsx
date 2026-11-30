import type { CSSProperties, ReactNode } from "react";
import { Children, isValidElement } from "react";
import { isPageIcon } from "../icon-names.js";
import type { Tone } from "./data.js";
import { Glyph, Icon } from "./icon.js";
import { Inline } from "./inline.js";
import { objectItems } from "./items.js";
import type { Source } from "./news.js";
import { SourceChip } from "./news.js";

const TONES = new Set(["success", "warning", "danger", "accent", "info"]);

function toneClass(tone: unknown): string | undefined {
  if (typeof tone !== "string" || !TONES.has(tone)) return undefined;
  return `rk-tone-${tone === "info" ? "accent" : tone}`;
}

function isValidPart(value: unknown): boolean {
  if (value == null || typeof value === "boolean") return true;
  if (typeof value === "string") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(isValidPart);
  return isValidElement(value);
}

function show(value: unknown): ReactNode {
  if (value == null || typeof value === "boolean") return null;
  if (typeof value === "string") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (Array.isArray(value)) {
    return value.every(isValidPart) ? value.map(show) : null;
  }
  return isValidElement(value) ? value : null;
}

function rich(value: unknown): ReactNode {
  const shown = show(value);
  return typeof shown === "string" ? <Inline>{shown}</Inline> : shown;
}

function plain(value: unknown): Record<string, unknown> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value) || isValidElement(value)) {
    return undefined;
  }
  return value as Record<string, unknown>;
}

export type SummaryHero = {
  value?: ReactNode;
  detail?: ReactNode;
  icon?: string;
  tone?: Tone;
};

export type SummaryMetric = {
  label?: ReactNode;
  value?: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
  icon?: string;
};

export type SummarySlot = {
  label?: ReactNode;
  value?: ReactNode;
  icon?: string;
  note?: ReactNode;
  tone?: Tone;
};

/**
 * A calm, elevated glance card for weather, forecasts, travel, finance, sports, or status briefs:
 * optional context line, hero icon and headline, a clean two-column metric grid, an optional
 * hairline-divided strip of hourly or daily slots, and quiet source attribution.
 */
export function SummaryCard({
  subtitle,
  title,
  hero,
  metrics,
  strip,
  source,
  sources,
  children,
}: {
  subtitle?: ReactNode;
  title?: ReactNode;
  hero?: SummaryHero;
  metrics?: SummaryMetric[];
  strip?: SummarySlot[];
  source?: ReactNode;
  sources?: Source[];
  children?: ReactNode;
}) {
  const subtitleNode = rich(subtitle);
  const titleNode = rich(title);
  const heroRecord = plain(hero) as SummaryHero | undefined;
  const heroValue = heroRecord ? show(heroRecord.value) : null;
  const heroDetail = heroRecord ? rich(heroRecord.detail) : null;
  const heroIcon = heroRecord && isPageIcon(heroRecord.icon) ? heroRecord.icon : undefined;
  const heroTone = heroRecord ? toneClass(heroRecord.tone) : undefined;
  const hasHero = heroValue != null || heroDetail != null || heroIcon !== undefined;

  const metricItems = objectItems(metrics).filter(
    (item) => show(item.label) != null || show(item.value) != null,
  );
  const stripItems = objectItems(strip).filter(
    (item) => show(item.label) != null || show(item.value) != null || isPageIcon(item.icon),
  );
  const sourceNode = rich(source);
  const sourceList = Array.isArray(sources) ? sources : undefined;
  const bodyChildren = Children.toArray(children).filter((child) => child !== "");

  const hasAboveStrip = Boolean(subtitleNode || titleNode || hasHero || metricItems.length > 0);
  const hasAboveBody = Boolean(hasAboveStrip || stripItems.length > 0);
  const hasAny = Boolean(
    hasAboveBody || bodyChildren.length > 0 || sourceNode || (sourceList && sourceList.length > 0),
  );
  if (!hasAny) return null;

  const metricCols = metricItems.length === 1 ? 1 : metricItems.length === 3 ? 3 : 2;
  const stripScrolls = stripItems.length > 6;

  return (
    <div className="rk-summary-card">
      {subtitleNode ? <p className="rk-summary-subtitle">{subtitleNode}</p> : null}
      {titleNode ? <p className="rk-summary-title">{titleNode}</p> : null}
      {hasHero ? (
        <div className="rk-summary-hero">
          {heroIcon ? (
            <span className={`rk-summary-hero-icon${heroTone ? ` ${heroTone}` : ""}`}>
              <Icon name={heroIcon} size={36} />
            </span>
          ) : null}
          <div className="rk-summary-hero-copy">
            {heroValue != null ? (
              <div className={`rk-summary-hero-value${heroTone ? ` ${heroTone}` : ""}`}>
                {heroValue}
              </div>
            ) : null}
            {heroDetail != null ? <div className="rk-summary-hero-detail">{heroDetail}</div> : null}
          </div>
        </div>
      ) : null}
      {metricItems.length > 0 ? (
        <div
          className="rk-summary-metrics"
          data-cols={metricCols}
          style={{ "--rk-summary-cols": metricCols } as CSSProperties}
        >
          {metricItems.map((item, index) => {
            const label = show(item.label);
            const value = show(item.value);
            const detail = rich(item.detail);
            const tone = toneClass(item.tone);
            return (
              <div className="rk-summary-metric" key={index}>
                {label != null ? (
                  <div className="rk-summary-metric-label">
                    <Glyph name={item.icon} />
                    {label}
                  </div>
                ) : null}
                {value != null ? (
                  <div className={`rk-summary-metric-value${tone ? ` ${tone}` : ""}`}>{value}</div>
                ) : null}
                {detail != null ? <div className="rk-summary-metric-detail">{detail}</div> : null}
              </div>
            );
          })}
        </div>
      ) : null}
      {stripItems.length > 0 ? (
        <div
          className="rk-summary-strip"
          data-divided={hasAboveStrip || undefined}
          data-scroll={stripScrolls || undefined}
          style={
            stripScrolls ? undefined : ({ "--rk-strip-cols": stripItems.length } as CSSProperties)
          }
        >
          {stripItems.map((slot, index) => {
            const label = show(slot.label);
            const value = show(slot.value);
            const note = show(slot.note);
            const tone = toneClass(slot.tone);
            return (
              <div className="rk-summary-slot" key={index}>
                {label != null ? <span className="rk-summary-slot-label">{label}</span> : null}
                {isPageIcon(slot.icon) ? (
                  <span className={`rk-summary-slot-icon${tone ? ` ${tone}` : ""}`}>
                    <Icon name={slot.icon} size={20} />
                  </span>
                ) : null}
                {value != null ? (
                  <span className={`rk-summary-slot-value${tone ? ` ${tone}` : ""}`}>{value}</span>
                ) : null}
                {note != null ? <span className="rk-summary-slot-note">{note}</span> : null}
              </div>
            );
          })}
        </div>
      ) : null}
      {bodyChildren.length > 0 ? (
        <div className="rk-summary-body" data-divided={hasAboveBody || undefined}>
          {bodyChildren}
        </div>
      ) : null}
      {sourceNode || (sourceList && sourceList.length > 0) ? (
        <div className="rk-summary-foot">
          {sourceNode ? <p className="rk-summary-source">{sourceNode}</p> : null}
          {sourceList && sourceList.length > 0 ? <SourceChip sources={sourceList} /> : null}
        </div>
      ) : null}
    </div>
  );
}

export const SUMMARY_CSS = `
.rk-summary-card{display:flex;flex-direction:column;gap:14px;padding:18px 20px;border:1px solid var(--rk-card-border);border-radius:20px;background:var(--rk-card-bg);min-width:0}
.rk-summary-subtitle{margin:0;font-size:13px;line-height:18px;color:var(--rk-secondary);overflow-wrap:anywhere}
.rk-summary-title{margin:0;font-size:17px;line-height:22px;font-weight:600;letter-spacing:-.01em;overflow-wrap:anywhere}
.rk-summary-hero{display:flex;align-items:center;gap:14px;min-width:0}
.rk-summary-hero-icon{flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--rk-secondary)}
.rk-summary-hero-copy{display:flex;flex-direction:column;gap:2px;min-width:0}
.rk-summary-hero-value{font-size:28px;line-height:32px;font-weight:600;letter-spacing:-.025em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.rk-summary-hero-detail{font-size:15px;line-height:20px;color:var(--rk-secondary);overflow-wrap:anywhere}
.rk-summary-metrics{display:grid;grid-template-columns:repeat(var(--rk-summary-cols,2),minmax(0,1fr));gap:14px 20px;min-width:0}
.rk-summary-metric{display:flex;flex-direction:column;gap:2px;min-width:0}
.rk-summary-metric-label{font-size:13px;line-height:18px;color:var(--rk-secondary);overflow-wrap:anywhere}
.rk-summary-metric-value{font-size:17px;line-height:22px;font-weight:600;letter-spacing:-.01em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.rk-summary-metric-detail{font-size:12px;line-height:16px;color:var(--rk-secondary);overflow-wrap:anywhere}
.rk-summary-strip{display:grid;grid-template-columns:repeat(var(--rk-strip-cols,6),minmax(44px,1fr));gap:6px;min-width:0;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.rk-summary-strip::-webkit-scrollbar{display:none}
.rk-summary-strip[data-divided]{padding-top:16px;border-top:1px solid var(--rk-hairline)}
.rk-summary-strip[data-scroll]{display:flex;gap:14px}
.rk-summary-strip[data-scroll] .rk-summary-slot{flex:0 0 auto;min-width:48px}
.rk-summary-slot{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;min-width:0}
.rk-summary-slot-label{font-size:12px;line-height:16px;color:var(--rk-secondary);white-space:nowrap}
.rk-summary-slot-icon{display:inline-flex;align-items:center;justify-content:center;color:var(--rk-secondary)}
.rk-summary-slot-value{font-size:15px;line-height:20px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.rk-summary-slot-note{font-size:11px;line-height:14px;color:var(--rk-tertiary);white-space:nowrap}
.rk-summary-body{display:flex;flex-direction:column;gap:12px;min-width:0}
.rk-summary-body[data-divided]{padding-top:14px;border-top:1px solid var(--rk-hairline)}
.rk-summary-foot{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}
.rk-summary-source{margin:0;font-size:12.5px;line-height:18px;color:var(--rk-secondary);overflow-wrap:anywhere}
@media (max-width:480px){.rk-summary-metrics[data-cols="3"]{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media print{.rk-summary-card{break-inside:avoid}}
`;
