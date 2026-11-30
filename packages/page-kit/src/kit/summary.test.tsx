import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SummaryCard } from "./summary.js";

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

describe("SummaryCard", () => {
  it("draws subtitle, hero with icon, borderless 2-column metrics, strip and source chip", () => {
    const markup = html(
      <SummaryCard
        subtitle="Porto Vale Airport · Departure morning"
        hero={{ icon: "cloud-rain", value: "11-12°C", detail: "Rain, occasionally heavy" }}
        metrics={[
          { label: "Wind speed", value: "11-13 mph" },
          { label: "Wind gusts", value: "25-28 mph" },
          { label: "Chance of rain", value: "70-90%" },
          { label: "Weather warnings", value: "None currently", tone: "success" },
        ]}
        strip={[
          { label: "7 am", icon: "cloud-rain", value: "13°" },
          { label: "8 am", icon: "cloud-rain", value: "12°" },
          { label: "9 am", icon: "cloud-rain", value: "12°" },
          { label: "10 am", icon: "cloud-rain", value: "12°" },
          { label: "11 am", icon: "cloud-rain", value: "11°" },
          { label: "12 pm", icon: "cloud-rain", value: "10°" },
        ]}
        source="Source: Weather Office, checked 3 May at 9:30 pm."
        sources={[
          { name: "Weather Office", href: "https://weather.example/porto-vale" },
          "Forecast Wire",
        ]}
      />,
    );
    expect(markup).toContain('class="rk-summary-card"');
    expect(markup).toContain("Porto Vale Airport · Departure morning");
    expect(markup).toContain("11-12°C");
    expect(markup).toContain("Rain, occasionally heavy");
    expect(markup).toContain(
      'class="rk-summary-metric-value rk-tone-success">None currently</div>',
    );
    expect(markup).toContain("--rk-strip-cols:6");
    expect(markup).not.toContain('data-scroll="true"');
    expect(markup).toContain("Weather Office");
    expect(markup).toContain("+1");
  });

  it("scrolls horizontally when a strip has more than six slots and hides when empty", () => {
    const slots = Array.from({ length: 8 }, (_, index) => ({
      label: `${index + 6} am`,
      value: `${10 + index}°`,
    }));
    const markup = html(<SummaryCard strip={slots} />);
    expect(markup).toContain('data-scroll="true"');
    expect(html(<SummaryCard />)).toBe("");
  });

  it("renders mixed text and React element arrays while dropping unsupported objects", () => {
    const markup = html(
      <SummaryCard
        hero={{ value: ["12°C", <em key="feels"> feels 10°C</em>] }}
        metrics={[
          { label: "Valid", value: ["10", <strong key="u"> mph</strong>] },
          { label: "Bad", value: { invalid: true } as never },
        ]}
      />,
    );
    expect(markup).toContain("12°C<em> feels 10°C</em>");
    expect(markup).toContain("10<strong> mph</strong>");
    expect(markup).not.toContain("invalid");
  });
});
