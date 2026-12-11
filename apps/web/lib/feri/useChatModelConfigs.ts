"use client";

import { useMemo } from "react";
import { desktopBridge } from "@/lib/desktop";
import { useLocalModels, useRegisteredModels, useTunedModels } from "@/lib/feri/client";
import { useModelConfigs } from "@/lib/queries/modelConfigs";

export function useChatModelConfigs() {
  const localMode = desktopBridge()?.localMode === true;
  const models = useModelConfigs();
  const { data: downloaded } = useLocalModels(localMode);
  const { data: tuned } = useTunedModels(localMode);
  const { data: registered } = useRegisteredModels(localMode);

  const data = useMemo(() => {
    if (!localMode || !downloaded || !tuned || !registered) return models.data;
    const available = new Set([...downloaded.models, ...tuned.models].map((model) => model.path));
    const unavailable = new Set(registered.filter((model) => !available.has(model.path)).map((model) => model.id));
    return models.data?.filter((model) => !unavailable.has(model.id));
  }, [downloaded, localMode, models.data, registered, tuned]);

  return { data, isError: models.isError };
}
