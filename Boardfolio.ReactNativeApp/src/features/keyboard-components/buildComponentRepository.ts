import type {
    KeyboardBuildComponent,
    ComponentType,
} from "./keyboardComponentTypes";

export type KeyboardComponentSyncStatus =
    | "local-only"
    | "pending"
    | "synced"
    | "failed";

export type SaveBuildComponentRequest = {
    type: ComponentType;
    keyboardSwitchId: string | null;
    customSwitchId: string | null;
    name: string;
    manufacturer: string | null;
    quantity: number;
    notes: string | null;
};

export type StoredBuildComponent =
    KeyboardBuildComponent & {
        createdAt: string;
        updatedAt: string;
        deletedAt: string | null;
        syncStatus: KeyboardComponentSyncStatus;
    };

export interface BuildComponentRepository {
    getAll(
        keyboardBuildId: string,
    ): Promise<StoredBuildComponent[]>;

    getById(
        keyboardBuildId: string,
        componentId: string,
    ): Promise<StoredBuildComponent | null>;

    create(
        keyboardBuildId: string,
        request: SaveBuildComponentRequest,
    ): Promise<StoredBuildComponent>;

    update(
        keyboardBuildId: string,
        componentId: string,
        request: SaveBuildComponentRequest,
    ): Promise<StoredBuildComponent>;

    markDeleted(
        keyboardBuildId: string,
        componentId: string,
    ): Promise<StoredBuildComponent>;

    purge(
        keyboardBuildId: string,
        componentId: string,
    ): Promise<void>;
}
