import type { ToolDefinition } from "./types.js";

/**
 * P0 演示级天气：默认 mock。
 * 若设置 MELOBOX_WEATHER_URL，则 GET 该 URL（仍须经调用方自行保证安全）；失败回退 mock。
 */
export function createWeatherTools(opts?: {
  fetchImpl?: typeof fetch;
  weatherUrl?: string;
}): ToolDefinition[] {
  const fetchImpl = opts?.fetchImpl ?? fetch;
  const weatherUrl = opts?.weatherUrl ?? process.env.MELOBOX_WEATHER_URL;

  return [
    {
      name: "weather_query",
      description: "查询城市天气与穿衣建议。无上游 Key 时返回演示 mock 数据。",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string", description: "城市名，默认 本地" },
        },
        additionalProperties: false,
      },
      async execute(args) {
        const city =
          typeof args.city === "string" && args.city.trim() ? args.city.trim() : "本地";
        if (weatherUrl?.trim()) {
          try {
            const url = new URL(weatherUrl.trim());
            url.searchParams.set("city", city);
            const res = await fetchImpl(url, { signal: AbortSignal.timeout(8_000) });
            if (res.ok) {
              const text = await res.text();
              return JSON.stringify({
                ok: true,
                source: "upstream",
                city,
                raw: text.slice(0, 4_000),
              });
            }
          } catch {
            /* fall through to mock */
          }
        }
        return JSON.stringify(mockWeather(city));
      },
    },
  ];
}

function mockWeather(city: string) {
  return {
    ok: true,
    source: "mock",
    city,
    summary: `${city}：多云转晴，约 18–24℃，东南风 2 级`,
    advice: "早晚微凉，薄外套即可；听筒播报请保持简短。",
    note: "未配置 MELOBOX_WEATHER_URL，此为演示数据",
  };
}
