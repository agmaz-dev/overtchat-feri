import { describe, expect, it } from "vitest";
import { ModelConfigSchema } from "@/lib/model-config/schema";

describe("OpenRouter one-click config", () => {
  it("passes the model config schema", () => {
    const result = ModelConfigSchema.safeParse({
      providerId: "openrouter",
      apiFormat: "auto",
      baseUrl: "https://openrouter.ai/api/v1",
      apiKey: "sk-or-test",
      label: "Test",
      model: "vendor/model",
      modelType: "chat",
      toolCallingEnabled: true,
      contextWindow: null,
      pricing: null,
      discoveredCapabilities: { toolCalling: true, attachment: false, inputModalities: ["text"], reasoning: false },
    });
    expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
  });
});
