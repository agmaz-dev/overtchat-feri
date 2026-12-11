"use client";

import { useEffect, useRef } from "react";
import { useLocalModels, useRegisteredModels, useTunedModels } from "@/lib/feri/client";
import { useAutoRegister } from "@/lib/feri/useAutoRegister";
import { overrideFromControls } from "@/lib/model-config/reasoning-override";
import { useAdminModelConfigs, useUpdateModelConfig } from "@/lib/queries/modelConfigs";

export function LocalModelRegistration() {
  const { data: downloaded } = useLocalModels();
  const { data: tuned } = useTunedModels();
  const { data: registered } = useRegisteredModels();
  const { data: configs } = useAdminModelConfigs();
  const { mutateAsync } = useUpdateModelConfig();
  const pending = useRef(new Set<string>());

  useAutoRegister([...(downloaded?.models ?? []), ...(tuned?.models ?? [])]);

  useEffect(() => {
    if (!registered || !configs) return;
    const idsByPath = new Map(registered.map(({ path, id }) => [path, id]));
    const configsById = new Map(configs.map((config) => [config.id, config]));

    for (const model of [...(downloaded?.models ?? []), ...(tuned?.models ?? [])]) {
      const current = configsById.get(idsByPath.get(model.path) ?? "");
      if (!current || pending.current.has(current.id)) continue;
      if (current.reasoningOverride || current.resolvedCapabilities?.reasoningControls) continue;

      const base = "base" in model ? configsById.get(idsByPath.get(model.base) ?? "") : undefined;
      const controls = base?.resolvedCapabilities?.reasoningControls;
      let reasoningOverride = controls ? base?.reasoningOverride ?? overrideFromControls(controls) : undefined;
      if (!reasoningOverride && model.thinkingSwitch) {
        const fields = (enabled: boolean) => model.thinkingSwitch === "vision"
          ? { enable_thinking: enabled }
          : { chat_template_kwargs: { enable_thinking: enabled } };
        reasoningOverride = { defaultLevel: "off", requests: { on: fields(true), off: fields(false) } };
      }
      if (!reasoningOverride) continue;

      pending.current.add(current.id);
      void mutateAsync({ id: current.id, input: { ...current, reasoningOverride } }).catch(() => {
        pending.current.delete(current.id);
      });
    }
  }, [configs, downloaded, mutateAsync, registered, tuned]);

  return null;
}
