import {
  createContext,
  type PropsWithChildren,
  useContext,
  useMemo,
} from "react";

import type { BuildsService } from "./buildsService";
import { createBuildsService } from "./createBuildsService";

export type BuildsProviderProps = PropsWithChildren<{
  accountId: string | null;
}>;

const BuildsServiceContext =
  createContext<BuildsService | null>(null);

export function BuildsProvider({
  accountId,
  children,
}: BuildsProviderProps) {
  const service = useMemo(
    () => createBuildsService(accountId),
    [accountId],
  );

  return (
    <BuildsServiceContext.Provider value={service}>
      {children}
    </BuildsServiceContext.Provider>
  );
}

export function useBuildsService(): BuildsService {
  const service = useContext(BuildsServiceContext);

  if (!service) {
    throw new Error(
      "useBuildsService must be used inside BuildsProvider.",
    );
  }

  return service;
}
