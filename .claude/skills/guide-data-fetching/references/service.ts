import { getHealth } from "../api/health";

export type HealthProbe = {
  ok: boolean;
  service?: string;
};

/** 探活：供 UI 展示在线/离线，不做业务映射以外的副作用。 */
export async function probeApiHealth(): Promise<HealthProbe> {
  const body = await getHealth();
  return { ok: true, service: body.service };
}
