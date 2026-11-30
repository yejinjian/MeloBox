import { beforeEach, describe, expect, it, vi } from "vitest";
import { getHealth } from "@/api/health";
import { probeApiHealth } from "@/services/health";

vi.mock("@/api/health", () => ({
  getHealth: vi.fn(),
}));

const getHealthMock = vi.mocked(getHealth);

describe("probeApiHealth", () => {
  beforeEach(() => {
    getHealthMock.mockReset();
  });

  it("maps API body to HealthProbe and drops extra fields", async () => {
    getHealthMock.mockResolvedValue({
      ok: true,
      service: "api",
      extra: "nope",
    } as Awaited<ReturnType<typeof getHealth>>);

    await expect(probeApiHealth()).resolves.toEqual({
      ok: true,
      service: "api",
    });
  });

  it("propagates getHealth rejection", async () => {
    getHealthMock.mockRejectedValue(new Error("offline"));

    await expect(probeApiHealth()).rejects.toThrow("offline");
  });
});
