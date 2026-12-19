import * as Crypto from "expo-crypto";
import { getDatabase } from "@/storage/database";

import type {
    BuildRepository,
    BuildSyncStatus,
    StoredKeyboardBuild,
} from "../buildRepository";
import type { SaveBuildRequest } from "../buildTypes";

type KeyboardBuildRow = {
    id: string;
    account_id: string | null;

    name: string;
    keyboard_model: string;
    notes: string | null;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    sync_status: BuildSyncStatus;
};

const buildEntityType = "keyboard-build";

const buildColumns = `
  id,
  account_id,
  name,
  keyboard_model,
  notes,
  created_at,
  updated_at,
  deleted_at,
  sync_status
`;

function mapBuildRow(
    row: KeyboardBuildRow,
): StoredKeyboardBuild {
    return {
        id: row.id,
        accountId: row.account_id,

        name: row.name,
        keyboardModel: row.keyboard_model,
        notes: row.notes,

        createdAt: row.created_at,
        updatedAt: row.updated_at,
        deletedAt: row.deleted_at,
        syncStatus: row.sync_status,

        // These will come from their own tables later.
        components: [],
        media: [],
    };
}

class SQLiteBuildRepository implements BuildRepository {
    constructor(
        private readonly accountId: string | null,
    ) { }

    async getAll(): Promise<StoredKeyboardBuild[]> {
        const database = await getDatabase();

        const rows =
            await database.getAllAsync<KeyboardBuildRow>(
                `
          SELECT ${buildColumns}
          FROM keyboard_builds
          WHERE account_id IS ?
            AND deleted_at IS NULL
          ORDER BY updated_at DESC
        `,
                this.accountId,
            );

        return rows.map(mapBuildRow);
    }

    async getById(
        id: string,
    ): Promise<StoredKeyboardBuild | null> {
        const database = await getDatabase();

        const row =
            await database.getFirstAsync<KeyboardBuildRow>(
                `
          SELECT ${buildColumns}
          FROM keyboard_builds
          WHERE id = ?
            AND account_id IS ?
            AND deleted_at IS NULL
        `,
                id,
                this.accountId,
            );

        return row ? mapBuildRow(row) : null;
    }

    async create(
        request: SaveBuildRequest,
    ): Promise<StoredKeyboardBuild> {
        const database = await getDatabase();

        const now = new Date().toISOString();
        const syncStatus: BuildSyncStatus =
            this.accountId === null
                ? "local-only"
                : "pending";

        const build: StoredKeyboardBuild = {
            id: Crypto.randomUUID(),
            accountId: this.accountId,

            name: request.name.trim(),
            keyboardModel: request.keyboardModel.trim(),
            notes: request.notes?.trim() || null,

            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            syncStatus,

            components: [],
            media: [],
        };

        await database.withTransactionAsync(async () => {
            await database.runAsync(
                `
        INSERT INTO keyboard_builds (
          id,
          account_id,
          name,
          keyboard_model,
          notes,
          created_at,
          updated_at,
          deleted_at,
          sync_status
        )
        VALUES (
          $id,
          $accountId,
          $name,
          $keyboardModel,
          $notes,
          $createdAt,
          $updatedAt,
          NULL,
          $syncStatus
        )
      `,
                {
                    $id: build.id,
                    $accountId: build.accountId,
                    $name: build.name,
                    $keyboardModel: build.keyboardModel,
                    $notes: build.notes,
                    $createdAt: build.createdAt,
                    $updatedAt: build.updatedAt,
                    $syncStatus: build.syncStatus,
                },
            );

            if (this.accountId !== null) {
                const payload = JSON.stringify({
                    id: build.id,
                    name: build.name,
                    keyboardModel: build.keyboardModel,
                    notes: build.notes,
                    components: build.components,
                    media: build.media,
                });

                await database.runAsync(
                    `
          INSERT INTO sync_outbox (
            entity_type,
            entity_id,
            operation,
            payload,
            created_at
          )
          VALUES (?, ?, 'create', ?, ?)
        `,
                    buildEntityType,
                    build.id,
                    payload,
                    now,
                );
            }
        });

        return build;
    }

