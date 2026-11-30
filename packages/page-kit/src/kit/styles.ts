import type { WebColorTokens } from "@rakazo/ui-tokens";
import {
  cssVariableName,
  pageKitPalette,
  renderTokensCss,
  webLightTokens,
} from "@rakazo/ui-tokens";
import { CALENDAR_CSS } from "./calendar.js";
import { COMPARE_CSS } from "./compare.js";
import { CONTROLS_CSS } from "./controls.js";
import { DATAVIZ_CSS } from "./dataviz-styles.js";
import { ICON_CSS } from "./icon.js";
import { INTERACT_CSS } from "./interact.js";
import { MEDIA_CSS } from "./media-styles.js";
import { NEWS_CSS } from "./news.js";
import { PRACTICE_CSS } from "./practice.js";
import { PRODUCTS_CSS } from "./products.js";
import { SUMMARY_CSS } from "./summary.js";
import { TEXT_KIT_CSS } from "./text.js";

// Print is always light: paper has no dark mode, and shadows print as grey smudges.
const printTokens = (Object.keys(webLightTokens) as (keyof WebColorTokens)[])
  .map((token) => `${cssVariableName(token)}:${webLightTokens[token]};`)
  .join("");

const palette = (tones: (typeof pageKitPalette)["dark" | "light"]) =>
  Object.entries(tones)
    .map(([name, value]) => `--rk-${name}:${value};`)
    .join("");
const DARK_PALETTE = palette(pageKitPalette.dark);
const LIGHT_PALETTE = palette(pageKitPalette.light);

