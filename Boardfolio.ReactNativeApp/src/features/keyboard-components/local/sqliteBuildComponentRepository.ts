import * as Crypto from "expo-crypto";

import { getDatabase } from "@/storage/database";

import type {
    BuildComponentRepository,
    KeyboardComponentSyncStatus,
    SaveBuildComponentRequest,
    StoredBuildComponent,
} from "../buildComponentRepository";
import type { ComponentType } from "../keyboardComponentTypes";

type BuildComponentRow = {
    id: string;
    keyboard_build_id: string;
    type: ComponentType;
    keyboard_switch_id: string | null;
    custom_switch_id: string | null;
    name: string;
    manufacturer: string | null;
    quantity: number;
    notes: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    sync_status: KeyboardComponentSyncStatus;
};

const componentEntityType =
    "keyboard-build-component";

const componentColumns = `
  component.id,
  component.keyboard_build_id,
  component.type,
  component.keyboard_switch_id,
  component.custom_switch_id,
  component.name,
  component.manufacturer,
  component.quantity,
  component.notes,
  component.created_at,
  component.updated_at,
  component.deleted_at,
  component.sync_status
`;

function mapComponentRow(
    row: BuildComponentRow,
): StoredBuildComponent {
    return {
        id: row.id,
        keyboardBuildId: row.keyboard_build_id,
        type: row.type,
        keyboardSwitchId: row.keyboard_switch_id,
        customSwitchId: row.custom_switch_id,
        name: row.name,
        manufacturer: row.manufacturer,
        quantity: row.quantity,
        notes: row.notes,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        deletedAt: row.deleted_at,
        syncStatus: row.sync_status,
    };
}

function serializeComponent(
    component: StoredBuildComponent,
): string {
    return JSON.stringify({
        id: component.id,
        keyboardBuildId: component.keyboardBuildId,
        type: component.type,
        keyboardSwitchId: component.keyboardSwitchId,
        customSwitchId: component.customSwitchId,
        name: component.name,
        manufacturer: component.manufacturer,
        quantity: component.quantity,
        notes: component.notes,
    });
}