    async update(
        id: string,
        request: SaveBuildRequest,
    ): Promise<StoredKeyboardBuild> {
        const database = await getDatabase();
        const existingBuild = await this.getById(id);

        if (!existingBuild) {
            throw new Error("Build not found.");
        }

        const now = new Date().toISOString();
        const syncStatus: BuildSyncStatus =
            this.accountId === null
                ? "local-only"
                : "pending";

        const updatedBuild: StoredKeyboardBuild = {
            ...existingBuild,
            name: request.name.trim(),
            keyboardModel: request.keyboardModel.trim(),
            notes: request.notes?.trim() || null,
            updatedAt: now,
            syncStatus,
        };

        await database.withTransactionAsync(async () => {
            const result = await database.runAsync(
                `
        UPDATE keyboard_builds
        SET
          name = $name,
          keyboard_model = $keyboardModel,
          notes = $notes,
          updated_at = $updatedAt,
          sync_status = $syncStatus
        WHERE id = $id
          AND account_id IS $accountId
          AND deleted_at IS NULL
      `,
                {
                    $id: updatedBuild.id,
                    $accountId: updatedBuild.accountId,
                    $name: updatedBuild.name,
                    $keyboardModel: updatedBuild.keyboardModel,
                    $notes: updatedBuild.notes,
                    $updatedAt: updatedBuild.updatedAt,
                    $syncStatus: updatedBuild.syncStatus,
                },
            );

            if (result.changes !== 1) {
                throw new Error("Build was not updated.");
            }

            if (this.accountId !== null) {
                const payload = JSON.stringify({
                    id: updatedBuild.id,
                    name: updatedBuild.name,
                    keyboardModel: updatedBuild.keyboardModel,
                    notes: updatedBuild.notes,
                    components: updatedBuild.components,
                    media: updatedBuild.media,
                });

                await database.runAsync(
                    `
          INSERT INTO sync_outbox (
            entity_type,
            entity_id,
            operation,
            payload,
            created_at
          )
          VALUES (?, ?, 'update', ?, ?)
        `,
                    buildEntityType,
                    updatedBuild.id,
                    payload,
                    now,
                );
            }
        });

        return updatedBuild;
    }

    async markDeleted(
        id: string,
    ): Promise<StoredKeyboardBuild> {
        const database = await getDatabase();
        const existingBuild = await this.getById(id);

        if (!existingBuild) {
            throw new Error("Build not found.");
        }

        const now = new Date().toISOString();
        const syncStatus: BuildSyncStatus =
            this.accountId === null
                ? "local-only"
                : "pending";

        const deletedBuild: StoredKeyboardBuild = {
            ...existingBuild,
            updatedAt: now,
            deletedAt: now,
            syncStatus,
        };

        await database.withTransactionAsync(async () => {
            const result = await database.runAsync(
                `
        UPDATE keyboard_builds
        SET
          updated_at = $updatedAt,
          deleted_at = $deletedAt,
          sync_status = $syncStatus
        WHERE id = $id
          AND account_id IS $accountId
          AND deleted_at IS NULL
      `,
                {
                    $id: deletedBuild.id,
                    $accountId: deletedBuild.accountId,
                    $updatedAt: deletedBuild.updatedAt,
                    $deletedAt: deletedBuild.deletedAt,
                    $syncStatus: deletedBuild.syncStatus,
                },
            );

            if (result.changes !== 1) {
                throw new Error("Build was not deleted.");
            }

            if (this.accountId !== null) {
                await database.runAsync(
                    `
          INSERT INTO sync_outbox (
            entity_type,
            entity_id,
            operation,
            payload,
            created_at
          )
          VALUES (?, ?, 'delete', NULL, ?)
        `,
                    buildEntityType,
                    deletedBuild.id,
                    now,
                );
            }
        });

        return deletedBuild;
    }

    async purge(
        id: string,
    ): Promise<void> {
        const database = await getDatabase();

        await database.withTransactionAsync(async () => {
            await database.runAsync(
                `
        DELETE FROM sync_outbox
        WHERE entity_type = ?
          AND entity_id = ?
      `,
                buildEntityType,
                id,
            );

            await database.runAsync(
                `
        DELETE FROM keyboard_builds
        WHERE id = ?
          AND account_id IS ?
      `,
                id,
                this.accountId,
            );
        });
    }
}

export function createSQLiteBuildRepository(
    accountId: string | null,
): BuildRepository {
    return new SQLiteBuildRepository(accountId);
}