import { describe, expect, it } from "vitest";
import { createWeatherTools } from "../../src/tools/weatherTools.js";

describe("weather_query", () => {
  it("returns mock weather by default", async () => {
    const [tool] = createWeatherTools();
    const raw = await tool!.execute({ city: "上海" });
    const parsed = JSON.parse(raw) as {
      ok: boolean;
      source: string;
      city: string;
      summary: string;
    };
    expect(parsed.ok).toBe(true);
    expect(parsed.source).toBe("mock");
    expect(parsed.city).toBe("上海");
    expect(parsed.summary).toContain("上海");
  });

  it("uses upstream when weatherUrl responds", async () => {
    const [tool] = createWeatherTools({
      weatherUrl: "https://weather.test/q",
      fetchImpl: async (input) => {
        const url = String(input);
        expect(url).toContain("city=%E5%8C%97%E4%BA%AC");
        return new Response(JSON.stringify({ temp: 20 }), { status: 200 });
      },
    });
    const raw = await tool!.execute({ city: "北京" });
    const parsed = JSON.parse(raw) as { source: string; raw: string };
    expect(parsed.source).toBe("upstream");
    expect(parsed.raw).toContain("20");
  });
});
