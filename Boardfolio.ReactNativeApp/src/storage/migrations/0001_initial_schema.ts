import type { SQLiteDatabase } from "expo-sqlite";

export const version = 1;

export async function migrate(
  database: SQLiteDatabase,
): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS keyboard_builds (
      id TEXT PRIMARY KEY NOT NULL,
      account_id TEXT,

      name TEXT NOT NULL,
      keyboard_model TEXT NOT NULL,
      notes TEXT,

      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,

      sync_status TEXT NOT NULL DEFAULT 'local-only'
        CHECK (
          sync_status IN (
            'local-only',
            'pending',
            'synced',
            'failed'
          )
        ),

      CHECK (length(name) BETWEEN 1 AND 100),
      CHECK (length(keyboard_model) BETWEEN 1 AND 150),
      CHECK (notes IS NULL OR length(notes) <= 2000)
    );

    CREATE INDEX IF NOT EXISTS
      keyboard_builds_active_index
    ON keyboard_builds (
      account_id,
      updated_at DESC
    )
    WHERE deleted_at IS NULL;

    CREATE INDEX IF NOT EXISTS
      keyboard_builds_sync_index
    ON keyboard_builds (
      sync_status,
      updated_at
    );

    CREATE TABLE IF NOT EXISTS sync_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,

      operation TEXT NOT NULL
        CHECK (
          operation IN (
            'create',
            'update',
            'delete'
          )
        ),

      payload TEXT,
      created_at TEXT NOT NULL,
      attempt_count INTEGER NOT NULL DEFAULT 0,
      last_attempt_at TEXT,
      last_error TEXT
    );

    CREATE INDEX IF NOT EXISTS
      sync_outbox_created_index
    ON sync_outbox (
      created_at,
      id
    );

    CREATE INDEX IF NOT EXISTS
      sync_outbox_entity_index
    ON sync_outbox (
      entity_type,
      entity_id
    );
  `);
}