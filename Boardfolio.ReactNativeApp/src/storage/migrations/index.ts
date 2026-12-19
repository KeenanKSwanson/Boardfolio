import type { SQLiteDatabase } from "expo-sqlite";

import * as migration0001 from "./0001_initial_schema";
import * as migration0002 from "./0002_build_components";

export type Migration = {
  version: number;

  migrate(
    database: SQLiteDatabase,
  ): Promise<void>;
};

export const migrations = [
  migration0001,
  migration0002,
] as const satisfies readonly Migration[];