// Sizes are in rem so the whole page steps up together on wide screens.
const KIT_CSS = `
*,*::before,*::after{box-sizing:border-box}
:root{--rk-font:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,"Helvetica Neue",sans-serif;--rk-secondary:color-mix(in srgb,var(--foreground) 60%,transparent);--rk-tertiary:color-mix(in srgb,var(--foreground) 40%,transparent);--rk-line:color-mix(in srgb,var(--foreground) 15%,transparent);--rk-card-border:color-mix(in srgb,var(--foreground) 9%,transparent);--rk-card-bg:${pageKitPalette.dark.cardSurface};--rk-canvas:var(--background);--rk-hairline:color-mix(in srgb,var(--foreground) 9%,transparent);--rk-track:color-mix(in srgb,var(--foreground) 8%,transparent);--rk-fill:color-mix(in srgb,var(--foreground) 7%,transparent);${DARK_PALETTE}}
[data-theme="light"]{${LIGHT_PALETTE}--rk-secondary:color-mix(in srgb,var(--foreground) 64%,transparent);--rk-card-border:color-mix(in srgb,var(--foreground) 8%,transparent);--rk-card-bg:color-mix(in srgb,var(--foreground) 3%,var(--background));--rk-on-c5:${pageKitPalette.shared.onDeepTone}}
:root{--rk-on-c1:${pageKitPalette.shared.onTone};--rk-on-c2:${pageKitPalette.shared.onTone};--rk-on-c3:${pageKitPalette.shared.onTone};--rk-on-c4:${pageKitPalette.shared.onTone};--rk-on-c5:${pageKitPalette.shared.onTone}}
html{font-size:16px}
html,body{margin:0;background:var(--background);color:var(--foreground);font-family:var(--rk-font);line-height:1.5;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;-webkit-text-size-adjust:100%}
body{font-size:1rem}
.rk-page{max-width:calc(700px + 6rem);margin:0 auto;padding:2.25rem 3rem calc(2.5rem + var(--rk-bottom-inset,0px));display:flex;flex-direction:column;gap:1rem}
.rk-page[data-width="wide"]{max-width:calc(1280px + 6rem)}
.rk-page[data-width="full"]{max-width:none}
[data-inline] #root{display:flex;flex-direction:column;gap:.75rem;padding:1rem}
/* 12px clears the chat card's 24px corner. None left the heading's first letter under that clip. */
[data-inline="card"] #root{padding:0.75rem}
[data-inline] .rk-page{max-width:none;padding:0}
/* Charts are drawn at the measured width, so they can shrink to the card. A diagram's text is real type in its viewBox: shrinking the svg shrinks the words, so a row that does not fit reflows instead, and the svg keeps its own floor. */
[data-inline="card"] .rk-chart svg{min-width:0!important;max-width:100%}
[data-inline="card"],[data-still]{scrollbar-width:none}
[data-inline="card"]::-webkit-scrollbar,[data-still]::-webkit-scrollbar{display:none}
[data-still]{overflow:hidden}
.rk-header{display:flex;flex-direction:column;gap:.75rem;margin-bottom:1.75rem}
.rk-title{margin:0;font-size:1.875rem;line-height:1.2;font-weight:600;letter-spacing:-0.012em;overflow-wrap:anywhere}
.rk-summary{margin:0;font-size:1rem;line-height:1.5}
.rk-section{min-width:0;display:flex;flex-direction:column;gap:0.9rem}
.rk-page>.rk-section{margin-bottom:.5rem}
.rk-page>:not(.rk-header)+.rk-section[data-headed]{margin-top:1.25rem}
.rk-section-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.6rem 1.2rem}
.rk-actions{display:flex;flex-wrap:wrap;align-items:flex-end;gap:.5rem 1rem}
.rk-heading{margin:0;font-size:1.5rem;line-height:1.25;font-weight:500;letter-spacing:-0.01em}
[data-inline] .rk-heading{font-size:1.125rem;line-height:1.3;font-weight:600}
.rk-section .rk-section .rk-heading{font-size:1.25rem}
[data-inline] .rk-section .rk-section .rk-heading{font-size:1rem}
.rk-section[data-card],.rk-figure-card{--rk-canvas:var(--rk-card-bg);padding:1.125rem 1.25rem;border:1px solid var(--rk-card-border);border-radius:20px;background:var(--rk-card-bg);gap:1rem}
.rk-frame,.rk-summary-card,.rk-callout{--rk-canvas:var(--rk-card-bg)}
.rk-figure-card{display:flex;flex-direction:column}
.rk-section[data-card]>.rk-section-head .rk-heading{font-size:1.0625rem;line-height:1.35;font-weight:600;letter-spacing:-0.01em}
.rk-caption{margin:0;font-size:.9375rem;line-height:1.45;color:var(--rk-secondary)}
.rk-source{margin:.35rem 0 0;font-size:.875rem;line-height:1.4;color:var(--rk-tertiary)}
.rk-grid{display:grid;gap:1rem;align-items:stretch;grid-template-columns:repeat(var(--rk-columns),minmax(0,1fr))}
.rk-text{margin:0;font-size:1rem;line-height:1.5;overflow-wrap:anywhere}
.rk-link{color:var(--rk-accent);text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 40%,transparent);text-underline-offset:2px;overflow-wrap:anywhere}
.rk-code{padding:.05em .3em;border-radius:4px;background:var(--rk-fill);font:.875em/1 ui-monospace,SFMono-Regular,Menlo,monospace}
.rk-callout{padding:1.25rem 1.375rem;border:1px solid var(--rk-hairline);border-radius:20px;background:var(--rk-card-bg);font-size:1rem;line-height:1.5;overflow-wrap:anywhere}
.rk-callout p{margin:0}
.rk-callout-lead{font-weight:600;color:var(--foreground)}
.rk-callout[data-tone="info"]{--rk-tone:var(--rk-accent)}
.rk-callout[data-tone="success"]{--rk-tone:var(--rk-success)}
.rk-callout[data-tone="warning"]{--rk-tone:var(--rk-warning)}
.rk-callout[data-tone="danger"]{--rk-tone:var(--rk-danger)}
.rk-metrics{display:grid;gap:.9rem 1.25rem;padding:1.125rem 1.25rem;border:1px solid var(--rk-card-border);border-radius:20px;background:var(--rk-card-bg);grid-template-columns:repeat(auto-fit,minmax(max(min(100%,var(--rk-metric-min,6.5rem)),calc((100% - (var(--rk-columns) - 1) * 1.25rem) / var(--rk-columns))),1fr))}
:is(.rk-section[data-card],.rk-figure-card,.rk-grid>*,.rk-summary-card) .rk-metrics{padding:0;border:0;border-radius:0;background:transparent}
.rk-metric{min-width:0;padding:0;border:0;border-radius:0;background:transparent;container-type:inline-size}
.rk-metric-label{margin:0;font-size:.8125rem;line-height:1.125rem;font-weight:400;letter-spacing:0;color:var(--rk-secondary)}
.rk-metric-value{margin-top:.1875rem;font-size:clamp(1.0625rem,11cqi,1.5rem);line-height:1.2;font-weight:600;letter-spacing:-.015em;font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.rk-metric-detail{margin-top:.25rem;font-size:.8125rem;line-height:1.25;color:var(--rk-secondary)}
.rk-delta{display:inline-flex;align-items:baseline;gap:.25rem;font-weight:500;font-variant-numeric:tabular-nums}
.rk-metric-detail-note{color:var(--rk-secondary)}
.rk-spark{display:block;width:100%;max-width:9rem;height:1.5rem;margin-top:.5rem;overflow:visible}
.rk-spark polyline{fill:none;stroke:var(--rk-c1);stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
.rk-visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.rk-tone-success{color:var(--rk-success)}
.rk-tone-warning{color:var(--rk-warning)}
.rk-tone-danger{color:var(--rk-danger)}
.rk-tone-accent{color:var(--rk-accent)}
.rk-status{display:inline-flex;align-items:center;gap:.375rem;max-width:100%;padding:.125rem .5rem;border-radius:999px;background:var(--rk-fill-strong);font-size:.75rem;line-height:1rem;font-weight:500;letter-spacing:.01em;color:var(--rk-secondary);vertical-align:middle;white-space:nowrap}
.rk-status-dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--rk-tertiary)}
.rk-status[class*="rk-tone-"]{background:color-mix(in srgb,currentColor 17%,transparent)}
.rk-status[class*="rk-tone-"] .rk-status-dot{background:currentColor}
.rk-status-text{min-width:0;overflow:hidden;text-overflow:ellipsis}
.rk-properties{display:grid;grid-template-columns:fit-content(40%) minmax(0,1fr);gap:.5rem .75rem;margin:0}
.rk-properties[data-card]{padding:1.125rem 1.25rem;border:1px solid var(--rk-card-border);border-radius:20px;background:var(--rk-card-bg)}
.rk-property{display:grid;grid-column:1/-1;grid-template-columns:subgrid;align-items:baseline;font-size:.875rem;line-height:1.25rem;letter-spacing:.006em}
.rk-property dt{min-width:6rem;color:var(--rk-secondary);overflow-wrap:anywhere}
.rk-property dd{margin:0;min-width:0;overflow-wrap:anywhere}
.rk-rows,.rk-checklist{margin:0;padding:0;list-style:none}
.rk-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 .75rem;align-items:start;padding:.625rem 0;border-top:1px solid var(--rk-hairline-soft)}
.rk-row-lead{max-width:33vw;color:var(--rk-axis);font-size:1rem;line-height:1.5rem;font-variant-numeric:tabular-nums}
.rk-row-main{min-width:0}
.rk-row-title{font-size:1rem;line-height:1.5rem;letter-spacing:.006em;overflow-wrap:anywhere}
.rk-row-status{font-weight:500;color:var(--rk-secondary)}
.rk-row-detail{font-size:.875rem;line-height:1.25rem;letter-spacing:.006em;color:var(--rk-secondary);overflow-wrap:anywhere}
.rk-row-meta{max-width:45vw;padding-top:.125rem;font-size:.875rem;line-height:1.25rem;color:var(--rk-axis);text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.rk-steps{display:flex;flex-direction:column;gap:1.15rem;margin:0;padding:0;list-style:none}
.rk-step{display:flex;gap:1rem;align-items:flex-start}
.rk-step-number{flex:none;display:grid;place-items:center;width:1.75rem;height:1.75rem;border-radius:50%;border:1px solid var(--rk-hairline);background:transparent;color:var(--rk-secondary);font-size:.875rem;font-weight:500;font-variant-numeric:tabular-nums;line-height:1}
.rk-step-title{font-size:1.05rem;line-height:1.4;font-weight:600}
.rk-step-detail{font-size:1rem;line-height:1.45;color:var(--rk-secondary)}
.rk-checklist li{padding:.55rem 0;border-top:1px solid var(--rk-hairline)}
.rk-checklist li:first-child{border-top:0;padding-top:0}
.rk-check input{position:absolute;width:1px;height:1px;margin:0;opacity:0}
.rk-check input:focus-visible+.rk-check-mark{outline:2px solid var(--ring);outline-offset:3px;border-radius:999px}
.rk-check{position:relative;display:flex;align-items:flex-start;gap:.65rem;font-size:1rem;line-height:1.45}
.rk-check-mark{flex:none;width:1.1rem;height:1.1rem;margin-top:.13rem;fill:none;stroke:var(--rk-tertiary);stroke-width:1.5}
.rk-check[data-done="true"] .rk-check-mark circle{fill:var(--rk-success);stroke:var(--rk-success)}
.rk-check[data-done="true"] .rk-check-mark path{stroke:var(--background);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.rk-check[data-done="true"] .rk-check-text{color:var(--rk-secondary)}
.rk-checklist[data-tickable] .rk-check{cursor:pointer;-webkit-tap-highlight-color:transparent}
.rk-checklist[data-tickable] .rk-check-mark circle{transition:fill .14s,stroke .14s}
.rk-checklist[data-tickable] .rk-check-mark{border-radius:9999px;transition:transform .1s}
.rk-checklist[data-tickable] .rk-check:hover .rk-check-mark{stroke:var(--rk-secondary)}
.rk-checklist[data-tickable] .rk-check:active .rk-check-mark{transform:scale(.9)}
.rk-check input:focus-visible+.rk-check-mark{outline:2px solid var(--ring);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.rk-checklist[data-tickable] .rk-check-mark,.rk-checklist[data-tickable] .rk-check-mark circle{transition:none}}
.rk-check-meta{margin:.1rem 0 0;margin-inline-start:1.75rem;font-size:.8125rem;line-height:1.4;color:var(--rk-secondary)}
/* A column is at least its longest word and wraps at spaces. Chat sets overflow-wrap:anywhere on the prose, and that value is inherited into this shadow tree: anywhere counts every character toward min-content, so a short nowrap header becomes the column and words break mid-word. */
.rk-table-wrap{display:flex;flex-direction:column;gap:.5rem;min-width:0}
.rk-table-filter{align-self:flex-start;width:min(16rem,100%);height:1.75rem;padding:0 .625rem;border:1px solid var(--rk-line);border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:.8125rem}
.rk-table-filter::placeholder{color:var(--rk-secondary)}
.rk-table-filter:focus-visible{outline:2px solid var(--ring);outline-offset:1px}
.rk-table-box{border:0;border-radius:0;overflow:visible}
.rk-section[data-card] .rk-table-box{border-radius:8px}
.rk-table-scroll{min-width:0;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;--rk-fade-start:${pageKitPalette.shared.mask};--rk-fade-end:${pageKitPalette.shared.mask};-webkit-mask-image:linear-gradient(to right,var(--rk-fade-start),${pageKitPalette.shared.mask} 2.5rem,${pageKitPalette.shared.mask} calc(100% - 2.5rem),var(--rk-fade-end));mask-image:linear-gradient(to right,var(--rk-fade-start),${pageKitPalette.shared.mask} 2.5rem,${pageKitPalette.shared.mask} calc(100% - 2.5rem),var(--rk-fade-end))}
.rk-table-scroll[data-fade-start]{--rk-fade-start:transparent}
.rk-table-scroll[data-fade-end]{--rk-fade-end:transparent}
[data-inline] :is(.rk-section[data-card] .rk-section[data-card],.rk-section:has(>.rk-grid)>.rk-grid>.rk-section[data-card]):has(>.rk-table-wrap){padding:0;border:0;border-radius:0}
[data-inline] .rk-table-scroll{mask-image:none;-webkit-mask-image:none}
[data-inline] .rk-table-scroll[data-fade-start] tr>:first-child:not([colspan]),[data-inline] .rk-table-scroll[data-fade-end] tr>:first-child:not([colspan]){position:sticky;inset-inline-start:0;z-index:1;background:var(--rk-canvas)}
[data-inline] .rk-table-scroll[data-long] thead tr>:first-child{z-index:2}
.rk-table-scroll[data-long]{max-height:34rem;overflow-y:auto}
.rk-table-box:has(.rk-table-scroll:focus-visible){outline:2px solid var(--ring);outline-offset:2px}
.rk-table-scroll:focus-visible{outline:0}
.rk-table{width:100%;min-width:min-content;border-collapse:separate;border-spacing:0;font-size:1rem;line-height:1.4;letter-spacing:.006em}
.rk-table th,.rk-table td{min-width:min-content;padding:.8rem .5rem;border:0;border-bottom:1px solid var(--rk-hairline);text-align:left;vertical-align:top;white-space:normal;overflow-wrap:normal;word-break:normal;hyphens:manual}
.rk-table .rk-word{white-space:nowrap;overflow-wrap:normal;word-break:normal}
[data-inline] .rk-table{font-size:.9375rem}
[data-inline] .rk-table th,[data-inline] .rk-table td{padding:.65rem .5rem}
[data-inline] .rk-table tr>:first-child{padding-inline-start:0}
[data-inline] .rk-table tr>:last-child{padding-inline-end:0}
.rk-table th{font-size:1rem;line-height:1.3;font-weight:600;color:var(--foreground);background:var(--background)}
[data-inline] .rk-table th{font-size:.9375rem;background:transparent}
.rk-section[data-card] .rk-table th,.rk-summary-card .rk-table th{background:var(--rk-card-bg)}
.rk-table-scroll[data-long] thead th{position:sticky;top:0;z-index:1;box-shadow:0 1px 0 var(--rk-line)}
.rk-table tr>:first-child{border-left:0}
.rk-table tbody tr:hover td{background:var(--rk-hover)}
.rk-table .rk-align-end{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.rk-table .rk-align-center{text-align:center}
.rk-table .rk-emphasis{font-weight:500}
.rk-table-none{color:var(--rk-axis);text-align:center!important}
.rk-sort{all:unset;display:inline;cursor:pointer;border-radius:4px;white-space:normal}
.rk-sort:focus-visible{outline:2px solid var(--ring);outline-offset:2px}
.rk-sort-mark{display:inline-block;margin-inline-start:.25rem;vertical-align:middle;opacity:0;color:var(--rk-tertiary);transition:opacity .14s,transform .14s}
.rk-sort:hover .rk-sort-mark,.rk-sort-mark[data-on]{opacity:1}
.rk-table-more{display:flex;align-items:center;justify-content:space-between;gap:1rem;font-size:.8125rem;color:var(--rk-secondary)}
.rk-table-more button{height:1.75rem;padding:0 .75rem;border:0;border-radius:8px;background:var(--rk-fill-strong);color:var(--foreground);font:inherit;cursor:pointer}
.rk-table-more button:hover{background:var(--rk-hover-strong)}
.rk-table-more button:focus-visible{outline:2px solid var(--ring);outline-offset:2px}
.rk-segmented{display:flex;flex-wrap:wrap;align-self:flex-start;max-width:100%;gap:.3rem .85rem}
.rk-segmented{min-width:0;margin:0;padding:0;border:0;display:flex;flex-wrap:wrap;align-self:flex-start;max-width:100%;gap:16px}
.rk-segmented button{appearance:none;display:block;border:0;margin:0;padding:0;background:transparent;color:var(--rk-secondary);font:inherit;font-size:15px;line-height:20px;letter-spacing:.01em;white-space:nowrap;cursor:pointer;transition:color .14s}
.rk-segment{display:inline-block;padding:2px 0;border-bottom:1px solid transparent;transition:border-color .14s}
.rk-segment-count{margin-left:5px;font-size:12px;line-height:16px;letter-spacing:.12px;color:var(--rk-secondary);font-variant-numeric:tabular-nums}
.rk-segmented button:hover{color:color-mix(in srgb,var(--foreground) 80%,transparent)}
.rk-segmented button[aria-pressed="true"]{color:var(--foreground);font-weight:650}
.rk-segmented button[aria-pressed="true"] .rk-segment{border-bottom-color:currentColor}
.rk-segmented button:focus-visible{outline:2px solid var(--ring);outline-offset:2px;border-radius:2px}
.rk-chart{display:flex;flex-direction:column;gap:.75rem;min-width:0}
.rk-chart svg{display:block;width:100%;overflow:visible}
.rk-line{fill:none;stroke:var(--rk-series,var(--rk-c1));stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.rk-line-dot{fill:var(--rk-series,var(--rk-c1))}
.rk-line-value{fill:var(--foreground);font-size:12px;font-weight:500;font-variant-numeric:tabular-nums}
.rk-line-secondary{fill:none;stroke:var(--rk-other);stroke-width:1.25;stroke-dasharray:3 3;stroke-linejoin:round}
.rk-line-area{fill:var(--rk-c1);fill-opacity:var(--rk-area)}
.rk-annotation line,.rk-crosshair{stroke:color-mix(in srgb,var(--foreground) 35%,transparent);stroke-dasharray:3 3}
.rk-annotation circle{stroke:var(--rk-canvas);stroke-width:1.5}
.rk-annotation text{fill:var(--rk-secondary);font-size:12px;paint-order:stroke;stroke:var(--rk-canvas);stroke-width:3px;stroke-linejoin:round}
.rk-label-back{fill:var(--rk-canvas);pointer-events:none}
.rk-hover-dot{fill:var(--rk-canvas);stroke:var(--rk-series,var(--rk-c1));stroke-width:2}
.rk-bars{display:grid;grid-template-columns:fit-content(min(14rem,42%)) minmax(0,1fr) auto;gap:.7rem .85rem;align-items:center;margin:0;padding:0;list-style:none;font-size:1rem;line-height:1.35}
.rk-bar{display:contents}
.rk-bar-label{min-width:3rem;overflow-wrap:anywhere;color:var(--foreground)}
.rk-bar-value{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--foreground);font-weight:600}
.rk-bar-track{height:9px;border-radius:6px;background:var(--rk-fill);overflow:hidden}
.rk-bar-fill{display:block;height:100%;border-radius:6px;background:var(--rk-c1)}
.rk-pie{display:flex;flex-wrap:wrap;align-items:center;gap:1rem 1.5rem}
.rk-pie-ring{position:relative;flex:none;width:160px;height:160px}
.rk-pie svg{display:block;width:160px;height:160px}
.rk-pie-total{position:absolute;left:50%;top:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-sizing:border-box;padding:0 8px;transform:translate(-50%,-50%);text-align:center;pointer-events:none}
.rk-pie-total-label{max-width:100%;font-size:.75rem;line-height:1rem;color:var(--rk-secondary);overflow-wrap:anywhere}
.rk-pie-total-figure{max-width:100%;font-size:1.75rem;line-height:1.05;font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.rk-pie-legend{display:flex;flex-direction:column;gap:.35rem;margin:0;padding:0;list-style:none;font-size:1rem;line-height:1.35;flex:1;min-width:10rem}
.rk-pie-row{display:flex;align-items:baseline;gap:.5rem;font-variant-numeric:tabular-nums;color:var(--foreground)}
.rk-pie-row::before{content:"";flex:none;align-self:center;width:8px;height:8px;border-radius:50%;background:var(--rk-swatch)}
.rk-pie-detail{border-bottom:1px solid var(--rk-hairline)}
.rk-pie-detail summary{list-style:none;cursor:pointer;padding:.4rem 0}
.rk-pie-detail summary::-webkit-details-marker{display:none}
.rk-pie-detail summary::after{content:"";flex:none;align-self:center;width:.45rem;height:.45rem;border-inline-end:1px solid currentColor;border-bottom:1px solid currentColor;transform:rotate(45deg);margin-inline:.2rem}
.rk-pie-detail[open] summary::after{transform:rotate(225deg)}
.rk-pie-detail p{margin:0 0 .6rem 1rem;color:var(--rk-secondary);line-height:1.4;font-size:.875rem;overflow-wrap:anywhere}
.rk-pie-label{min-width:0;overflow-wrap:anywhere}
.rk-pie-value{color:var(--rk-secondary)}
.rk-pie-share{flex:none;white-space:nowrap;margin-inline-start:auto;color:var(--rk-secondary)}
.rk-diagram{overflow-x:auto;-webkit-overflow-scrolling:touch}
.rk-diagram svg{display:block;width:100%;height:auto;margin-inline:auto;overflow:visible}
.rk-diagram-node{fill:color-mix(in srgb,var(--foreground) 6%,var(--rk-canvas));stroke:color-mix(in srgb,var(--foreground) 22%,transparent);stroke-width:1.25}
.rk-diagram-icon{color:var(--rk-secondary);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.rk-diagram-label{fill:var(--foreground);font-size:14px;font-weight:500}
.rk-diagram-focus-label{font-weight:650}
.rk-diagram-detail{fill:var(--rk-secondary);font-size:12px}
.rk-diagram-focus{fill:color-mix(in srgb,var(--success) 10%,var(--rk-canvas));stroke:color-mix(in srgb,var(--success) 62%,var(--rk-canvas));stroke-width:2}
.rk-diagram-edge{fill:none;stroke:var(--rk-tertiary);stroke-width:1.5}
.rk-diagram-arrow{fill:none;stroke:var(--rk-tertiary);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.rk-diagram-edge-label{fill:var(--rk-secondary);font-size:12px;paint-order:stroke;stroke:var(--rk-canvas);stroke-width:5px;stroke-linejoin:round}
.rk-diagram-zone{fill:color-mix(in srgb,var(--rk-tone,var(--rk-tertiary)) 10%,var(--rk-canvas))}
.rk-diagram-pipe{fill:none;stroke:var(--rk-tone,var(--rk-tertiary));stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.rk-diagram-pipe-arrow{fill:var(--rk-tone,var(--rk-tertiary))}
.rk-diagram-node[data-tone]:not(.rk-diagram-focus){fill:color-mix(in srgb,var(--rk-tone) 12%,var(--rk-canvas));stroke:color-mix(in srgb,var(--rk-tone) 62%,var(--rk-canvas))}
.rk-diagram-icon[data-tone]{color:var(--rk-tone)}
.rk-diagram-cycle-label{fill:var(--foreground);font-size:13px;font-weight:650;paint-order:stroke;stroke:var(--rk-canvas);stroke-width:4px;stroke-linejoin:round}
.rk-diagram-centre{fill:var(--rk-secondary);font-size:12px;paint-order:stroke;stroke:var(--rk-canvas);stroke-width:4px}
.rk-diagram-flow-label{fill:var(--rk-secondary);font-size:11px;paint-order:stroke;stroke:var(--rk-canvas);stroke-width:4px}
.rk-diagram-zone-label{fill:var(--rk-tone,var(--rk-secondary));font-size:12px;font-weight:650;letter-spacing:.04em;text-transform:uppercase}
.rk-diagram-badge{fill:var(--success)}
.rk-diagram-badge-num{fill:var(--background);font-size:11px;font-weight:700}
.rk-sources{margin-top:1.5rem;padding-top:1rem;border-top:1px solid var(--rk-hairline);font-size:.8125rem;line-height:1.5;color:var(--rk-secondary)}
.rk-sources-heading{margin:0 0 .3rem;font-size:.8125rem;font-weight:500;color:var(--foreground)}
.rk-sources ol{margin:0;padding-left:1.2rem}
.rk-error{width:100%;max-width:640px;margin:0 auto;padding:1rem 1.2rem;border:1px solid var(--rk-line);border-radius:12px}
.rk-error-title{margin:0 0 .4rem;font-size:1rem;font-weight:600}
.rk-error pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:.8rem/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--rk-secondary)}
@media (min-width:721px){[data-touch] .rk-page{padding:2rem 2rem calc(2.5rem + var(--rk-bottom-inset,0px))}[data-touch] .rk-header{margin-bottom:1.5rem}[data-touch] .rk-properties{gap:.52rem}}
@media (max-width:720px){
.rk-page{padding:1.5rem 1rem calc(2rem + var(--rk-bottom-inset,0px));gap:.75rem}
.rk-header{gap:.5rem;margin-bottom:.75rem}
.rk-title{font-size:1.625rem}
.rk-heading{font-size:1.25rem}
.rk-page>.rk-section{margin-bottom:0}
.rk-page>:not(.rk-header)+.rk-section[data-headed]{margin-top:1rem}
.rk-section[data-card],.rk-figure-card{padding:1.125rem}
.rk-grid{grid-template-columns:repeat(min(2,var(--rk-columns)),minmax(0,1fr));gap:.75rem}
.rk-properties{grid-template-columns:fit-content(45%) minmax(0,1fr)}
.rk-metrics{gap:.85rem 1.125rem;grid-template-columns:repeat(auto-fit,minmax(max(min(100%,var(--rk-metric-min,6.5rem)),calc((100% - 1.125rem) / min(var(--rk-columns),2))),1fr))}
}
@media print{
html{font-size:14px}
:root,[data-theme]{${printTokens}${LIGHT_PALETTE};--rk-card-bg:transparent;--rk-canvas:var(--background);color-scheme:light}
.rk-section[data-card],.rk-figure-card,.rk-frame,.rk-summary-card,.rk-callout{--rk-canvas:var(--background)}
.rk-page{max-width:none;padding:0}
.rk-section[data-card],.rk-properties[data-card],.rk-summary-card,.rk-metrics,.rk-table tr,.rk-chart,.rk-pie,.rk-diagram,.rk-callout{break-inside:avoid}
.rk-heading{break-after:avoid}
}
`;