class SQLiteBuildComponentRepository
    implements BuildComponentRepository {
    constructor(
        private readonly accountId: string | null,
    ) { }

    async getAll(
        keyboardBuildId: string,
    ): Promise<StoredBuildComponent[]> {
        const database = await getDatabase();

        const rows =
            await database.getAllAsync<BuildComponentRow>(
                `
          SELECT ${componentColumns}
          FROM keyboard_build_components AS component
          INNER JOIN keyboard_builds AS build
            ON build.id = component.keyboard_build_id
          WHERE component.keyboard_build_id = ?
            AND build.account_id IS ?
            AND build.deleted_at IS NULL
            AND component.deleted_at IS NULL
          ORDER BY
            component.type,
            component.name COLLATE NOCASE
        `,
                keyboardBuildId,
                this.accountId,
            );

        return rows.map(mapComponentRow);
    }

    async getById(
        keyboardBuildId: string,
        componentId: string,
    ): Promise<StoredBuildComponent | null> {
        const database = await getDatabase();

        const row =
            await database.getFirstAsync<BuildComponentRow>(
                `
          SELECT ${componentColumns}
          FROM keyboard_build_components AS component
          INNER JOIN keyboard_builds AS build
            ON build.id = component.keyboard_build_id
          WHERE component.id = ?
            AND component.keyboard_build_id = ?
            AND build.account_id IS ?
            AND build.deleted_at IS NULL
            AND component.deleted_at IS NULL
        `,
                componentId,
                keyboardBuildId,
                this.accountId,
            );

        return row ? mapComponentRow(row) : null;
    }

    async create(
        keyboardBuildId: string,
        request: SaveBuildComponentRequest,
    ): Promise<StoredBuildComponent> {
        const database = await getDatabase();
        const now = new Date().toISOString();

        const syncStatus: KeyboardComponentSyncStatus =
            this.accountId === null
                ? "local-only"
                : "pending";

        const component: StoredBuildComponent = {
            id: Crypto.randomUUID(),
            keyboardBuildId,
            type: request.type,
            keyboardSwitchId: request.keyboardSwitchId,
            customSwitchId: request.customSwitchId,
            name: request.name.trim(),
            manufacturer:
                request.manufacturer?.trim() || null,
            quantity: request.quantity,
            notes: request.notes?.trim() || null,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            syncStatus,
        };

        await database.withTransactionAsync(async () => {
            const result = await database.runAsync(
                `
          INSERT INTO keyboard_build_components (
            id,
            keyboard_build_id,
            type,
            keyboard_switch_id,
            custom_switch_id,
            name,
            manufacturer,
            quantity,
            notes,
            created_at,
            updated_at,
            deleted_at,
            sync_status
          )
          SELECT
            $id,
            build.id,
            $type,
            $keyboardSwitchId,
            $customSwitchId,
            $name,
            $manufacturer,
            $quantity,
            $notes,
            $createdAt,
            $updatedAt,
            NULL,
            $syncStatus
          FROM keyboard_builds AS build
          WHERE build.id = $keyboardBuildId
            AND build.account_id IS $accountId
            AND build.deleted_at IS NULL
        `,
                {
                    $id: component.id,
                    $keyboardBuildId: component.keyboardBuildId,
                    $accountId: this.accountId,
                    $type: component.type,
                    $keyboardSwitchId:
                        component.keyboardSwitchId,
                    $customSwitchId:
                        component.customSwitchId,
                    $name: component.name,
                    $manufacturer: component.manufacturer,
                    $quantity: component.quantity,
                    $notes: component.notes,
                    $createdAt: component.createdAt,
                    $updatedAt: component.updatedAt,
                    $syncStatus: component.syncStatus,
                },
            );

            if (result.changes !== 1) {
                throw new Error(
                    "The parent build was not found.",
                );
            }

            await database.runAsync(
                `
          UPDATE keyboard_builds
          SET updated_at = ?
          WHERE id = ?
            AND account_id IS ?
        `,
                now,
                keyboardBuildId,
                this.accountId,
            );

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
            VALUES (?, ?, 'create', ?, ?)
          `,
                    componentEntityType,
                    component.id,
                    serializeComponent(component),
                    now,
                );
            }
        });

        return component;
    }

    async update(
        keyboardBuildId: string,
        componentId: string,
        request: SaveBuildComponentRequest,
    ): Promise<StoredBuildComponent> {
        const database = await getDatabase();
        const existing = await this.getById(
            keyboardBuildId,
            componentId,
        );

        if (!existing) {
            throw new Error("Component not found.");
        }

        const now = new Date().toISOString();

        const updated: StoredBuildComponent = {
            ...existing,
            type: request.type,
            keyboardSwitchId: request.keyboardSwitchId,
            customSwitchId: request.customSwitchId,
            name: request.name.trim(),
            manufacturer:
                request.manufacturer?.trim() || null,
            quantity: request.quantity,
            notes: request.notes?.trim() || null,
            updatedAt: now,
            syncStatus:
                this.accountId === null
                    ? "local-only"
                    : "pending",
        };

        await database.withTransactionAsync(async () => {
            const result = await database.runAsync(
                `
          UPDATE keyboard_build_components
          SET
            type = $type,
            keyboard_switch_id = $keyboardSwitchId,
            custom_switch_id = $customSwitchId,
            name = $name,
            manufacturer = $manufacturer,
            quantity = $quantity,
            notes = $notes,
            updated_at = $updatedAt,
            sync_status = $syncStatus
          WHERE id = $id
            AND keyboard_build_id = $keyboardBuildId
            AND deleted_at IS NULL
            AND EXISTS (
              SELECT 1
              FROM keyboard_builds AS build
              WHERE build.id = keyboard_build_id
                AND build.account_id IS $accountId
                AND build.deleted_at IS NULL
            )
        `,
                {
                    $id: updated.id,
                    $keyboardBuildId: updated.keyboardBuildId,
                    $accountId: this.accountId,
                    $type: updated.type,
                    $keyboardSwitchId:
                        updated.keyboardSwitchId,
                    $customSwitchId:
                        updated.customSwitchId,
                    $name: updated.name,
                    $manufacturer: updated.manufacturer,
                    $quantity: updated.quantity,
                    $notes: updated.notes,
                    $updatedAt: updated.updatedAt,
                    $syncStatus: updated.syncStatus,
                },
            );

            if (result.changes !== 1) {
                throw new Error(
                    "Component was not updated.",
                );
            }

            await database.runAsync(
                `
          UPDATE keyboard_builds
          SET updated_at = ?
          WHERE id = ?
            AND account_id IS ?
        `,
                now,
                keyboardBuildId,
                this.accountId,
            );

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
            VALUES (?, ?, 'update', ?, ?)
          `,
                    componentEntityType,
                    updated.id,
                    serializeComponent(updated),
                    now,
                );
            }
        });

        return updated;
    }

    async markDeleted(
        keyboardBuildId: string,
        componentId: string,
    ): Promise<StoredBuildComponent> {
        const database = await getDatabase();
        const existing = await this.getById(
            keyboardBuildId,
            componentId,
        );

        if (!existing) {
            throw new Error("Component not found.");
        }

        const now = new Date().toISOString();

        const deleted: StoredBuildComponent = {
            ...existing,
            updatedAt: now,
            deletedAt: now,
            syncStatus:
                this.accountId === null
                    ? "local-only"
                    : "pending",
        };

        await database.withTransactionAsync(async () => {
            const result = await database.runAsync(
                `
          UPDATE keyboard_build_components
          SET
            updated_at = $updatedAt,
            deleted_at = $deletedAt,
            sync_status = $syncStatus
          WHERE id = $id
            AND keyboard_build_id = $keyboardBuildId
            AND deleted_at IS NULL
            AND EXISTS (
              SELECT 1
              FROM keyboard_builds AS build
              WHERE build.id = keyboard_build_id
                AND build.account_id IS $accountId
                AND build.deleted_at IS NULL
            )
        `,
                {
                    $id: deleted.id,
                    $keyboardBuildId: deleted.keyboardBuildId,
                    $accountId: this.accountId,
                    $updatedAt: deleted.updatedAt,
                    $deletedAt: deleted.deletedAt,
                    $syncStatus: deleted.syncStatus,
                },
            );

            if (result.changes !== 1) {
                throw new Error(
                    "Component was not deleted.",
                );
            }

            await database.runAsync(
                `
          UPDATE keyboard_builds
          SET updated_at = ?
          WHERE id = ?
            AND account_id IS ?
        `,
                now,
                keyboardBuildId,
                this.accountId,
            );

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
            VALUES (?, ?, 'delete', ?, ?)
          `,
                    componentEntityType,
                    deleted.id,
                    JSON.stringify({
                        id: deleted.id,
                        keyboardBuildId:
                            deleted.keyboardBuildId,
                    }),
                    now,
                );
            }
        });

        return deleted;
    }

    async purge(
        keyboardBuildId: string,
        componentId: string,
    ): Promise<void> {
        const database = await getDatabase();

        await database.withTransactionAsync(async () => {
            await database.runAsync(
                `
          DELETE FROM sync_outbox
          WHERE entity_type = ?
            AND entity_id = ?
        `,
                componentEntityType,
                componentId,
            );

            await database.runAsync(
                `
          DELETE FROM keyboard_build_components
          WHERE id = ?
            AND keyboard_build_id = ?
            AND EXISTS (
              SELECT 1
              FROM keyboard_builds AS build
              WHERE build.id =
                keyboard_build_components.keyboard_build_id
                AND build.account_id IS ?
            )
        `,
                componentId,
                keyboardBuildId,
                this.accountId,
            );
        });
    }
}

export function createSQLiteBuildComponentRepository(
    accountId: string | null,
): BuildComponentRepository {
    return new SQLiteBuildComponentRepository(accountId);
}
