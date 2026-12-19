import type { SQLiteDatabase } from "expo-sqlite";

export const version = 2;

export async function migrate(
    database: SQLiteDatabase,
): Promise<void> {
    await database.execAsync(`
    CREATE TABLE IF NOT EXISTS keyboard_build_components (
      id TEXT PRIMARY KEY NOT NULL,
      keyboard_build_id TEXT NOT NULL,

      type TEXT NOT NULL
        CHECK (
          type IN (
            'Other',
            'Kit',
            'Case',
            'Pcb',
            'Plate',
            'Switches',
            'Keycaps',
            'Stabilizers',
            'Foam',
            'Cable'
          )
        ),

      keyboard_switch_id TEXT,
      custom_switch_id TEXT,

      name TEXT NOT NULL,
      manufacturer TEXT,
      quantity INTEGER NOT NULL DEFAULT 1,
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

      FOREIGN KEY (keyboard_build_id)
        REFERENCES keyboard_builds(id)
        ON DELETE CASCADE,

      CHECK (length(name) BETWEEN 1 AND 150),
      CHECK (
        manufacturer IS NULL
        OR length(manufacturer) <= 100
      ),
      CHECK (quantity BETWEEN 1 AND 10000),
      CHECK (
        notes IS NULL
        OR length(notes) <= 2000
      ),

      CHECK (
        keyboard_switch_id IS NULL
        OR custom_switch_id IS NULL
      ),

      CHECK (
        type = 'Switches'
        OR (
          keyboard_switch_id IS NULL
          AND custom_switch_id IS NULL
        )
      )
    );

    CREATE INDEX IF NOT EXISTS
      keyboard_build_components_active_index
    ON keyboard_build_components (
      keyboard_build_id,
      type,
      updated_at DESC
    )
    WHERE deleted_at IS NULL;

    CREATE INDEX IF NOT EXISTS
      keyboard_build_components_sync_index
    ON keyboard_build_components (
      sync_status,
      updated_at
    );
  `);
}