import * as SQLite from "expo-sqlite";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useBuildsService } from "../BuildsProvider";
import type { StoredKeyboardBuild } from "../buildRepository";
import type { BuildsService } from "../buildsService";

export type UseBuildResult = {
  build: StoredKeyboardBuild | null;
  isLoading: boolean;
  error: Error | null;
  reload(): void;
};

type LoadedRequest = {
  service: BuildsService;
  id: string | undefined;
};

export function useBuild(
  id: string | undefined,
): UseBuildResult {
  const service = useBuildsService();

  const [build, setBuild] =
    useState<StoredKeyboardBuild | null>(null);

  const [error, setError] =
    useState<Error | null>(null);

  const [loadedRequest, setLoadedRequest] =
    useState<LoadedRequest | null>(null);

  const [reloadVersion, setReloadVersion] =
    useState(0);

  const reload = useCallback(() => {
    setReloadVersion((current) => current + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadBuild() {
      try {
        const result = id
          ? await service.getById(id)
          : null;

        if (!cancelled) {
          setBuild(result);
          setError(null);
          setLoadedRequest({ service, id });
        }
      } catch (caughtError) {
        if (!cancelled) {
          setBuild(null);
          setError(
            caughtError instanceof Error
              ? caughtError
              : new Error("Unable to load build."),
          );
          setLoadedRequest({ service, id });
        }
      }
    }

    void loadBuild();

    return () => {
      cancelled = true;
    };
  }, [id, reloadVersion, service]);

  useEffect(() => {
    const subscription =
      SQLite.addDatabaseChangeListener((event) => {
        if (event.tableName === "keyboard_builds") {
          reload();
        }
      });

    return () => subscription.remove();
  }, [reload]);

  const isCurrentRequest =
    loadedRequest?.service === service &&
    loadedRequest.id === id;

  return {
    build: isCurrentRequest ? build : null,
    isLoading: !isCurrentRequest,
    error: isCurrentRequest ? error : null,
    reload,
  };
}