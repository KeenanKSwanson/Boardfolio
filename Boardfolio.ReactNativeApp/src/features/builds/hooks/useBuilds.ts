import * as SQLite from "expo-sqlite";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useBuildsService } from "../BuildsProvider";
import type { BuildsService } from "../buildsService";
import type { StoredKeyboardBuild } from "../buildRepository";

export type UseBuildsResult = {
  builds: StoredKeyboardBuild[];
  isLoading: boolean;
  error: Error | null;
  reload(): void;
};

export function useBuilds(): UseBuildsResult {
  const service = useBuildsService();

  const [builds, setBuilds] =
    useState<StoredKeyboardBuild[]>([]);

  const [loadedService, setLoadedService] =
    useState<BuildsService | null>(null);

  const [error, setError] =
    useState<Error | null>(null);

  const [reloadVersion, setReloadVersion] =
    useState(0);

  const reload = useCallback(() => {
    setReloadVersion((current) => current + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadBuilds() {
      try {
        const result = await service.getAll();

        if (!cancelled) {
          setBuilds(result);
          setError(null);
          setLoadedService(service);
        }
      } catch (caughtError) {
        if (!cancelled) {
          setError(
            caughtError instanceof Error
              ? caughtError
              : new Error("Unable to load builds."),
          );

          setLoadedService(service);
        }
      }
    }

    void loadBuilds();

    return () => {
      cancelled = true;
    };
  }, [reloadVersion, service]);

  useEffect(() => {
    const subscription =
      SQLite.addDatabaseChangeListener((event) => {
        if (event.tableName === "keyboard_builds") {
          reload();
        }
      });

    return () => subscription.remove();
  }, [reload]);

  const isCurrentService = loadedService === service;

  return {
    builds: isCurrentService ? builds : [],
    isLoading: !isCurrentService,
    error: isCurrentService ? error : null,
    reload,
  };
}