/**
 * The vertical rhythm inside a section, last so it wins over each block's own margin reset: a
 * heading holds its first block close, prose runs at reading distance, separate blocks get room,
 * and a nested section gets the most. Cards use the tighter set.
 */
const RHYTHM_CSS = `
.rk-section,.rk-section-body{gap:0;--rk-lead:.75rem;--rk-prose:1rem;--rk-block:1.25rem;--rk-sub:1.75rem}
.rk-section[data-card]{gap:0;--rk-prose:.75rem;--rk-block:1rem;--rk-sub:1.25rem}
@media (max-width:720px){.rk-section,.rk-section-body{--rk-lead:.625rem;--rk-block:1rem;--rk-sub:1.5rem}.rk-section[data-card]{--rk-block:.875rem}}
:is(.rk-section,.rk-section-body)>*+*{margin-top:var(--rk-block)}
:is(.rk-section,.rk-section-body)>:is(.rk-text,.rk-list)+:is(.rk-text,.rk-list){margin-top:var(--rk-prose)}
:is(.rk-section,.rk-section-body)>:is(.rk-segmented,.rk-section-head)+*{margin-top:var(--rk-lead)}
:is(.rk-section,.rk-section-body,.rk-figure-card)>.rk-caption[data-figure]{margin-top:.75rem}
:is(.rk-section,.rk-section-body)>.rk-caption+.rk-source{margin-top:.25rem}
.rk-figure-card>.rk-caption+.rk-source{margin-top:-.75rem}
:is(.rk-section,.rk-section-body)>*+.rk-section{margin-top:var(--rk-sub)}
.rk-section>.rk-section-head+.rk-section-fold:not([data-open]){margin-top:0}
`;

export const PAGE_STYLES = `${renderTokensCss()}\n${KIT_CSS}\n${TEXT_KIT_CSS}\n${DATAVIZ_CSS}\n${CONTROLS_CSS}\n${INTERACT_CSS}\n${PRACTICE_CSS}\n${MEDIA_CSS}\n${PRODUCTS_CSS}\n${NEWS_CSS}\n${COMPARE_CSS}\n${SUMMARY_CSS}\n${CALENDAR_CSS}\n${ICON_CSS}\n${RHYTHM_CSS}`;
