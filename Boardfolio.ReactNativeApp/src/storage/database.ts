import * as SQLite from "expo-sqlite";

import {
  migrations,
  type Migration,
} from "./migrations";

const DATABASE_NAME = "boardfolio.db";
const DATABASE_VERSION =
    migrations[migrations.length - 1]?.version ?? 0;

let databasePromise:
    | Promise<SQLite.SQLiteDatabase>
    | undefined;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
    databasePromise ??= openDatabase();
    return databasePromise;
}

async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
    const database =
        await SQLite.openDatabaseAsync(
            DATABASE_NAME, {
                enableChangeListener: true,
            },
        );

    await database.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;
    `);

    await migrateDatabase(database);

    return database;
}



async function migrateDatabase(
  database: SQLite.SQLiteDatabase,
): Promise<void> {
  const result = await database.getFirstAsync<{
    user_version: number;
  }>("PRAGMA user_version");

    let currentVersion = result?.user_version ?? 0;

    if (currentVersion > DATABASE_VERSION) {
    throw new Error(
        `Database version ${currentVersion} is newer than supported version ${DATABASE_VERSION}.`,
    );
    }

    for (const migration of migrations) {
    if (migration.version <= currentVersion) {
        continue;
    }

    const expectedVersion = currentVersion + 1;

    if (migration.version !== expectedVersion) {
        throw new Error(
        `Missing database migration version ${expectedVersion}.`,
        );
    }

    await migrateToVersion(database, migration);
    currentVersion = migration.version;
    }
}

async function migrateToVersion(
  database: SQLite.SQLiteDatabase,
  migration: Migration,
): Promise<void> {
    await database.withTransactionAsync(async () => {
    await migration.migrate(database);

    await database.execAsync(
      `PRAGMA user_version = ${migration.version};`,
    );
  });
}